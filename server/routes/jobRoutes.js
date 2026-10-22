
import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  createJob,
  getPublishedJobs,
  getPublishedJobById,
  getMyJobs,
  updateJob,
  deleteJob,
} from "../controllers/jobController.js";

const router = express.Router();

// Public: published jobs
router.get("/", getPublishedJobs);

// Private: recruiter manages their own jobs
router.get("/mine", protect, getMyJobs);
router.post("/", protect, createJob);
router.patch("/:jobId", protect, updateJob);
router.delete("/:jobId", protect, deleteJob);

// Public: one published job
router.get("/:jobId", getPublishedJobById);

export default router;
