import { Router } from "express";
import { getResources, updateResourceStock } from "../controllers/resource.controller";
import { authenticateToken } from "../middleware/auth";
import { requireRole } from "../middleware/rbac";
import { logAuditAction } from "../middleware/auditLog";

const router = Router();

router.get("/", getResources);

router.patch(
  "/:id",
  authenticateToken,
  requireRole(["authority", "admin"]),
  logAuditAction("RESOURCE_STOCK_UPDATE", "resources"),
  updateResourceStock
);

export default router;
