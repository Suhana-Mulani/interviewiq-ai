import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  fileName: { type: String, required: true, maxlength: 180 },
  mimeType: { type: String, required: true, enum: ["application/pdf"] },
  size: { type: Number, required: true, max: 5 * 1024 * 1024 },
  text: { type: String, required: true, select: false },
  analysis: {
    skills: { type: [String], default: [] },
    education: { type: [String], default: [] },
    projects: { type: [String], default: [] },
    experience: { type: [String], default: [] },
    certifications: { type: [String], default: [] },
    summary: { type: String, default: "" },
    analyzedAt: { type: Date },
  },
}, { timestamps: true, versionKey: false });

resumeSchema.index({ user: 1, createdAt: -1 });
export const Resume = mongoose.models.Resume || mongoose.model("Resume", resumeSchema);
