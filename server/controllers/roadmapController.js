import { Roadmap } from "../models/Roadmap.js";
import { SkillAnalysis } from "../models/SkillAnalysis.js";
import { AppError } from "../middleware/errors.js";
import { generateRoadmap } from "../services/groqService.js";

export async function getRoadmap(request, response) {
  const roadmap = await Roadmap.findOne({ user: request.user._id }).sort({ updatedAt: -1 });
  return response.json({ data: { roadmap } });
}

export async function createRoadmap(request, response) {
  const analysis = await SkillAnalysis.findOne({ user: request.user._id }).sort({ createdAt: -1 });
  if (!analysis) throw new AppError(409, "Analyze your skills before creating a personalized roadmap.", "SKILL_ANALYSIS_REQUIRED");
  const gaps = analysis.skills.filter((skill) => skill.status === "missing" || skill.status === "developing");
  const tasks = await generateRoadmap({
    role: analysis.role,
    level: request.user.experienceLevel,
    gaps: gaps.map(({ name, category, priority, status }) => ({ name, category, priority, status })),
  });
  const roadmap = await Roadmap.create({ user: request.user._id, role: analysis.role, tasks });
  return response.status(201).json({ data: { roadmap } });
}

export async function updateRoadmapTask(request, response) {
  const roadmap = await Roadmap.findOne({ user: request.user._id, "tasks._id": request.params.id });
  if (!roadmap) throw new AppError(404, "That roadmap task could not be found.", "ROADMAP_TASK_NOT_FOUND");
  const task = roadmap.tasks.id(request.params.id);
  task.completed = request.body.completed;
  await roadmap.save();
  return response.json({ data: { task } });
}
