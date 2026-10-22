import bcrypt from "bcryptjs";
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import mongoose from "mongoose";
import { sendVerificationEmail } from "../services/emailService.js";
import { verifyTurnstileToken } from "../services/turnstileService.js";

export const registerUser = async (req, res) => {
  try {
    const { name, email, password, role, turnstileToken, } = req.body;

    const isHuman = await verifyTurnstileToken(
  turnstileToken,
  req.ip
);

if (!isHuman) {
  return res.status(400).json({
    success: false,
    message: "Human verification failed",
  });
}

const allowedRoles = ["candidate", "recruiter"];

const userRole = role || "candidate";

if (!allowedRoles.includes(userRole)) {
  return res.status(400).json({
    success: false,
    message: "Invalid role. Role must be candidate or recruiter",
  });
}

    // 1. Check required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    // 2. Check if user already exists
    const existingUser = await User.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User with this email already exists",
      });
    }

    // 3. Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    


    // 4. Generate email verification token
    const verificationToken = crypto.randomBytes(32).toString("hex");
    

const verificationTokenExpires = new Date(
  Date.now() + 24 * 60 * 60 * 1000
);



console.log("GENERATED TOKEN:", verificationToken);


    // 4. Create user
   const user = await User.create({
  name,
  email: email.toLowerCase(),
  password: hashedPassword,
  role: userRole,
  verificationToken,
  verificationTokenExpires,
});

const verificationLink =
  `${process.env.CLIENT_URL}/verify-email/${verificationToken}`;

await sendVerificationEmail(user.email, verificationLink);

console.log("REGISTER DB:", mongoose.connection.name);
console.log("REGISTER COLLECTION:", User.collection.name);

console.log("SAVED TOKEN:", user.verificationToken);
console.log("SAVED EXPIRY:", user.verificationTokenExpires);

    // 5. Send response
    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during registration",
    });
  }
};


// Add VerifyEmail


export const verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;
    console.log("TOKEN RECEIVED:", token);
console.log("TOKEN LENGTH:", token?.length);


console.log("VERIFY DB:", mongoose.connection.name);
console.log("VERIFY COLLECTION:", User.collection.name);

    // Check all users having a verification token
    

    const userByToken = await User.findOne({
      verificationToken: token,
    });

    console.log("USER BY TOKEN:", userByToken);

    if (!userByToken) {
      return res.status(400).json({
        success: false,
        message: "Token not found in database",
      });
    }

    console.log("TOKEN EXPIRY:", userByToken.verificationTokenExpires);
    console.log("CURRENT TIME:", new Date());

    if (userByToken.verificationTokenExpires <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Verification token has expired",
      });
    }

    userByToken.isVerified = true;
    userByToken.verificationToken = null;
    userByToken.verificationTokenExpires = null;

    await userByToken.save();

    return res.status(200).json({
      success: true,
      message: "Email verified successfully",
    });

  } catch (error) {
    console.error("Email verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during email verification",
    });
  }
};



export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // 2. Find user
   const user = await User.findOne({
    email: email.toLowerCase(),
}).select("+password");


    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }


    // 3. Compare password
    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );


    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // 4. User must verify account before login
    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your account before logging in",
        requiresVerification: true,
      });
    }

    // 5. Create access token
    const accessToken = jwt.sign(
      {
        userId: user._id,
        role: user.role,
      },
      process.env.ACCESS_TOKEN_SECRET,
      {
        expiresIn: "15m",
      }
    );

    // 6. Create refresh token
    const refreshToken = crypto.randomBytes(64).toString("hex");

    // 7. Hash refresh token before storing
    const refreshTokenHash = crypto
      .createHash("sha256")
      .update(refreshToken)
      .digest("hex");

    user.refreshTokenHash = refreshTokenHash;
    user.lastLoginAt = new Date();

    await user.save();

    // 8. Store refresh token in httpOnly cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // 9. Send response
    return res.status(200).json({
      success: true,
      message: "Login successful",
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during login",
    });
  }
};


export const refreshAccessToken = async (req, res) => {
  try {
    // 1. Get refresh token from cookie
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh token missing",
      });
    }

    // 2. Hash the refresh token
    const refreshTokenHash = crypto
      .createHash("sha256")
      .update(refreshToken)
      .digest("hex");

    // 3. Find user with matching refresh token hash
    const user = await User.findOne({
      refreshTokenHash,
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid refresh token",
      });
    }

    // 4. Generate new access token
    const accessToken = jwt.sign(
      {
        userId: user._id,
        role: user.role,
      },
      process.env.ACCESS_TOKEN_SECRET,
      {
        expiresIn: "15m",
      }
    );

    // 5. Send new access token
    return res.status(200).json({
  success: true,
  accessToken,
  user: {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isVerified: user.isVerified,
  },
});
  } catch (error) {
    console.error("Refresh token error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while refreshing token",
    });
  }
};

export const logoutUser = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    // If there is no refresh token, just clear the cookie
    if (!refreshToken) {
      res.clearCookie("refreshToken", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
      });

      return res.status(200).json({
        success: true,
        message: "Logged out successfully",
      });
    }

    // Hash refresh token
    const refreshTokenHash = crypto
      .createHash("sha256")
      .update(refreshToken)
      .digest("hex");

    // Find user and remove stored refresh token
    const user = await User.findOne({
      refreshTokenHash,
    });

    if (user) {
      user.refreshTokenHash = null;
      await user.save();
    }

    // Clear refresh token cookie
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Logout error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during logout",
    });
  }
};