import mongoose from "mongoose";

const answerEvaluationSchema = new mongoose.Schema({
  score: { type: Number, min: 0, max: 10 },
  technicalAccuracy: { type: Number, min: 0, max: 10 },
  conceptualUnderstanding: { type: Number, min: 0, max: 10 },
  communication: { type: Number, min: 0, max: 10 },
  completeness: { type: Number, min: 0, max: 10 },
  strengths: { type: [String], default: [] },
  improvements: { type: [String], default: [] },
  feedback: { type: String, maxlength: 2000 },
}, { _id: false });

const questionSchema = new mongoose.Schema({
  prompt: { type: String, required: true, maxlength: 2000 },
  topic: { type: String, default: "General", maxlength: 80 },
  answer: { type: String, default: "", maxlength: 12000 },
  evaluation: { type: answerEvaluationSchema, default: undefined },
  isFollowUp: { type: Boolean, default: false },
}, { timestamps: true });

const interviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  role: { type: String, required: true, maxlength: 100 },
  type: { type: String, enum: ["technical", "behavioral", "hr", "resume-based", "mixed"], required: true },
  difficulty: { type: String, enum: ["beginner", "intermediate", "advanced"], required: true },
  mode: { type: String, enum: ["text", "voice"], default: "text" },
  status: { type: String, enum: ["in-progress", "completed"], default: "in-progress" },
  durationMinutes: { type: Number, min: 5, max: 90, required: true },
  questions: { type: [questionSchema], default: [] },
  startedAt: { type: Date, default: Date.now },
  endedAt: { type: Date },
}, { timestamps: true, versionKey: false });

interviewSchema.index({ user: 1, createdAt: -1 });
export const Interview = mongoose.models.Interview || mongoose.model("Interview", interviewSchema);
