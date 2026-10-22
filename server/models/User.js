import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must contain at least 2 characters"],
      maxlength: [50, "Name cannot exceed 50 characters"],
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        "Please enter a valid email address",
      ],
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must contain at least 8 characters"],
      select: false,
    },
    verificationToken: {
  type: String,
  default: null,
},

verificationTokenExpires: {
  type: Date,
  default: null,
},

    role: {
      type: String,
      enum: ["candidate", "recruiter", "admin"],
      default: "candidate",
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    profile: {
      phone: {
        type: String,
        default: "",
      },

      profilePicture: {
        type: String,
        default: "",
      },


      location: {
        type: String,
        default: "",
      },
      

      bio: {
        type: String,
        default: "",
        maxlength: 500,
      },
    },

          refreshTokenHash: {
  type: String,
  default: null,
},

lastLoginAt: {
  type: Date,
  default: null,
},
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

export default User;