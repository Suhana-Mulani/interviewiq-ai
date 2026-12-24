import path from "node:path";
import { Resume } from "../models/Resume.js";
import { AppError } from "../middleware/errors.js";
import { analyzeResume } from "../services/groqService.js";
import { extractPdfText } from "../services/resumeParser.js";

function resumeDto(resume) {
  return {
    id: resume._id,
    fileName: resume.fileName,
    size: resume.size,
    createdAt: resume.createdAt,
    analysis: resume.analysis,
  };
}

export async function uploadResume(request, response) {
  if (!request.file) throw new AppError(400, "Choose a PDF resume to upload.", "RESUME_REQUIRED");
  if (request.file.mimetype !== "application/pdf" || !request.file.buffer.subarray(0, 5).equals(Buffer.from("%PDF-"))) {
    throw new AppError(400, "Only valid PDF resumes are accepted.", "INVALID_RESUME_TYPE");
  }
  const text = await extractPdfText(request.file.buffer);
  const resume = await Resume.create({
    user: request.user._id,
    fileName: path.basename(request.file.originalname).slice(0, 180),
    mimeType: "application/pdf",
    size: request.file.size,
    text,
  });
  await Resume.deleteMany({ user: request.user._id, _id: { $ne: resume._id } });
  return response.status(201).json({ data: { resume: resumeDto(resume), message: "Resume uploaded and text extracted privately." } });
}

export async function getResume(request, response) {
  const resume = await Resume.findOne({ user: request.user._id }).sort({ createdAt: -1 });
  return response.json({ data: { resume: resume ? resumeDto(resume) : null } });
}

export async function analyzeLatestResume(request, response) {
  const resume = await Resume.findOne({ user: request.user._id }).sort({ createdAt: -1 }).select("+text");
  if (!resume) throw new AppError(404, "Upload a resume before requesting analysis.", "RESUME_NOT_FOUND");
  const analysis = await analyzeResume(resume.text, request.user.targetRole);
  resume.analysis = { ...analysis, analyzedAt: new Date() };
  await resume.save();
  return response.json({ data: { resume: resumeDto(resume) } });
}

export async function deleteLatestResume(request, response) {
  const deleted = await Resume.findOneAndDelete({ user: request.user._id }).sort({ createdAt: -1 });
  if (!deleted) throw new AppError(404, "There is no resume to delete.", "RESUME_NOT_FOUND");
  return response.json({ data: { deleted: true } });
}

export async function updateResumeAnalysis(request, response) {
  const resume = await Resume.findOne({ _id: request.params.id, user: request.user._id });
  if (!resume) throw new AppError(404, "That resume could not be found.", "RESUME_NOT_FOUND");
  resume.analysis = { ...resume.analysis, ...request.body.analysis };
  await resume.save();
  return response.json({ data: { resume: resumeDto(resume) } });
}
