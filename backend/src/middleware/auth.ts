import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { ENV } from "../config/env";
import { memoryStore } from "../config/database";
import { User } from "../types";

export interface AuthenticatedRequest extends Request {
  user?: User;
}

export function authenticateToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    res.status(401).json({
      success: false,
      error: "Authentication token required. Access denied.",
    });
    return;
  }

  try {
    const decoded = jwt.verify(token, ENV.JWT_SECRET) as { id: string; email: string };
    const user = memoryStore.users.get(decoded.id);

    if (!user || !user.is_active) {
      res.status(403).json({
        success: false,
        error: "User account not found or suspended.",
      });
      return;
    }

    req.user = user;
    next();
  } catch (err) {
    res.status(403).json({
      success: false,
      error: "Invalid or expired authorization token.",
    });
  }
}
