import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, maxlength: 160 },
  description: { type: String, required: true, maxlength: 1200 },
  week: { type: Number, required: true, min: 1, max: 16 },
  topic: { type: String, required: true, maxlength: 80 },
  resources: { type: [String], default: [] },
  projectSuggestion: { type: String, default: "", maxlength: 500 },
  completed: { type: Boolean, default: false },
}, { timestamps: true });

const roadmapSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  role: { type: String, required: true, maxlength: 100 },
  tasks: { type: [taskSchema], default: [] },
}, { timestamps: true, versionKey: false });

roadmapSchema.index({ user: 1, updatedAt: -1 });
export const Roadmap = mongoose.models.Roadmap || mongoose.model("Roadmap", roadmapSchema);
