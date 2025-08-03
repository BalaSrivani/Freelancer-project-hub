import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum:["client", "freelancer"], required: true },
    profile_picture_url: { type: String, default: null },
    bio: { type: String, default: null },
    skills: [{ type: String }],
    otp: { type: String, default: null },
    otpExpires: { type: Date, default: null }
}, { timestamps: true });

export const User = mongoose.model("User", userSchema);
