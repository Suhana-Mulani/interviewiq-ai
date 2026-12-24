import mongoose from "mongoose";

const interviewResultSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  interview: { type: mongoose.Schema.Types.ObjectId, ref: "Interview", required: true, unique: true },
  overallScore: { type: Number, min: 0, max: 100, required: true },
  technicalAccuracy: { type: Number, min: 0, max: 10, required: true },
  conceptualUnderstanding: { type: Number, min: 0, max: 10, required: true },
  communication: { type: Number, min: 0, max: 10, required: true },
  completeness: { type: Number, min: 0, max: 10, required: true },
  strengths: { type: [String], default: [] },
  weaknesses: { type: [String], default: [] },
  recommendations: { type: [String], default: [] },
  questionFeedback: { type: [mongoose.Schema.Types.Mixed], default: [] },
}, { timestamps: true, versionKey: false });

interviewResultSchema.index({ user: 1, createdAt: -1 });
export const InterviewResult = mongoose.models.InterviewResult || mongoose.model("InterviewResult", interviewResultSchema);
