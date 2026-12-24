import { SkillAnalysis } from "../models/SkillAnalysis.js";
import { Resume } from "../models/Resume.js";
import { AppError } from "../middleware/errors.js";
import { compareSkills } from "../utils/skillFramework.js";
import { recommendSkillGaps } from "../services/groqService.js";

export async function analyzeSkills(request, response) {
  const role = request.user.targetRole || request.body.role;
  if (!role) throw new AppError(400, "Set a target job role before analyzing skill gaps.", "TARGET_ROLE_REQUIRED");
  const resume = await Resume.findOne({ user: request.user._id }).sort({ createdAt: -1 });
  const resumeSkills = resume?.analysis?.skills || [];
  const skills = compareSkills(role, request.user.skills, resumeSkills);
  const gaps = skills.filter((skill) => skill.status === "missing" || skill.status === "developing");
  const recommendations = await recommendSkillGaps({
    role,
    gaps: gaps.map(({ name, category, priority, status }) => ({ name, category, priority, status })),
  });
  const analysis = await SkillAnalysis.create({ user: request.user._id, role, skills, recommendations });
  return response.json({ data: { analysis } });
}

export async function getSkills(request, response) {
  const analysis = await SkillAnalysis.findOne({ user: request.user._id }).sort({ createdAt: -1 });
  return response.json({ data: { analysis } });
}
