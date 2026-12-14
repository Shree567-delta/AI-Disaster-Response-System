import { Request, Response } from "express";
import { memoryStore, calculateHaversineDistanceKm } from "../config/database";
import { TeamAvailability } from "../types";
import { AuthenticatedRequest } from "../middleware/auth";
import { broadcastSocketEvent } from "../sockets";

export function getTeams(req: Request, res: Response): void {
  const { status } = req.query;
  let teams = Array.from(memoryStore.teams.values());

  if (status && status !== "All") {
    teams = teams.filter((t) => t.availability_status === status);
  }

  res.status(200).json({
    success: true,
    data: teams,
  });
}

export function getTeamById(req: Request, res: Response): void {
  const { id } = req.params;
  const team = memoryStore.teams.get(id);

  if (!team) {
    res.status(404).json({ success: false, error: "Rescue team not found." });
    return;
  }

  res.status(200).json({ success: true, data: team });
}

export function updateTeamAvailability(req: AuthenticatedRequest, res: Response): void {
  const { id } = req.params;
  const { availability_status } = req.body;

  const team = memoryStore.teams.get(id);
  if (!team) {
    res.status(404).json({ success: false, error: "Team not found." });
    return;
  }

  const validStatuses: TeamAvailability[] = [
    "available",
    "assigned",
    "en_route",
    "on_scene",
    "returning",
  ];

  if (!validStatuses.includes(availability_status)) {
    res.status(400).json({ success: false, error: "Invalid availability status." });
    return;
  }

  team.availability_status = availability_status;

  broadcastSocketEvent("team:status_updated", {
    team_id: team.id,
    team_name: team.name,
    status: team.availability_status,
  });

  res.status(200).json({ success: true, data: team });
}

export function getNearbyTeams(req: Request, res: Response): void {
  const { lat, lon, radius = "25" } = req.query;
  const cLat = parseFloat(lat as string);
  const cLon = parseFloat(lon as string);
  const rKm = parseFloat(radius as string);

  if (isNaN(cLat) || isNaN(cLon)) {
    res.status(400).json({ success: false, error: "lat and lon required" });
    return;
  }

  const nearby = Array.from(memoryStore.teams.values())
    .map((t) => ({
      ...t,
      distanceKm: calculateHaversineDistanceKm(cLat, cLon, t.latitude, t.longitude),
    }))
    .filter((t) => t.distanceKm <= rKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);

  res.status(200).json({ success: true, data: nearby });
}
