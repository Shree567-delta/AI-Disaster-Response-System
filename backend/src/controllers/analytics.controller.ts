import { Request, Response } from "express";
import { memoryStore } from "../config/database";

export function getOverview(_req: Request, res: Response): void {
  const reports = Array.from(memoryStore.reports.values());
  const teams = Array.from(memoryStore.teams.values());
  const shelters = Array.from(memoryStore.shelters.values());
  const hospitals = Array.from(memoryStore.hospitals.values());
  const resources = Array.from(memoryStore.resources.values());

  const totalReports = reports.length;
  const criticalReports = reports.filter((r) => r.severity === "critical").length;
  const highReports = reports.filter((r) => r.severity === "high").length;
  const mediumReports = reports.filter((r) => r.severity === "medium").length;
  const lowReports = reports.filter((r) => r.severity === "low").length;

  const totalAffected = reports.reduce((sum, r) => sum + (r.affected_count || 0), 0);

  const availableTeams = teams.filter((t) => t.availability_status === "available").length;
  const activeTeams = teams.filter((t) => t.availability_status !== "available").length;

  const totalShelterCapacity = shelters.reduce((sum, s) => sum + s.total_capacity, 0);
  const currentShelterOccupancy = shelters.reduce((sum, s) => sum + s.current_occupancy, 0);
  const shelterOccupancyRate = totalShelterCapacity > 0
    ? Math.round((currentShelterOccupancy / totalShelterCapacity) * 100)
    : 0;

  const totalHospitalBeds = hospitals.reduce((sum, h) => sum + h.total_beds, 0);
  const availableHospitalBeds = hospitals.reduce((sum, h) => sum + h.available_beds, 0);

  const totalResourceUnits = resources.reduce((sum, r) => sum + r.total_quantity, 0);
  const availableResourceUnits = resources.reduce((sum, r) => sum + r.available_quantity, 0);
  const resourceAvailabilityRate = totalResourceUnits > 0
    ? Math.round((availableResourceUnits / totalResourceUnits) * 100)
    : 0;

  // Real breakdown for charts
  const priorityDistribution = [
    { name: "Critical", count: criticalReports, color: "#ef4444" },
    { name: "High", count: highReports, color: "#f97316" },
    { name: "Medium", count: mediumReports, color: "#eab308" },
    { name: "Low", count: lowReports, color: "#22c55e" },
  ];

  // Resource inventory health
  const resourceHealth = resources.map((r) => ({
    name: r.name,
    category: r.category,
    available: r.available_quantity,
    total: r.total_quantity,
    percentage: Math.round((r.available_quantity / r.total_quantity) * 100),
  }));

  res.status(200).json({
    success: true,
    data: {
      metrics: {
        total_reports: totalReports,
        critical_emergencies: criticalReports,
        high_emergencies: highReports,
        medium_emergencies: mediumReports,
        low_emergencies: lowReports,
        total_people_affected: totalAffected,
        available_rescue_teams: availableTeams,
        active_rescue_teams: activeTeams,
        total_rescue_teams: teams.length,
        shelter_occupancy_rate: shelterOccupancyRate,
        current_shelter_occupancy: currentShelterOccupancy,
        total_shelter_capacity: totalShelterCapacity,
        total_hospital_beds: totalHospitalBeds,
        available_hospital_beds: availableHospitalBeds,
        resource_availability_rate: resourceAvailabilityRate,
      },
      priority_distribution: priorityDistribution,
      resource_health: resourceHealth,
      system_status: "OPERATIONAL",
      timestamp: new Date().toISOString(),
    },
  });
}
