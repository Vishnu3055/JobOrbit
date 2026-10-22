
import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import resumeUpload from "../middleware/resumeUploadMiddleware.js";

import {
  uploadResume,
  getMyResumes,
  deleteResume,
  getApplicantResume,
} from "../controllers/resumeController.js";

const router = express.Router();

// Candidate: Upload a PDF resume
router.post(
  "/upload",
  protect,
  resumeUpload.single("resume"),
  uploadResume
);

// Candidate: Get own resumes
router.get(
  "/",
  protect,
  getMyResumes
);

// Recruiter: Access resume attached to an application
router.get(
  "/applicant/:applicationId",
  protect,
  getApplicantResume
);

// Candidate: Delete own resume
router.delete(
  "/:id",
  protect,
  deleteResume
);

export default router;
