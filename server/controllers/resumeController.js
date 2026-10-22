
import Resume from "../models/Resume.js";
import User from "../models/User.js";
import cloudinary from "../config/cloudinary.js";
import { extractResumeText } from "../services/resumeParser.js";
import { extractSkills } from "../services/skillExtractionService.js";
import Application from "../models/Application.js";
import Job from "../models/Job.js";

export const uploadResume = async (req, res) => {
  let uploadedPublicId = null;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a PDF resume",
      });
    }

    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.role !== "candidate") {
      return res.status(403).json({
        success: false,
        message: "Only candidates can upload resumes",
      });
    }

    // Upload the PDF to Cloudinary.
    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "jobportal/resumes",
          resource_type: "raw",
          format: "pdf",
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
        }
      );

      uploadStream.end(req.file.buffer);
    });

    uploadedPublicId = uploadResult.public_id;

const extractedText = await extractResumeText(req.file.buffer);
const skills = extractSkills(extractedText);
console.log("Total extracted characters:", extractedText.length);
console.log("Extracted resume text:", extractedText);
    // Save resume metadata in MongoDB.
    const resume = await Resume.create({
      user: user._id,
      fileName: req.file.originalname,
      fileUrl: uploadResult.secure_url,
      cloudinaryPublicId: uploadResult.public_id,
      fileSize: req.file.size,
      mimeType: "application/pdf",
      extractedText,
      skills,

    });

    return res.status(201).json({
      success: true,
      message: "Resume uploaded successfully",
      resume: {
        id: resume._id,
        fileName: resume.fileName,
        fileUrl: resume.fileUrl,
        fileSize: resume.fileSize,
        mimeType: resume.mimeType,
        createdAt: resume.createdAt,
      },
    });
  } catch (error) {
    // Avoid leaving an uploaded file behind if saving its metadata fails.
    if (uploadedPublicId) {
      try {
        await cloudinary.uploader.destroy(uploadedPublicId, {
          resource_type: "raw",
        });
      } catch (cleanupError) {
        console.error("Resume cleanup error:", cleanupError.message);
      }
    }

    console.error("Resume upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while uploading resume",
    });
  }
};


export const getMyResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({
      user: req.user.userId,
    })
      .select("-extractedText")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: resumes.length,
      resumes,
    });
  } catch (error) {
    console.error("Get resumes error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching resumes",
    });
  }
};


export const deleteResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      user: req.user.userId,
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    await cloudinary.uploader.destroy(
      resume.cloudinaryPublicId,
      { resource_type: "raw" }
    );

    await resume.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Resume deleted successfully",
    });
  } catch (error) {
    console.error("Delete resume error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while deleting resume",
    });
  }
};



export const getApplicantResume = async (req, res) => {
  try {
    const { applicationId } = req.params;

    // Only recruiters can access applicant resumes.
    const recruiter = await User.findById(req.user.userId).select("role");

    if (!recruiter || recruiter.role !== "recruiter") {
      return res.status(403).json({
        success: false,
        message: "Only recruiters can access applicant resumes",
      });
    }

    // Find the application and its associated job.
    const application = await Application.findById(applicationId)
      .populate("job", "recruiter")
      .populate("resume", "fileUrl fileName mimeType user");

    if (!application || !application.job || !application.resume) {
      return res.status(404).json({
        success: false,
        message: "Application or resume not found",
      });
    }

    // Ensure this recruiter owns the job.
    if (
      application.job.recruiter.toString() !== req.user.userId
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this resume",
      });
    }

    // Ensure the resume belongs to the candidate who applied.
    if (
      application.resume.user.toString() !==
      application.candidate.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Resume ownership verification failed",
      });
    }

    if (application.resume.mimeType !== "application/pdf") {
      return res.status(400).json({
        success: false,
        message: "Only PDF resumes are supported",
      });
    }

    return res.status(200).json({
      success: true,
      resume: {
        fileName: application.resume.fileName,
        fileUrl: application.resume.fileUrl,
        mimeType: application.resume.mimeType,
      },
    });
  } catch (error) {
    console.error("Applicant resume access error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while accessing applicant resume",
    });
  }
};

