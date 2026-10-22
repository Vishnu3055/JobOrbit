import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import { verifyTurnstileToken } from "./services/turnstileService.js";
import profileRoutes from "./routes/profileRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
const app = express();
const defaultDirectives = helmet.contentSecurityPolicy.getDefaultDirectives();

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        ...defaultDirectives,
        "script-src": [
          "'self'",
          "https://challenges.cloudflare.com",
        ],
        "frame-src": [
          "'self'",
          "https://challenges.cloudflare.com",
        ],
      },
    },
  })
);
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/resumes", resumeRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/applications", applicationRoutes);
app.use(express.static("public"));


app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

const PORT = process.env.PORT || 5000;

app.post("/api/test-turnstile", async (req, res) => {
  try {
    const { token } = req.body;

    const isHuman = await verifyTurnstileToken(
      token,
      req.ip
    );

    if (!isHuman) {
      return res.status(400).json({
        success: false,
        message: "Turnstile verification failed",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Turnstile verification successful",
    });
  } catch (error) {
    console.error("Turnstile test error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during Turnstile verification",
    });
  }
});

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});