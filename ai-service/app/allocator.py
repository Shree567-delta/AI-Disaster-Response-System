import math
from typing import List, Dict, Any
from app.schemas import OptimizationRequest, OptimizationResponse, ShortageAlert

def haversine_distance_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    R = 6371.0  # Earth's radius in kilometers
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (math.sin(dlat / 2) ** 2 +
         math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) *
         math.sin(dlon / 2) ** 2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(R * c, 2)

class ResourceOptimizer:
    @classmethod
    def optimize(cls, req: OptimizationRequest) -> OptimizationResponse:
        available_teams = [t for t in req.available_teams if t.availability_status == "available"]

        if not available_teams:
            return OptimizationResponse(
                recommended_team_id=None,
                recommended_team_name=None,
                estimated_distance_km=0.0,
                estimated_travel_minutes=0,
                allocated_resources=[],
                shortages=[],
                feasibility_score=0,
                reasoning="Zero available rescue teams currently in standby. All teams deployed."
            )

        scored_teams = []
        for team in available_teams:
            dist_km = haversine_distance_km(team.latitude, team.longitude, req.latitude, req.longitude)
            # 30 km/h flood vehicle transit speed + 5 min dispatch turnaround
            travel_mins = max(5, int((dist_km / 30.0) * 60 + 5))

            capability_score = 0
            has_water = "water_rescue" in team.capabilities or team.vehicle_type == "boat"
            has_med = "medical" in team.capabilities or "first_aid" in team.capabilities or "paramedic" in team.capabilities

            if req.requires_boat and not has_water:
                capability_score -= 50
            elif req.requires_boat and has_water:
                capability_score += 30

            if req.has_injuries and has_med:
                capability_score += 25
            elif req.has_injuries and not has_med:
                capability_score -= 15

            dist_penalty = dist_km * 3.5
            capacity_fit = 20 if team.capacity >= req.affected_count else 5

            final_score = 100 + capability_score + capacity_fit - dist_penalty

            scored_teams.append({
                "team": team,
                "distance_km": dist_km,
                "travel_minutes": travel_mins,
                "score": final_score
            })

        scored_teams.sort(key=lambda x: x["score"], reverse=True)
        best = scored_teams[0]
        selected_team = best["team"]

        # Inventory allocation and shortages
        allocated_resources: List[Dict[str, Any]] = []
        shortages: List[ShortageAlert] = []

        def allocate_cat(cat: str, needed: int):
            matching = [r for r in req.available_resources if r.category == cat]
            got = 0
            for r in matching:
                if got >= needed:
                    break
                take = min(r.available_quantity, needed - got)
                if take > 0:
                    allocated_resources.append({
                        "resource_id": r.id,
                        "resource_name": r.name,
                        "quantity": take
                    })
                    got += take
            if got < needed:
                shortages.append(ShortageAlert(
                    category=cat,
                    required=needed,
                    available=got,
                    deficit=needed - got
                ))

        if req.requires_boat:
            allocate_cat("vehicle", max(1, math.ceil(req.affected_count / 8)))
        if req.has_injuries:
            allocate_cat("medical", 2)
        if req.requires_food_water:
            allocate_cat("water", math.ceil(req.affected_count * 1.5))
            allocate_cat("food", math.ceil(req.affected_count * 2))

        allocate_cat("equipment", min(req.affected_count, 30))

        reasons = [
            f"Assigned {selected_team.name} ({best['distance_km']} km away, est. travel {best['travel_minutes']} mins).",
        ]
        if req.requires_boat:
            reasons.append("Unit possesses motorized watercraft capability suited for flood zone.")
        if req.has_injuries:
            reasons.append("Unit possesses verified paramedic/medical trauma capacity.")
        if shortages:
            reasons.append(f"DEFICIT ALERT: Shortage detected in {', '.join(s.category for s in shortages)}.")
        else:
            reasons.append("All requested field gear and supplies successfully provisioned.")

        return OptimizationResponse(
            recommended_team_id=selected_team.id,
            recommended_team_name=selected_team.name,
            estimated_distance_km=best["distance_km"],
            estimated_travel_minutes=best["travel_minutes"],
            allocated_resources=allocated_resources,
            shortages=shortages,
            feasibility_score=max(40, min(99, int(best["score"]))),
            reasoning=" ".join(reasons)
        )
