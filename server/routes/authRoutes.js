import express from "express";
import {
    register,
    login,
    getProfile,
    updateProfile,
    changePassword,
    deleteAccount,
    requestOtpLogin,
    verifyOtpLogin,
} from '../controllers/authController.js';
import { authMiddleware } from "../middleware/authMiddleware.js";
import { loginLimiter, otpLimiter } from "../middleware/ratelimiter.js"; 

const router = express.Router();

// Public routes
router.post("/register", register);
router.post("/login", loginLimiter, login); 
router.post("/request-otp", otpLimiter, requestOtpLogin); 
router.post("/verify-otp", verifyOtpLogin);

// Protected routes
router.get("/profile", authMiddleware, getProfile);
router.put("/profile", authMiddleware, updateProfile);
router.put("/change-password", authMiddleware, changePassword);
router.delete("/delete", authMiddleware, deleteAccount);

export default router;
