import { Router } from "express";
import {
  getTeams,
  getTeamById,
  updateTeamAvailability,
  getNearbyTeams,
} from "../controllers/team.controller";
import { authenticateToken } from "../middleware/auth";
import { requireRole } from "../middleware/rbac";
import { logAuditAction } from "../middleware/auditLog";

const router = Router();

router.get("/", getTeams);
router.get("/nearby", getNearbyTeams);
router.get("/:id", getTeamById);

router.patch(
  "/:id/availability",
  authenticateToken,
  requireRole(["rescue_team", "authority", "admin"]),
  logAuditAction("TEAM_STATUS_UPDATE", "rescue_teams"),
  updateTeamAvailability
);

export default router;
