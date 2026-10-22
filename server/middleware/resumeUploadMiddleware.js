
import multer from "multer";

const storage = multer.memoryStorage();

const resumeUpload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // Maximum 5 MB
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      return cb(new Error("Only PDF resumes are allowed"));
    }

    cb(null, true);
  },
});

export default resumeUpload;
