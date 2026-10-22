import express from "express";
import upload from "../middleware/uploadMiddleware.js";
import { protect } from "../middleware/authMiddleware.js";
import { getProfile, updateProfile, uploadProfilePicture, } from "../controllers/profileController.js";

const router = express.Router();


router.get("/", protect, getProfile);
router.put("/", protect, updateProfile);
router.post(
  "/picture",
  protect,
  upload.single("profilePicture"),
  uploadProfilePicture
);

export default router;