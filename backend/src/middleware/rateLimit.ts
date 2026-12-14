import rateLimit from "express-rate-limit";

// Global API rate limiter (100 requests per 15 minutes per IP)
export const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: "Too many requests from this IP address. Please slow down and try again later.",
  },
});

// Strict authentication rate limiter (prevent brute force credential stuffing)
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20, // 20 login attempts per 15 mins
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: "Excessive login attempts detected. For security, access is temporarily throttled.",
  },
});

// Emergency report submission rate limiter (prevent spam flood while allowing genuine crisis reports)
export const reportRateLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: "Too many incident submissions in a short duration. Please wait 5 minutes before filing another report.",
  },
});
