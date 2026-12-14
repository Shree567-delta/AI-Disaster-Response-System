import { Router } from "express";
import { register, login, getProfile } from "../controllers/auth.controller";
import { authenticateToken } from "../middleware/auth";
import { authRateLimiter } from "../middleware/rateLimit";
import { logAuditAction } from "../middleware/auditLog";

const router = Router();

router.post("/register", authRateLimiter, logAuditAction("USER_REGISTER", "users"), register);
router.post("/login", authRateLimiter, logAuditAction("USER_LOGIN", "users"), login);
router.get("/profile", authenticateToken, getProfile);

export default router;
