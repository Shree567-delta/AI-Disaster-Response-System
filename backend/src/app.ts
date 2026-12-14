import express, { Application, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import { ENV } from "./config/env";
import { sanitizeInputs } from "./middleware/sanitize";
import { globalRateLimiter } from "./middleware/rateLimit";
import { errorHandler } from "./middleware/errorHandler";

// Route Imports
import authRoutes from "./routes/auth.routes";
import emergencyRoutes from "./routes/emergency.routes";
import teamRoutes from "./routes/team.routes";
import resourceRoutes from "./routes/resource.routes";
import shelterRoutes from "./routes/shelter.routes";
import assignmentRoutes from "./routes/assignment.routes";
import analyticsRoutes from "./routes/analytics.routes";

export function createApp(): Application {
  const app = express();

  // 1. Security Headers via Helmet
  app.use(
    helmet({
      contentSecurityPolicy: false, // Handled client-side or reverse proxy
      crossOriginEmbedderPolicy: false,
    })
  );

  // 2. Cross-Origin Resource Sharing (CORS)
  app.use(
    cors({
      origin: "*", // Or specific ENV.CORS_ORIGIN
      methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );

  // 3. Body Parsing with Payload Limits
  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true, limit: "2mb" }));

  // 4. Input Sanitization (XSS mitigation)
  app.use(sanitizeInputs);

  // 5. Global Rate Limiter
  app.use("/api/", globalRateLimiter);

  // 6. Health & System Status Endpoint
  app.get("/api/v1/health", (_req: Request, res: Response) => {
    res.status(200).json({
      success: true,
      service: "Disaster Response Core API",
      status: "HEALTHY",
      environment: ENV.NODE_ENV,
      timestamp: new Date().toISOString(),
    });
  });

  // 7. Mount Domain API Routes
  app.use("/api/v1/auth", authRoutes);
  app.use("/api/v1/emergencies", emergencyRoutes);
  app.use("/api/v1/teams", teamRoutes);
  app.use("/api/v1/resources", resourceRoutes);
  app.use("/api/v1", shelterRoutes); // /api/v1/shelters, /api/v1/hospitals
  app.use("/api/v1/assignments", assignmentRoutes);
  app.use("/api/v1/analytics", analyticsRoutes);

  // 8. 404 Route Handler
  app.use((_req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      error: "Requested disaster response API route does not exist.",
    });
  });

  // 9. Centralized Error Handler
  app.use(errorHandler);

  return app;
}
