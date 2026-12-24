import { Router } from "express";
import { body } from "express-validator";
import { analyzeSkills, getSkills } from "../controllers/skillsController.js";
import { requireAuth } from "../middleware/auth.js";
import { requireDatabase } from "../middleware/requireDatabase.js";
import { validateRequest } from "../middleware/validate.js";

const router = Router();
router.use(requireDatabase, requireAuth);
router.get("/", getSkills);
router.post("/analyze",
  body("role").optional().trim().isLength({ min: 2, max: 100 }),
  validateRequest,
  analyzeSkills,
);

export default router;
