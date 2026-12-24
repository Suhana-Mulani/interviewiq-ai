import { Router } from "express";
import multer from "multer";
import { body } from "express-validator";
import {
  analyzeGuestResume,
  analyzeGuestSkills,
  chatWithGuestMentor,
  generateGuestRoadmap,
  startGuestInterview,
  startGuestSession,
  submitGuestAnswer,
  useSampleCandidate,
} from "../controllers/guestController.js";
import { AppError } from "../middleware/errors.js";
import {
  guestActionLimiter,
  guestChatLimiter,
  guestInterviewLimiter,
  guestResumeLimiter,
  guestSessionLimiter,
} from "../middleware/rateLimits.js";
import { validateRequest } from "../middleware/validate.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1, fields: 2, fieldSize: 256, parts: 3 },
  fileFilter(_request, file, callback) {
    if (file.mimetype !== "application/pdf") {
      return callback(new AppError(400, "Only PDF resumes are accepted.", "INVALID_RESUME_TYPE"));
    }
    return callback(null, true);
  },
});

router.use(guestActionLimiter);
router.post("/session", guestSessionLimiter, startGuestSession);
router.post("/chat",
  guestChatLimiter,
  body("guestSessionId").isUUID(),
  body("message").isString().trim().isLength({ min: 1, max: 1000 }),
  validateRequest,
  chatWithGuestMentor,
);
router.post("/resume/sample",
  body("guestSessionId").isUUID(),
  validateRequest,
  useSampleCandidate,
);
router.post("/resume/analyze",
  guestResumeLimiter,
  upload.single("resume"),
  body("guestSessionId").isUUID(),
  body("role").optional().trim().isLength({ min: 2, max: 100 }),
  validateRequest,
  analyzeGuestResume,
);
router.post("/skills/analyze",
  guestChatLimiter,
  body("guestSessionId").isUUID(),
  body("role").trim().isLength({ min: 2, max: 100 }),
  validateRequest,
  analyzeGuestSkills,
);
router.post("/interview/start",
  guestInterviewLimiter,
  body("guestSessionId").isUUID(),
  body("role").trim().isLength({ min: 2, max: 100 }),
  body("type").isIn(["technical", "behavioral"]),
  body("difficulty").isIn(["beginner", "intermediate", "advanced"]),
  validateRequest,
  startGuestInterview,
);
router.post("/interview/answer",
  guestChatLimiter,
  body("guestSessionId").isUUID(),
  body("questionIndex").isInt({ min: 0, max: 2 }).toInt(),
  body("answer").isString().trim().isLength({ min: 1, max: 4000 }),
  validateRequest,
  submitGuestAnswer,
);
router.post("/roadmap/preview",
  guestResumeLimiter,
  body("guestSessionId").isUUID(),
  body("role").trim().isLength({ min: 2, max: 100 }),
  validateRequest,
  generateGuestRoadmap,
);

export default router;
