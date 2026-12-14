import { Request, Response, NextFunction } from "express";
import { ENV } from "../config/env";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void {
  const isDev = ENV.DEBUG_MODE;

  console.error(`[ERROR] ${new Date().toISOString()} - ${err.message}`);
  if (isDev) {
    console.error(err.stack);
  }

  res.status(500).json({
    success: false,
    error: isDev
      ? err.message
      : "An internal server error occurred while processing the emergency operation.",
    ...(isDev ? { stack: err.stack } : {}),
  });
}
