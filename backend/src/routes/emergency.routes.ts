import { Router } from "express";
import {
  createReport,
  getReports,
  getReportById,
  updateReportStatus,
  getNearbyReports,
} from "../controllers/emergency.controller";
import { authenticateToken } from "../middleware/auth";
import { requireRole } from "../middleware/rbac";
import { reportRateLimiter } from "../middleware/rateLimit";
import { logAuditAction } from "../middleware/auditLog";

const router = Router();

// Public / Citizen Report Submission
router.post(
  "/",
  reportRateLimiter,
  logAuditAction("EMERGENCY_REPORT_SUBMIT", "emergency_reports"),
  createReport
);

// Get list with filters & pagination (Accessible by logged in users or public monitoring)
router.get("/", getReports);

// Nearby reports spatial search
router.get("/nearby", getNearbyReports);

// Get single report detail
router.get("/:id", getReportById);

// Update status / verify triage (Authorities and Admins)
router.patch(
  "/:id/status",
  authenticateToken,
  requireRole(["authority", "admin", "rescue_team"]),
  logAuditAction("EMERGENCY_STATUS_UPDATE", "emergency_reports"),
  updateReportStatus
);

export default router;
