import { Project } from "../models/project.js";
import mongoose from "mongoose";

// ✅ Utility to validate Mongo ObjectId
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// CREATE PROJECT (Client only)
export const createProject = async (req, res) => {
  const { title, description, budget } = req.body;

  if (!title || !description || !budget) {
    return res.status(400).json({ error: true, message: "Title, description, and budget are required" });
  }

  try {
    const newProject = new Project({
      title,
      description,
      budget,
      client_id: req.user.userId, // client is logged-in user
    });

    await newProject.save();
    res.status(201).json({ success: true, message: "Project created successfully", project: newProject });
  } catch (error) {
    console.error("Error creating project:", error);
    res.status(500).json({ error: true, message: "Internal Server Error" });
  }
};

// GET ALL PROJECTS (Public) with pagination, filtering, and sorting
export const getAllProjects = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, minBudget, maxBudget, search, sort } = req.query;

    let query = {};
    if (status) query.status = status;
    if (minBudget || maxBudget) {
      query.budget = {};
      if (minBudget) query.budget.$gte = Number(minBudget);
      if (maxBudget) query.budget.$lte = Number(maxBudget);
    }
    if (search) {
      query.title = { $regex: search, $options: "i" };
    }

    // Sorting
    let sortOption = { createdAt: -1 };
    if (sort === "budget_asc") sortOption = { budget: 1 };
    if (sort === "budget_desc") sortOption = { budget: -1 };
    if (sort === "date_asc") sortOption = { createdAt: 1 };
    if (sort === "date_desc") sortOption = { createdAt: -1 };

    const projects = await Project.find(query)
      .populate("client_id", "name email")
      .populate("freelancer_id", "name email")
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Project.countDocuments(query);

    res.status(200).json({
      success: true,
      page: Number(page),
      totalPages: Math.ceil(total / limit),
      totalProjects: total,
      projects
    });
  } catch (error) {
    console.error("Error fetching projects:", error);
    res.status(500).json({ error: true, message: "Internal Server Error" });
  }
};

// GET MY PROJECTS (Client only)
export const getMyProjects = async (req, res) => {
  try {
    const projects = await Project.find({ client_id: req.user.userId });
    res.status(200).json({ success: true, projects });
  } catch (error) {
    console.error("Error fetching my projects:", error);
    res.status(500).json({ error: true, message: "Internal Server Error" });
  }
};

// GET PROJECTS ASSIGNED TO ME (Freelancer only)
export const getAssignedProjects = async (req, res) => {
  try {
    const projects = await Project.find({ freelancer_id: req.user.userId });
    res.status(200).json({ success: true, projects });
  } catch (error) {
    console.error("Error fetching assigned projects:", error);
    res.status(500).json({ error: true, message: "Internal Server Error" });
  }
};

// UPDATE PROJECT DETAILS (Client only, only if not completed/cancelled)
export const updateProject = async (req, res) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({ error: true, message: "Invalid project ID" });
  }

  try {
    const project = await Project.findOne({ _id: id, client_id: req.user.userId });
    if (!project) {
      return res.status(404).json({ error: true, message: "Project not found or not owned by you" });
    }

    if (["completed", "cancelled"].includes(project.status)) {
      return res.status(400).json({ error: true, message: "Cannot update a completed or cancelled project" });
    }

    Object.assign(project, req.body);
    await project.save();

    res.status(200).json({ success: true, message: "Project updated successfully", project });
  } catch (error) {
    console.error("Error updating project:", error);
    res.status(500).json({ error: true, message: "Internal Server Error" });
  }
};

// DELETE PROJECT (Soft delete by setting status to cancelled)
export const deleteProject = async (req, res) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({ error: true, message: "Invalid project ID" });
  }

  try {
    const project = await Project.findOne({ _id: id, client_id: req.user.userId });
    if (!project) {
      return res.status(404).json({ error: true, message: "Project not found or not owned by you" });
    }

    project.status = "cancelled"; // Soft delete
    await project.save();

    res.status(200).json({ success: true, message: "Project cancelled successfully" });
  } catch (error) {
    console.error("Error deleting project:", error);
    res.status(500).json({ error: true, message: "Internal Server Error" });
  }
};

// ASSIGN FREELANCER TO PROJECT (Client only)
export const assignFreelancer = async (req, res) => {
  const { id } = req.params;
  const { freelancer_id } = req.body;

  if (!freelancer_id) {
    return res.status(400).json({ error: true, message: "Freelancer ID is required" });
  }
  if (!isValidObjectId(id) || !isValidObjectId(freelancer_id)) {
    return res.status(400).json({ error: true, message: "Invalid ID format" });
  }

  try {
    const project = await Project.findOne({ _id: id, client_id: req.user.userId });
    if (!project) {
      return res.status(404).json({ error: true, message: "Project not found or not owned by you" });
    }

    if (["completed", "cancelled"].includes(project.status)) {
      return res.status(400).json({ error: true, message: "Cannot assign freelancer to a completed or cancelled project" });
    }

    project.freelancer_id = freelancer_id;
    project.status = "in-progress";
    await project.save();

    res.status(200).json({ success: true, message: "Freelancer assigned successfully", project });
  } catch (error) {
    console.error("Error assigning freelancer:", error);
    res.status(500).json({ error: true, message: "Internal Server Error" });
  }
};

// UPDATE PROJECT STATUS (Client or Assigned Freelancer)
export const updateStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!["open", "in-progress", "completed", "cancelled"].includes(status)) {
    return res.status(400).json({ error: true, message: "Invalid status" });
  }
  if (!isValidObjectId(id)) {
    return res.status(400).json({ error: true, message: "Invalid project ID" });
  }

  try {
    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({ error: true, message: "Project not found" });
    }

    if (project.client_id.toString() !== req.user.userId &&
        project.freelancer_id?.toString() !== req.user.userId) {
      return res.status(403).json({ error: true, message: "You do not have permission to update this project" });
    }

    project.status = status;
    await project.save();

    res.status(200).json({ success: true, message: "Project status updated", project });
  } catch (error) {
    console.error("Error updating status:", error);
    res.status(500).json({ error: true, message: "Internal Server Error" });
  }
};
