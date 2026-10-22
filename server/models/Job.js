
import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Job title is required"],
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      required: [true, "Job description is required"],
      trim: true,
    },

    company: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
    },

    location: {
      type: String,
      required: [true, "Job location is required"],
      trim: true,
    },

    employmentType: {
      type: String,
      enum: ["Full-time", "Part-time", "Internship", "Contract"],
      required: true,
    },

    workMode: {
      type: String,
      enum: ["On-site", "Remote", "Hybrid"],
      default: "On-site",
    },

    experienceLevel: {
      type: String,
      enum: ["Fresher", "Entry-level", "Mid-level", "Senior"],
      default: "Fresher",
    },

    salary: {
      min: {
        type: Number,
        min: 0,
      },
      max: {
        type: Number,
        min: 0,
      },
      currency: {
        type: String,
        default: "INR",
      },
    },

    requiredSkills: {
      type: [String],
      default: [],
    },

    qualifications: {
      type: [String],
      default: [],
    },

    openings: {
      type: Number,
      default: 1,
      min: 1,
    },

    applicationDeadline: {
      type: Date,
    },

    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    status: {
      type: String,
      enum: ["Draft", "Published", "Closed"],
      default: "Draft",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent invalid salary ranges.
jobSchema.pre("validate", function () {
  if (
    this.salary?.min != null &&
    this.salary?.max != null &&
    this.salary.min > this.salary.max
  ) {
    this.invalidate("salary.max", "Maximum salary must be >= minimum salary");
  }
});

const Job = mongoose.model("Job", jobSchema);

export default Job;
