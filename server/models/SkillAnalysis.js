import mongoose from "mongoose";

const skillSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  priority: { type: String, enum: ["high", "medium", "low"], required: true },
  status: { type: String, enum: ["missing", "developing", "self-assessed", "resume-evidence"], required: true },
  selfAssessment: { type: Number, min: 1, max: 5, default: null },
  resumeEvidence: { type: Boolean, default: false },
}, { _id: false });

const skillAnalysisSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  role: { type: String, required: true },
  skills: { type: [skillSchema], default: [] },
  recommendations: { type: [String], default: [] },
}, { timestamps: true, versionKey: false });

skillAnalysisSchema.index({ user: 1, createdAt: -1 });
export const SkillAnalysis = mongoose.models.SkillAnalysis || mongoose.model("SkillAnalysis", skillAnalysisSchema);
