
import Job from "../models/Job.js";
import User from "../models/User.js";

// @desc   Create a new job
// @route  POST /api/jobs
// @access Private (Recruiter)
export const createJob = async (req, res) => {
  try {
    const userId = req.user.userId;

    // Verify that the logged-in user is a recruiter
    const user = await User.findById(userId).select("role");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.role !== "recruiter") {
      return res.status(403).json({
        success: false,
        message: "Only recruiters can create jobs",
      });
    }

    const {
      title,
      description,
      company,
      location,
      employmentType,
      workMode,
      experienceLevel,
      salary,
      requiredSkills,
      qualifications,
      openings,
      applicationDeadline,
      status,
    } = req.body;

    // Validate required fields
    if (
      !title?.trim() ||
      !description?.trim() ||
      !company?.trim() ||
      !location?.trim() ||
      !employmentType
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Title, description, company, location, and employment type are required",
      });
    }

    // Prevent recruiters from publishing invalid status values
    const allowedStatuses = ["Draft", "Published"];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job status",
      });
    }

    const job = await Job.create({
      title,
      description,
      company,
      location,
      employmentType,
      workMode,
      experienceLevel,
      salary,
      requiredSkills,
      qualifications,
      openings,
      applicationDeadline,
      status: status || "Draft",
      recruiter: user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Job created successfully",
      job,
    });
  } catch (error) {
    console.error("Create job error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while creating job",
    });
  }
};




export const getPublishedJobs = async (req, res) => {
  try {
    const {
      search,
      location,
      employmentType,
      workMode,
      experienceLevel,
      skills,
      page = 1,
      limit = 10,
    } = req.query;

    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(
      50,
      Math.max(1, parseInt(limit, 10) || 10)
    );

    const filter = { status: "Published" };

    if (search?.trim()) {
      const searchRegex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { title: searchRegex },
        { company: searchRegex },
        { description: searchRegex },
      ];
    }

    if (location?.trim()) {
      filter.location = {
        $regex: location.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        $options: "i",
      };
    }

    if (employmentType) filter.employmentType = employmentType;
    if (workMode) filter.workMode = workMode;
    if (experienceLevel) filter.experienceLevel = experienceLevel;

    if (skills?.trim()) {
      const requestedSkills = skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean);

      if (requestedSkills.length) {
        filter.requiredSkills = {
          $in: requestedSkills.map(
            (skill) => new RegExp(
              `^${skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
              "i"
            )
          ),
        };
      }
    }

    const skip = (currentPage - 1) * pageSize;

    const [jobs, totalJobs] = await Promise.all([
      Job.find(filter)
        .select("-__v")
        .populate("recruiter", "name")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize)
        .lean(),

      Job.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: jobs.length,
      totalJobs,
      totalPages: Math.ceil(totalJobs / pageSize),
      currentPage,
      pageSize,
      jobs,
    });
  } catch (error) {
    console.error("Get published jobs error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch jobs",
    });
  }
};



export const getPublishedJobById = async (req, res) => {
  try {
    const { jobId } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
    }

    const job = await Job.findOne({
      _id: jobId,
      status: "Published",
    })
      .select("-__v")
      .populate("recruiter", "name")
      .lean();

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or no longer available",
      });
    }

    return res.status(200).json({
      success: true,
      job,
    });
  } catch (error) {
    console.error("Get job details error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch job details",
    });
  }
};




import mongoose from "mongoose";

// Add these functions to your existing jobController.js.
// Keep your existing imports and controller functions.

// @desc    Get jobs posted by the logged-in recruiter
// @route   GET /api/jobs/mine
// @access  Private (Recruiter)
export const getMyJobs = async (req, res) => {
  try {
    if (req.user.role !== "recruiter") {
      return res.status(403).json({
        success: false,
        message: "Only recruiters can view their jobs",
      });
    }

    const jobs = await Job.find({
      recruiter: req.user.userId,
    })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    console.error("Get recruiter jobs error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch your jobs",
    });
  }
};

// @desc    Update a job owned by the logged-in recruiter
// @route   PATCH /api/jobs/:jobId
// @access  Private (Recruiter)
export const updateJob = async (req, res) => {
  try {
    if (req.user.role !== "recruiter") {
      return res.status(403).json({
        success: false,
        message: "Only recruiters can update jobs",
      });
    }

    const { jobId } = req.params;

    if (!mongoose.isValidObjectId(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "company",
      "location",
      "employmentType",
      "workMode",
      "experienceLevel",
      "salary",
      "requiredSkills",
      "qualifications",
      "openings",
      "applicationDeadline",
      "status",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    if (
      updates.status !== undefined &&
      !["Draft", "Published", "Closed"].includes(updates.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid job status",
      });
    }

    // Include recruiter ownership in the query.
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

    for (const [field, value] of Object.entries(updates)) {
      job.set(field, value);
    }

    await job.save();

    return res.status(200).json({
      success: true,
      message: "Job updated successfully",
      job,
    });
  } catch (error) {
    console.error("Update job error:", error);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update job",
    });
  }
};

// @desc    Delete a job owned by the logged-in recruiter
// @route   DELETE /api/jobs/:jobId
// @access  Private (Recruiter)
export const deleteJob = async (req, res) => {
  try {
    if (req.user.role !== "recruiter") {
      return res.status(403).json({
        success: false,
        message: "Only recruiters can delete jobs",
      });
    }

    const { jobId } = req.params;

    if (!mongoose.isValidObjectId(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
    }

    const job = await Job.findOneAndDelete({
      _id: jobId,
      recruiter: req.user.userId,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you do not own this job",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Job deleted successfully",
    });
  } catch (error) {
    console.error("Delete job error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete job",
    });
  }
};

