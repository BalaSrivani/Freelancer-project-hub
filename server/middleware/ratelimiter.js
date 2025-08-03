import rateLimit from "express-rate-limit";

// Limit login attempts
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Max 5 attempts per 15 mins
  message: { error: true, message: "Too many login attempts, try again later" }
});

// Limit OTP requests
export const otpLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 3, // Max 3 OTP requests per minute
  message: { error: true, message: "Too many OTP requests, try again later" }
});
