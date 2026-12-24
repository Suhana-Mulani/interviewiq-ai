import { Router } from "express";
import { body } from "express-validator";
import {
  endInterview,
  evaluateCurrentInterview,
  getCurrentQuestion,
  getInterviewHistory,
  getInterviewResult,
  startInterview,
  submitAnswer,
} from "../controllers/interviewController.js";
import { requireAuth } from "../middleware/auth.js";
import { requireDatabase } from "../middleware/requireDatabase.js";
import { validateRequest } from "../middleware/validate.js";

const router = Router();
router.use(requireDatabase, requireAuth);
router.get("/history", getInterviewHistory);
router.post("/start",
  body("type").isIn(["technical", "behavioral", "hr", "resume-based", "mixed"]),
  body("difficulty").isIn(["beginner", "intermediate", "advanced"]),
  body("role").optional().trim().isLength({ min: 2, max: 100 }),
  body("questionCount").optional().isInt({ min: 3, max: 10 }).toInt(),
  body("durationMinutes").optional().isInt({ min: 5, max: 90 }).toInt(),
  body("mode").optional().equals("text"),
  validateRequest,
  startInterview,
);
router.post("/question",
  body("interviewId").isMongoId(),
  validateRequest,
  getCurrentQuestion,
);
router.post("/answer",
  body("interviewId").isMongoId(),
  body("questionIndex").isInt({ min: 0 }).toInt(),
  body("answer").isString().trim().isLength({ min: 1, max: 12000 }),
  validateRequest,
  submitAnswer,
);
router.post("/evaluate",
  body("interviewId").isMongoId(),
  validateRequest,
  evaluateCurrentInterview,
);
router.post("/end",
  body("interviewId").isMongoId(),
  validateRequest,
  endInterview,
);
router.get("/:id/results", getInterviewResult);

export default router;
