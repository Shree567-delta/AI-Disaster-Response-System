import { v4 as uuidv4 } from "uuid";
import { memoryStore, calculateHaversineDistanceKm } from "../config/database";
import {
  EmergencyAssignment,
  EmergencyReport,
  RescueTeam,
  ResourceItem,
} from "../types";

export interface AllocationRecommendation {
  assignment: EmergencyAssignment;
  selected_team: RescueTeam;
  allocated_resources: Array<{
    resource_id: string;
    resource_name: string;
    quantity: number;
  }>;
  shortages: Array<{
    category: string;
    required: number;
    available: number;
    deficit: number;
  }>;
  feasibility_score: number;
  reasoning: string;
}

export class AllocationEngine {
  /**
   * Recommends optimal assignment for an emergency report.
   * Considers team availability, proximity, capabilities, capacity, and resource inventory.
   */
  public static recommendForEmergency(
    report: EmergencyReport
  ): AllocationRecommendation | { error: string } {
    const classification = report.classification;
    const reqInjuries = classification?.has_injuries || false;
    const reqBoat = classification?.requires_boat || false;
    const reqFoodWater = classification?.requires_food_water || false;
    const peopleCount = report.affected_count || 1;

    // 1. Filter available rescue teams
    const availableTeams = Array.from(memoryStore.teams.values()).filter(
      (t) => t.availability_status === "available"
    );

    if (availableTeams.length === 0) {
      return {
        error:
          "Zero available rescue teams currently in standby. All teams are actively deployed.",
      };
    }

    // 2. Score and rank available teams
    interface ScoredTeam {
      team: RescueTeam;
      distanceKm: number;
      travelMinutes: number;
      capabilityMatch: boolean;
      score: number;
    }

    const scoredTeams: ScoredTeam[] = availableTeams.map((team) => {
      const distanceKm = calculateHaversineDistanceKm(
        team.latitude,
        team.longitude,
        report.latitude,
        report.longitude
      );

      // Estimated travel time in minutes assuming average flood transit speed of 30 km/h + 5 min prep
      const travelMinutes = Math.max(5, Math.round((distanceKm / 30) * 60 + 5));

      let capabilityBonus = 0;
      let capabilityMatch = true;

      if (reqBoat && !team.capabilities.includes("water_rescue") && team.vehicle_type !== "boat") {
        capabilityMatch = false;
      }
      if (reqInjuries && !team.capabilities.includes("medical") && !team.capabilities.includes("first_aid")) {
        capabilityBonus -= 15;
      } else if (reqInjuries) {
        capabilityBonus += 25;
      }

      if (team.capabilities.includes("water_rescue")) {
        capabilityBonus += 20;
      }

      // Distance penalty (closer is better)
      const distancePenalty = distanceKm * 3.5;

      // Capacity fit
      const capacityScore = team.capacity >= peopleCount ? 20 : 5;

      const score = 100 + capabilityBonus + capacityScore - distancePenalty;

      return {
        team,
        distanceKm,
        travelMinutes,
        capabilityMatch,
        score,
      };
    });

    // Sort by best score prioritizing capability match
    scoredTeams.sort((a, b) => {
      if (a.capabilityMatch !== b.capabilityMatch) {
        return a.capabilityMatch ? -1 : 1;
      }
      return b.score - a.score;
    });

    const best = scoredTeams[0];
    const selectedTeam = best.team;

    // 3. Resource Allocation and Shortage Analysis
    const allocated_resources: Array<{
      resource_id: string;
      resource_name: string;
      quantity: number;
    }> = [];

    const shortages: Array<{
      category: string;
      required: number;
      available: number;
      deficit: number;
    }> = [];

    // Helper to request resources from memory store
    const requestResource = (
      category: ResourceItem["category"],
      neededQty: number
    ) => {
      const candidates = Array.from(memoryStore.resources.values()).filter(
        (r) => r.category === category
      );

      let allocatedForCat = 0;
      for (const res of candidates) {
        if (allocatedForCat >= neededQty) break;
        const take = Math.min(res.available_quantity, neededQty - allocatedForCat);
        if (take > 0) {
          allocated_resources.push({
            resource_id: res.id,
            resource_name: res.name,
            quantity: take,
          });
          allocatedForCat += take;
        }
      }

      if (allocatedForCat < neededQty) {
        shortages.push({
          category,
          required: neededQty,
          available: allocatedForCat,
          deficit: neededQty - allocatedForCat,
        });
      }
    };

    // Calculate required equipment
    if (reqBoat) {
      const boatsNeeded = Math.ceil(peopleCount / 8);
      requestResource("vehicle", boatsNeeded);
    }

    if (reqInjuries) {
      requestResource("medical", 2);
    }

    if (reqFoodWater) {
      const waterJerrycans = Math.ceil(peopleCount * 1.5);
      const foodPacks = Math.ceil(peopleCount * 2);
      requestResource("water", waterJerrycans);
      requestResource("food", foodPacks);
    }

    // Always allocate life vests
    requestResource("equipment", Math.min(peopleCount, 30));

    // 4. Build Assignment Object
    const reasons: string[] = [
      `Selected ${selectedTeam.name} located at ${selectedTeam.base_location_name} (${best.distanceKm} km away, est. travel: ${best.travelMinutes} mins).`,
    ];

    if (reqBoat && selectedTeam.vehicle_type === "boat") {
      reasons.push("Team is equipped with aquatic water-rescue craft matching flood terrain.");
    }
    if (reqInjuries && selectedTeam.capabilities.includes("medical")) {
      reasons.push("Team includes certified medical / paramedic response capability for the reported injuries.");
    }
    if (shortages.length > 0) {
      reasons.push(
        `WARNING: Operational resource deficit detected for ${shortages.map((s) => s.category).join(", ")}. Field dispatch requires supplemental supplies.`
      );
    } else {
      reasons.push("All required operational supplies successfully verified and provisioned.");
    }

    const assignment: EmergencyAssignment = {
      id: uuidv4(),
      report_id: report.id,
      team_id: selectedTeam.id,
      team: selectedTeam,
      status: "recommended",
      ai_recommendation_reason: reasons.join(" "),
      estimated_travel_minutes: best.travelMinutes,
      estimated_distance_km: best.distanceKm,
      route_is_estimated: true,
      assigned_at: new Date().toISOString(),
      resources_allocated: allocated_resources,
    };

    return {
      assignment,
      selected_team: selectedTeam,
      allocated_resources,
      shortages,
      feasibility_score: Math.max(40, Math.min(98, Math.round(best.score))),
      reasoning: reasons.join(" "),
    };
  }

  /**
   * Authority approves recommended assignment:
   * Commits resource inventory deductions in transaction and marks team as assigned.
   */
  public static approveAssignment(
    assignmentId: string,
    authorityUserId: string,
    missionNotes?: string
  ): { success: boolean; assignment?: EmergencyAssignment; error?: string } {
    const assignment = memoryStore.assignments.get(assignmentId);
    if (!assignment) {
      return { success: false, error: "Assignment not found." };
    }

    if (assignment.status !== "recommended") {
      return {
        success: false,
        error: `Assignment cannot be approved in its current status: '${assignment.status}'.`,
      };
    }

    const team = assignment.team_id ? memoryStore.teams.get(assignment.team_id) : null;
    if (team) {
      if (team.availability_status !== "available") {
        return {
          success: false,
          error: `Selected rescue team ${team.name} is no longer available (currently ${team.availability_status}).`,
        };
      }
      // Update team status
      team.availability_status = "assigned";
    }

    // Deduct allocated resources safely
    if (assignment.resources_allocated) {
      for (const item of assignment.resources_allocated) {
        const resource = memoryStore.resources.get(item.resource_id);
        if (resource) {
          resource.available_quantity = Math.max(0, resource.available_quantity - item.quantity);
        }
      }
    }

    // Update assignment
    assignment.status = "approved";
    assignment.approved_by = authorityUserId;
    assignment.approved_at = new Date().toISOString();
    if (missionNotes) {
      assignment.mission_notes = missionNotes;
    }

    // Update emergency report status
    const report = memoryStore.reports.get(assignment.report_id);
    if (report) {
      report.status = "assigned";
      report.updated_at = new Date().toISOString();
    }

    return { success: true, assignment };
  }
}
