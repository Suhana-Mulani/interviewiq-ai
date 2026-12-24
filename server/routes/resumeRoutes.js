import { Router } from "express";
import multer from "multer";
import { analyzeLatestResume, deleteLatestResume, getResume, updateResumeAnalysis, uploadResume } from "../controllers/resumeController.js";
import { requireAuth } from "../middleware/auth.js";
import { requireDatabase } from "../middleware/requireDatabase.js";
import { AppError } from "../middleware/errors.js";
import { body, param } from "express-validator";
import { validateRequest } from "../middleware/validate.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(_request, file, callback) {
    if (file.mimetype !== "application/pdf") {
      return callback(new AppError(400, "Only PDF resumes are accepted.", "INVALID_RESUME_TYPE"));
    }
    return callback(null, true);
  },
});

router.use(requireDatabase, requireAuth);
router.get("/", getResume);
router.post("/upload", upload.single("resume"), uploadResume);
router.post("/analyze", analyzeLatestResume);
router.patch("/:id",
  param("id").isMongoId(),
  body("analysis").isObject(),
  body("analysis.summary").optional().isString().isLength({ max: 2000 }),
  ...["skills", "education", "projects", "experience", "certifications"].map((field) =>
    body(`analysis.${field}`).optional().isArray({ max: 20 }).custom((items) =>
      items.every((item) => typeof item === "string" && item.trim() && item.length <= 500))),
  validateRequest,
  updateResumeAnalysis,
);
router.delete("/", deleteLatestResume);

export default router;
