import express from "express";
import {
  createProject,
  getAllProjects,
  getMyProjects,
  getAssignedProjects, 
  updateProject,
  deleteProject,
  assignFreelancer,
  updateStatus,
} from "../controllers/projectController.js";
import { authMiddleware, requireRole } from "../middleware/authMiddleware.js";

const router = express.Router();


//Public routes
router.get("/", getAllProjects);

//client-only routes
router.post("/", authMiddleware, requireRole("client"), createProject);
router.get("/my-projects", authMiddleware, requireRole("client"), getMyProjects);
router.put("/:id", authMiddleware, requireRole("client"), updateProject);
router.delete("/:id", authMiddleware, requireRole("client"), deleteProject);
router.put("/:id/assign-freelancer", authMiddleware, requireRole("client"), assignFreelancer);

//freelancer-only routes
router.get("/assigned-to-me", authMiddleware, requireRole("freelancer"), getAssignedProjects);

//SHARED ROUTES (Client or Assigned Freelancer)
// Update status of a project
router.put("/:id/status", authMiddleware, updateStatus);

export default router;
