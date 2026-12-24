import { ChatHistory } from "../models/ChatHistory.js";
import { Resume } from "../models/Resume.js";
import { AppError } from "../middleware/errors.js";
import { answerMentor } from "../services/groqService.js";

export async function getMentorHistory(request, response) {
  const history = await ChatHistory.findOne({ user: request.user._id }).sort({ updatedAt: -1 });
  return response.json({ data: { conversation: history || null } });
}

export async function chatWithMentor(request, response) {
  const message = request.body.message.trim();
  let history;
  if (request.body.conversationId) {
    history = await ChatHistory.findOne({ _id: request.body.conversationId, user: request.user._id });
    if (!history) throw new AppError(404, "That conversation could not be found.", "CONVERSATION_NOT_FOUND");
  } else {
    history = await ChatHistory.findOne({ user: request.user._id }).sort({ updatedAt: -1 });
    if (!history) history = new ChatHistory({ user: request.user._id });
  }

  const resume = await Resume.findOne({ user: request.user._id }).sort({ createdAt: -1 }).select("+text");
  const reply = await answerMentor({
    profile: {
      name: request.user.name,
      targetRole: request.user.targetRole,
      currentStatus: request.user.currentStatus,
      experienceLevel: request.user.experienceLevel,
    },
    resumeText: resume?.text || "",
    skills: request.user.skills,
    history: history.messages.slice(-12).map(({ role, content }) => ({ role, content })),
    message,
  });
  history.messages.push({ role: "user", content: message });
  history.messages.push({ role: "assistant", content: reply });
  if (history.messages.length > 100) history.messages = history.messages.slice(-100);
  await history.save();
  return response.json({ data: { conversation: history, reply } });
}
