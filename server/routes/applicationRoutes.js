
import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { applyForJob, getMyApplications, getApplicantsForJob, updateApplicationStatus, getJobMatch, getRecommendedJobs, } from "../controllers/applicationController.js";

const router = express.Router();

// Candidate applies for a job
router.get("/my", protect, getMyApplications);
router.get("/job/:jobId", protect, getApplicantsForJob);
router.patch("/:applicationId/status", protect, updateApplicationStatus);
router.get("/job/:jobId/match", protect, getJobMatch);

router.get("/recommendations", protect, getRecommendedJobs);

router.post("/", protect, applyForJob);

export default router;
    