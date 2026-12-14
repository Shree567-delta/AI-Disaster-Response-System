import { Response } from "express";
import { memoryStore } from "../config/database";
import { AllocationEngine } from "../services/allocation.service";
import { AuthenticatedRequest } from "../middleware/auth";
import { broadcastSocketEvent } from "../sockets";

export function recommendAssignment(req: AuthenticatedRequest, res: Response): void {
  const { report_id } = req.body;

  if (!report_id) {
    res.status(400).json({ success: false, error: "report_id is required." });
    return;
  }

  const report = memoryStore.reports.get(report_id);
  if (!report) {
    res.status(404).json({ success: false, error: "Emergency report not found." });
    return;
  }

  const recommendation = AllocationEngine.recommendForEmergency(report);

  if ("error" in recommendation) {
    res.status(422).json({ success: false, error: recommendation.error });
    return;
  }

  // Store recommended assignment in memory
  memoryStore.assignments.set(recommendation.assignment.id, recommendation.assignment);

  res.status(200).json({
    success: true,
    data: recommendation,
  });
}

export function approveAssignment(req: AuthenticatedRequest, res: Response): void {
  const { assignment_id, notes } = req.body;

  if (!assignment_id) {
    res.status(400).json({ success: false, error: "assignment_id is required." });
    return;
  }

  const authorityId = req.user?.id || "authority";
  const result = AllocationEngine.approveAssignment(assignment_id, authorityId, notes);

  if (!result.success || !result.assignment) {
    res.status(400).json({ success: false, error: result.error });
    return;
  }

  broadcastSocketEvent("assignment:approved", result.assignment);

  res.status(200).json({
    success: true,
    data: result.assignment,
  });
}

export function getAssignments(_req: AuthenticatedRequest, res: Response): void {
  const assignments = Array.from(memoryStore.assignments.values());
  res.status(200).json({
    success: true,
    data: assignments,
  });
}
