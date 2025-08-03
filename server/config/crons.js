import cron from "node-cron";
import { User } from "../models/user.js";

export const startOtpCleanupJob = () => {
  cron.schedule("*/1 * * * *", async () => { // every 30 mins
    try {
      const result = await User.updateMany(
        { otpExpires: { $lt: new Date() } },
        { $set: { otp: null, otpExpires: null } }
      );
      if (result.modifiedCount > 0) {
        console.log(`✅ Expired OTPs cleared: ${result.modifiedCount} users updated`);
      }
    } catch (err) {
      console.error("❌ OTP cleanup job failed:", err);
    }
  });

  console.log("🕒 OTP cleanup cron job started");
};
