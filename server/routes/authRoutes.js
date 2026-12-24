import { Router } from "express";
import { body } from "express-validator";
import { login, register, getProfile, updateProfile, deleteAccount } from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";
import { requireDatabase } from "../middleware/requireDatabase.js";
import { authLimiter } from "../middleware/rateLimits.js";
import { clearAuthCookie } from "../middleware/auth.js";
import { validateRequest } from "../middleware/validate.js";

const router = Router();

router.post("/logout", (_request, response) => {
  clearAuthCookie(response);
  return response.json({ data: { loggedOut: true } });
});
router.post("/register",
  authLimiter,
  body("name").trim().isLength({ min: 2, max: 80 }),
  body("email").isEmail().normalizeEmail(),
  body("password").isString().isLength({ min: 8, max: 128 }),
  validateRequest,
  requireDatabase,
  register,
);
router.post("/login",
  authLimiter,
  body("email").isEmail().normalizeEmail(),
  body("password").isString().notEmpty(),
  validateRequest,
  requireDatabase,
  login,
);
router.get("/profile", requireDatabase, requireAuth, getProfile);
router.patch("/profile",
  requireDatabase,
  requireAuth,
  body("name").optional().trim().isLength({ min: 2, max: 80 }),
  body("currentStatus").optional().trim().isLength({ max: 120 }),
  body("targetRole").optional().trim().isLength({ max: 100 }),
  body("experienceLevel").optional().isIn(["student", "fresher", "junior", "mid", ""]),
  body("skills").optional().isArray({ max: 30 }).custom((skills) =>
    skills.every((skill) => skill
      && typeof skill.name === "string"
      && skill.name.trim()
      && (skill.level === undefined || (Number.isInteger(skill.level) && skill.level >= 1 && skill.level <= 5)))),
  body("onboardingCompleted").optional().isBoolean().toBoolean(),
  validateRequest,
  updateProfile,
);
router.delete("/account",
  requireDatabase,
  requireAuth,
  body("password").isString().notEmpty(),
  body("confirmation").equals("DELETE"),
  validateRequest,
  deleteAccount,
);

export default router;
