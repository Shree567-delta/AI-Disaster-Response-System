import dotenv from "dotenv";
import path from "path";

// Load environment variables from .env
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

export const ENV = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: parseInt(process.env.PORT || "3001", 10),
  CORS_ORIGIN: process.env.CORS_ORIGIN || "http://localhost:5173",
  JWT_SECRET: process.env.JWT_SECRET || "emergency_disaster_response_secure_key_2026_dev_seed",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "24h",
  BCRYPT_SALT_ROUNDS: parseInt(process.env.BCRYPT_SALT_ROUNDS || "12", 10),
  DATABASE_URL: process.env.DATABASE_URL || "",
  AI_SERVICE_URL: process.env.AI_SERVICE_URL || "http://localhost:8000",
  OPENWEATHER_API_KEY: process.env.OPENWEATHER_API_KEY || "",
  OPENROUTESERVICE_API_KEY: process.env.OPENROUTESERVICE_API_KEY || "",
  DEBUG_MODE: process.env.NODE_ENV !== "production" && process.env.DEBUG === "true",
};
