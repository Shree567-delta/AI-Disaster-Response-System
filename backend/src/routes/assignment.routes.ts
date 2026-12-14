import { Router } from "express";
import {
  recommendAssignment,
  approveAssignment,
  getAssignments,
} from "../controllers/assignment.controller";
import { authenticateToken } from "../middleware/auth";
import { requireRole } from "../middleware/rbac";
import { logAuditAction } from "../middleware/auditLog";

const router = Router();

router.get("/", authenticateToken, requireRole(["authority", "admin", "rescue_team"]), getAssignments);

router.post(
  "/recommend",
  authenticateToken,
  requireRole(["authority", "admin"]),
  logAuditAction("ASSIGNMENT_RECOMMEND", "emergency_assignments"),
  recommendAssignment
);

router.post(
  "/approve",
  authenticateToken,
  requireRole(["authority", "admin"]),
  logAuditAction("ASSIGNMENT_APPROVE", "emergency_assignments"),
  approveAssignment
);

export default router;
