import mongoose from "mongoose";

const skillSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  level: { type: Number, min: 1, max: 5 },
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  currentStatus: { type: String, trim: true, maxlength: 120, default: "" },
  targetRole: { type: String, trim: true, maxlength: 100, default: "" },
  experienceLevel: { type: String, enum: ["student", "fresher", "junior", "mid", ""], default: "" },
  skills: { type: [skillSchema], default: [] },
  onboardingCompleted: { type: Boolean, default: false },
}, { timestamps: true, versionKey: false });

export const User = mongoose.models.User || mongoose.model("User", userSchema);
