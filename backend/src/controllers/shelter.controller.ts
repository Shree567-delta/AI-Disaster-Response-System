import { Request, Response } from "express";
import { memoryStore } from "../config/database";
import { broadcastSocketEvent } from "../sockets";

export function getShelters(_req: Request, res: Response): void {
  const shelters = Array.from(memoryStore.shelters.values());
  res.status(200).json({ success: true, data: shelters });
}

export function updateShelterOccupancy(req: Request, res: Response): void {
  const { id } = req.params;
  const { current_occupancy } = req.body;

  const shelter = memoryStore.shelters.get(id);
  if (!shelter) {
    res.status(404).json({ success: false, error: "Shelter not found." });
    return;
  }

  if (current_occupancy !== undefined) {
    shelter.current_occupancy = Math.max(0, parseInt(current_occupancy, 10));
  }

  broadcastSocketEvent("shelter:updated", shelter);

  res.status(200).json({ success: true, data: shelter });
}

export function getHospitals(_req: Request, res: Response): void {
  const hospitals = Array.from(memoryStore.hospitals.values());
  res.status(200).json({ success: true, data: hospitals });
}

export function updateHospitalBeds(req: Request, res: Response): void {
  const { id } = req.params;
  const { available_beds } = req.body;

  const hospital = memoryStore.hospitals.get(id);
  if (!hospital) {
    res.status(404).json({ success: false, error: "Hospital not found." });
    return;
  }

  if (available_beds !== undefined) {
    hospital.available_beds = Math.max(0, parseInt(available_beds, 10));
  }

  broadcastSocketEvent("hospital:updated", hospital);

  res.status(200).json({ success: true, data: hospital });
}
