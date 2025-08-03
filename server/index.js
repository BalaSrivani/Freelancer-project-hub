import express from "express";
import connectDB from "./config/db.js";
import {startOtpCleanupJob} from "./config/crons.js";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
connectDB();
startOtpCleanupJob();

const app = express();

app.use(cors());

app.use(express.json());

app.use("/api", authRoutes);
app.use("/api/projects", projectRoutes)

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});



