
import Application from "../models/Application.js";
import Job from "../models/Job.js";
import Resume from "../models/Resume.js";
import mongoose from "mongoose";
import { calculateJobMatch } from "../services/jobMatchService.js";


export const applyForJob = async (req, res) => {
  try {
    // Only candidates can apply
    if (req.user.role !== "candidate") {
      return res.status(403).json({
        success: false,
        message: "Only candidates can apply for jobs",
      });
    }

    const { jobId, resumeId, coverLetter = "" } = req.body;

    if (!jobId || !resumeId) {
      return res.status(400).json({
        success: false,
        message: "Job ID and resume ID are required",
      });
    }

    if (
      typeof coverLetter !== "string" ||
      coverLetter.length > 3000
    ) {
      return res.status(400).json({
        success: false,
        message: "Cover letter must be a string of at most 3000 characters",
      });
    }

    const job = await Job.findById(jobId);

    if (!job || job.status !== "Published") {
      return res.status(404).json({
        success: false,
        message: "Published job not found",
      });
    }

    if (
      job.applicationDeadline &&
      new Date(job.applicationDeadline) < new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "Application deadline has passed",
      });
    }

    const resume = await Resume.findOne({
      _id: resumeId,
      user: req.user.userId,
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found or does not belong to you",
      });
    }

    const application = await Application.create({
      candidate: req.user.userId,
      job: job._id,
      resume: resume._id,
      coverLetter: coverLetter.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      application,
    });
  } catch (error) {
    // MongoDB duplicate-key error
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job",
      });
    }

    console.error("Apply for job error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit application",
    });
  }
};


export const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({
      candidate: req.user.userId,
    })
      .populate(
        "job",
        "title company location employmentType workMode experienceLevel salary status"
      )
      .populate("resume", "fileName skills")
      .select("-__v")
      .sort({ appliedAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error("Get my applications error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch your applications",
    });
  }
};


export const getApplicantsForJob = async (req, res) => {
  try {
    if (req.user.role !== "recruiter") {
      return res.status(403).json({
        success: false,
        message: "Only recruiters can view applicants",
      });
    }

    const { jobId } = req.params;

    if (!mongoose.isValidObjectId(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
    }

    const job = await Job.findOne({
      _id: jobId,
      recruiter: req.user.userId,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you do not own this job",
      });
    }

    const applications = await Application.find({ job: job._id })
      .populate("candidate", "name email")
      .populate("resume", "fileName skills")
      .select("-__v")
      .sort({ appliedAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      job: {
        id: job._id,
        title: job.title,
        company: job.company,
      },
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error("Get applicants error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch applicants",
    });
  }
};


export const updateApplicationStatus = async (req, res) => {
  try {
    if (req.user.role !== "recruiter") {
      return res.status(403).json({
        success: false,
        message: "Only recruiters can update application status",
      });
    }

    const { applicationId } = req.params;
    const { status } = req.body;

    const allowedStatuses = [
      "Under Review",
      "Shortlisted",
      "Rejected",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status",
      });
    }

    if (!mongoose.isValidObjectId(applicationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    const application = await Application.findById(applicationId);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    const job = await Job.findOne({
      _id: application.job,
      recruiter: req.user.userId,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Application not found for your jobs",
      });
    }

    if (application.status === "Withdrawn") {
      return res.status(400).json({
        success: false,
        message: "Withdrawn applications cannot be updated",
      });
    }

    application.status = status;
    application.statusUpdatedAt = new Date();

    await application.save();

    return res.status(200).json({
      success: true,
      message: "Application status updated successfully",
      application: {
        id: application._id,
        job: application.job,
        status: application.status,
        statusUpdatedAt: application.statusUpdatedAt,
      },
    });
  } catch (error) {
    console.error("Update application status error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update application status",
    });
  }
};



export const getJobMatch = async (req, res) => {
  try {
    if (req.user.role !== "candidate") {
      return res.status(403).json({
        success: false,
        message: "Only candidates can check job matches",
      });
    }

    const { jobId } = req.params;
    const { resumeId } = req.query;

    if (
      !mongoose.isValidObjectId(jobId) ||
      !resumeId ||
      !mongoose.isValidObjectId(resumeId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid job ID and resume ID are required",
      });
    }

    const job = await Job.findOne({
      _id: jobId,
      status: "Published",
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Published job not found",
      });
    }

    const resume = await Resume.findOne({
      _id: resumeId,
      user: req.user.userId,
    }).select("skills");

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found or does not belong to you",
      });
    }

    const match = calculateJobMatch(
      resume.skills || [],
      job.requiredSkills || []
    );

    return res.status(200).json({
      success: true,
      job: {
        id: job._id,
        title: job.title,
        company: job.company,
      },
      resumeId: resume._id,
      ...match,
    });
  } catch (error) {
    console.error("Get job match error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to calculate job match",
    });
  }
};




export const getRecommendedJobs = async (req, res) => {
  try {
    if (req.user.role !== "candidate") {
      return res.status(403).json({
        success: false,
        message: "Only candidates can get job recommendations",
      });
    }

    const { resumeId } = req.query;

    if (!resumeId || !mongoose.isValidObjectId(resumeId)) {
      return res.status(400).json({
        success: false,
        message: "A valid resume ID is required",
      });
    }

    // Ensure the resume belongs to the logged-in candidate
    const resume = await Resume.findOne({
      _id: resumeId,
      user: req.user.userId,
    }).select("skills");

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found or does not belong to you",
      });
    }

    // Find jobs the candidate has already applied for
    const existingApplications = await Application.find({
      candidate: req.user.userId,
    }).select("job");

    const appliedJobIds = existingApplications.map((application) =>
      application.job.toString()
    );

    // Only fetch published jobs whose deadlines have not passed
    const jobs = await Job.find({
      status: "Published",
      $and: [
        {
          $or: [
            { applicationDeadline: null },
            { applicationDeadline: { $exists: false } },
            { applicationDeadline: { $gte: new Date() } },
          ],
        },
      ],
    })
      .populate("recruiter", "name")
      .lean();

    // Match, filter and rank the recommendations
    const recommendations = jobs
      .filter(
        (job) =>
          !appliedJobIds.includes(job._id.toString()) &&
          Array.isArray(job.requiredSkills) &&
          job.requiredSkills.length > 0
      )
      .map((job) => {
        const match = calculateJobMatch(
          resume.skills || [],
          job.requiredSkills
        );

        return {
          job,
          ...match,
        };
      })
      .filter((item) => item.matchPercentage >= 20)
      .sort(
        (a, b) => b.matchPercentage - a.matchPercentage
      );

    return res.status(200).json({
      success: true,
      resumeId: resume._id,
      count: recommendations.length,
      recommendations,
    });
  } catch (error) {
    console.error("Job recommendations error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to generate job recommendations",
    });
  }
};
