import { Router } from "express";
import { body } from "express-validator";
import { chatWithMentor, getMentorHistory } from "../controllers/mentorController.js";
import { requireAuth } from "../middleware/auth.js";
import { requireDatabase } from "../middleware/requireDatabase.js";
import { validateRequest } from "../middleware/validate.js";

const router = Router();
router.use(requireDatabase, requireAuth);
router.get("/history", getMentorHistory);
router.post("/chat",
  body("message").isString().trim().isLength({ min: 1, max: 4000 }),
  body("conversationId").optional().isMongoId(),
  validateRequest,
  chatWithMentor,
);

export default router;
