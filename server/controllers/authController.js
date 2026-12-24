import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { ChatHistory } from "../models/ChatHistory.js";
import { Interview } from "../models/Interview.js";
import { InterviewResult } from "../models/InterviewResult.js";
import { Resume } from "../models/Resume.js";
import { Roadmap } from "../models/Roadmap.js";
import { SkillAnalysis } from "../models/SkillAnalysis.js";
import { User } from "../models/User.js";
import { AppError } from "../middleware/errors.js";
import { assertJwtConfigured, clearAuthCookie, setAuthCookie } from "../middleware/auth.js";

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    currentStatus: user.currentStatus,
    targetRole: user.targetRole,
    experienceLevel: user.experienceLevel,
    skills: user.skills,
    onboardingCompleted: user.onboardingCompleted,
  };
}

export async function register(request, response) {
  assertJwtConfigured();
  const { name, email, password } = request.body;
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash });
  setAuthCookie(response, user.id);
  return response.status(201).json({ data: { user: publicUser(user) } });
}

export async function login(request, response) {
  const user = await User.findOne({ email: request.body.email }).select("+passwordHash");
  if (!user || !(await bcrypt.compare(request.body.password, user.passwordHash))) {
    throw new AppError(401, "Email or password is incorrect.", "INVALID_CREDENTIALS");
  }
  setAuthCookie(response, user.id);
  return response.json({ data: { user: publicUser(user) } });
}

export async function getProfile(request, response) {
  return response.json({ data: { user: publicUser(request.user) } });
}

export async function updateProfile(request, response) {
  const allowedFields = ["name", "currentStatus", "targetRole", "experienceLevel", "skills", "onboardingCompleted"];
  for (const field of allowedFields) {
    if (Object.hasOwn(request.body, field)) request.user[field] = request.body[field];
  }
  await request.user.save();
  return response.json({ data: { user: publicUser(request.user) } });
}

export async function deleteAccount(request, response) {
  const user = await User.findById(request.user._id).select("+passwordHash");
  if (!user || !(await bcrypt.compare(request.body.password, user.passwordHash))) {
    throw new AppError(401, "Your password is incorrect. Account data was not deleted.", "INVALID_CREDENTIALS");
  }

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      await Resume.deleteMany({ user: user._id }, { session });
      await SkillAnalysis.deleteMany({ user: user._id }, { session });
      await ChatHistory.deleteMany({ user: user._id }, { session });
      await Roadmap.deleteMany({ user: user._id }, { session });
      await InterviewResult.deleteMany({ user: user._id }, { session });
      await Interview.deleteMany({ user: user._id }, { session });
      await User.deleteOne({ _id: user._id }, { session });
    });
  } finally {
    await session.endSession();
  }
  clearAuthCookie(response);
  return response.json({ data: { deleted: true } });
}
