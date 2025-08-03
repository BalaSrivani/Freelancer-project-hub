import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/user.js";
import nodemailer from "nodemailer";

// REGISTER USER
export const register = async (req, res) => {
  const { name, email, password, role, profile_picture_url, bio, skills } = req.body;

  // Basic validations
  if (!name) return res.status(400).json({ error: true, message: "Name is required" });
  if (!email) return res.status(400).json({ error: true, message: "Email is required" });
  if (!password) return res.status(400).json({ error: true, message: "Password is required" });
  if (!role) return res.status(400).json({ error: true, message: "Role is required" });
  if (role === "freelancer" && (!skills || skills.length === 0)) {
    return res.status(400).json({ error: true, message: "Skills are required for freelancers" });
  }

  try {
    const existingUser = await User.findOne({ email});
    if (existingUser) {
      return res.status(400).json({ error: true, message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role,
      profile_picture_url,
      bio,
      skills,
    });

    await newUser.save();

    const { password: _, ...userWithoutPassword } = newUser.toObject();

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: userWithoutPassword,
    });

  } catch (error) {
    console.error("Error registering user:", error);
    res.status(500).json({ error: true, message: "Internal Server Error" });
  }
};

// LOGIN USER
export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: true, message: "Email and password are required" });
  }

  try {
    const user = await User.findOne({ email});
    if (!user) {
      return res.status(400).json({ error: true, message: "Invalid email or password" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ error: true, message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    const { password: _, ...userWithoutPassword } = user.toObject();

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: userWithoutPassword,
    });

  } catch (error) {
    console.error("Error logging in user:", error);
    res.status(500).json({ error: true, message: "Internal Server Error" });
  }
};

// GET CURRENT USER PROFILE
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("-password");
    if (!user) return res.status(404).json({ error: true, message: "User not found" });

    res.status(200).json({ success: true, user });
  } catch (error) {
    console.error("Error fetching profile:", error);
    res.status(500).json({ error: true, message: "Internal Server Error" });
  }
};

// UPDATE PROFILE
export const updateProfile = async (req, res) => {
  try {
    const updates = req.body;
    delete updates.password; // Prevent password change here

    const updatedUser = await User.findByIdAndUpdate(
      req.user.userId,
      updates,
      { new: true }
    ).select("-password");

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    res.status(500).json({ error: true, message: "Internal Server Error" });
  }
};

// CHANGE PASSWORD
export const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: true, message: "Both current and new password are required" });
  }

  try {
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ error: true, message: "User not found" });

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return res.status(400).json({ error: true, message: "Current password is incorrect" });

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.status(200).json({ success: true, message: "Password updated successfully" });
  } catch (error) {
    console.error("Error changing password:", error);
    res.status(500).json({ error: true, message: "Internal Server Error" });
  }
};

// DELETE ACCOUNT (with password confirmation)
export const deleteAccount = async (req, res) => {
  const { password } = req.body;

  if (!password) {
    return res.status(400).json({ error: true, message: "Password is required to delete account" });
  }

  try {
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ error: true, message: "User not found" });

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: true, message: "Incorrect password" });
    }

    await User.findByIdAndDelete(req.user.userId);

    res.status(200).json({ success: true, message: "Account deleted successfully" });
  } catch (error) {
    console.error("Error deleting account:", error);
    res.status(500).json({ error: true, message: "Internal Server Error" });
  }
};



export const requestOtpLogin = async (req, res) => {
  const { email } = req.body;

  if (!email) return res.status(400).json({ error: true, message: "Email is required" });

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: true, message: "User not found" });

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Set expiry time (5 minutes)
    user.otp = otp;
    user.otpExpires = new Date(Date.now() + 5 * 60 * 1000);
    await user.save();

    // Email transporter
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER, // your email
        pass: process.env.EMAIL_PASS  // app password
      }
    });

    // Send OTP email
    await transporter.sendMail({
      from: `"Freelancer Platform" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Your OTP Code",
      text: `Your OTP is: ${otp} (valid for 5 minutes)`,
    });

    res.status(200).json({ success: true, message: "OTP sent to email" });

  } catch (error) {
    console.error("OTP request error:", error);
    res.status(500).json({ error: true, message: "Internal server error" });
  }
};


export const verifyOtpLogin = async (req, res) => {
  const { email, otp } = req.body;

  // 1. Validate input
  if (!email || !otp) {
    return res.status(400).json({ error: true, message: "Email and OTP are required" });
  }

  try {
    // 2. Find the user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: true, message: "User not found" });
    }

    // 3. Check if OTP exists
    if (!user.otp || !user.otpExpires) {
      return res.status(400).json({ error: true, message: "No OTP request found. Please request a new OTP." });
    }

    // 4. Check if OTP matches
    if (user.otp !== otp) {
      return res.status(400).json({ error: true, message: "Invalid OTP" });
    }

    // 5. Check if OTP is expired
    if (user.otpExpires < Date.now()) {
      // Clear expired OTP from DB
      user.otp = null;
      user.otpExpires = null;
      await user.save();
      return res.status(400).json({ error: true, message: "OTP expired. Please request a new one." });
    }

    // 6. Clear OTP after successful verification
    user.otp = null;
    user.otpExpires = null;
    await user.save();

    // 7. Generate JWT token
    const token = jwt.sign(
      { userId: user._id, role: user.role }, // Include role for RBAC
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    // 8. Return response
    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("OTP verify error:", error);
    res.status(500).json({ error: true, message: "Internal server error" });
  }
};



