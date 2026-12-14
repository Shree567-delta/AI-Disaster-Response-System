import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "./auth";
import { memoryStore } from "../config/database";
import { v4 as uuidv4 } from "uuid";

export function logAuditAction(action: string, resourceType?: string) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const originalSend = res.json;

    res.json = function (body) {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        try {
          memoryStore.auditLogs.unshift({
            id: uuidv4(),
            user_id: req.user?.id,
            action,
            resource_type: resourceType,
            resource_id: (req.params.id as string) || (body?.data?.id as string),
            ip_address: req.ip || req.socket.remoteAddress,
            user_agent: req.headers["user-agent"],
            payload_snapshot: req.method !== "GET" ? req.body : undefined,
            created_at: new Date().toISOString(),
          });
          // Keep last 1000 logs in memory
          if (memoryStore.auditLogs.length > 1000) {
            memoryStore.auditLogs.pop();
          }
        } catch (e) {
          console.error("Audit log error:", e);
        }
      }
      return originalSend.call(this, body);
    };

    next();
  };
}
