import { Router } from "express";
import { body } from "express-validator";
import { createRoadmap, getRoadmap, updateRoadmapTask } from "../controllers/roadmapController.js";
import { requireAuth } from "../middleware/auth.js";
import { requireDatabase } from "../middleware/requireDatabase.js";
import { validateRequest } from "../middleware/validate.js";

const router = Router();
router.use(requireDatabase, requireAuth);
router.get("/", getRoadmap);
router.post("/generate", createRoadmap);
router.put("/tasks/:id",
  body("completed").isBoolean().toBoolean(),
  validateRequest,
  updateRoadmapTask,
);

export default router;
