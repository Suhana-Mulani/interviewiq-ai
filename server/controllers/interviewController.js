import { Interview } from "../models/Interview.js";
import { InterviewResult } from "../models/InterviewResult.js";
import { Resume } from "../models/Resume.js";
import { AppError } from "../middleware/errors.js";
import { evaluateAnswer, evaluateInterview, generateQuestions } from "../services/groqService.js";

async function findOwnedInterview(interviewId, userId) {
  const interview = await Interview.findOne({ _id: interviewId, user: userId });
  if (!interview) throw new AppError(404, "That interview could not be found.", "INTERVIEW_NOT_FOUND");
  return interview;
}

function nextUnansweredIndex(interview) {
  return interview.questions.findIndex((question) => !question.answer);
}

export async function startInterview(request, response) {
  const role = request.body.role?.trim() || request.user.targetRole;
  if (!role) throw new AppError(400, "Set a target role before starting an interview.", "TARGET_ROLE_REQUIRED");
  const resume = await Resume.findOne({ user: request.user._id }).sort({ createdAt: -1 }).select("+text");
  if (request.body.type === "resume-based" && !resume) {
    throw new AppError(409, "Upload a resume before starting a resume-based interview.", "RESUME_REQUIRED");
  }
  const questionCount = request.body.questionCount || 5;
  const questions = await generateQuestions({
    profile: request.user,
    resumeText: resume?.text || "",
    type: request.body.type,
    difficulty: request.body.difficulty,
    count: questionCount,
  });
  const interview = await Interview.create({
    user: request.user._id,
    role,
    type: request.body.type,
    difficulty: request.body.difficulty,
    mode: "text",
    durationMinutes: request.body.durationMinutes || 20,
    questions,
  });
  return response.status(201).json({ data: { interview, question: interview.questions[0] } });
}

export async function getCurrentQuestion(request, response) {
  const interview = await findOwnedInterview(request.body.interviewId, request.user._id);
  if (interview.status !== "in-progress") throw new AppError(409, "This interview has already ended.", "INTERVIEW_COMPLETED");
  const index = nextUnansweredIndex(interview);
  if (index < 0) throw new AppError(409, "All questions are answered. End the interview to see your report.", "NO_PENDING_QUESTION");
  const elapsedSeconds = Math.floor((Date.now() - interview.startedAt.getTime()) / 1000);
  const remainingSeconds = Math.max(0, interview.durationMinutes * 60 - elapsedSeconds);
  return response.json({
    data: {
      interview: {
        id: interview._id,
        role: interview.role,
        type: interview.type,
        difficulty: interview.difficulty,
        durationMinutes: interview.durationMinutes,
      },
      question: interview.questions[index],
      questionIndex: index,
      totalQuestions: interview.questions.length,
      remainingSeconds,
    },
  });
}

export async function submitAnswer(request, response) {
  const interview = await findOwnedInterview(request.body.interviewId, request.user._id);
  if (interview.status !== "in-progress") throw new AppError(409, "This interview has already ended.", "INTERVIEW_COMPLETED");
  const index = nextUnansweredIndex(interview);
  if (index < 0 || index !== request.body.questionIndex) {
    throw new AppError(409, "Answer the current interview question before moving on.", "QUESTION_OUT_OF_ORDER");
  }

  const question = interview.questions[index];
  const evaluation = await evaluateAnswer({
    question: question.prompt,
    answer: request.body.answer.trim(),
    role: interview.role,
    difficulty: interview.difficulty,
  });
  question.answer = request.body.answer.trim();
  question.evaluation = {
    score: evaluation.score,
    technicalAccuracy: evaluation.technicalAccuracy,
    conceptualUnderstanding: evaluation.conceptualUnderstanding,
    communication: evaluation.communication,
    completeness: evaluation.completeness,
    strengths: evaluation.strengths,
    improvements: evaluation.improvements,
    feedback: evaluation.feedback,
  };

  const baseQuestionsRemain = interview.questions.some((item, itemIndex) => itemIndex > index && !item.isFollowUp);
  const followUps = interview.questions.filter((item) => item.isFollowUp).length;
  if (evaluation.followUp && baseQuestionsRemain && followUps < 2) {
    interview.questions.push({ prompt: evaluation.followUp, topic: question.topic, isFollowUp: true });
  }
  await interview.save();

  const nextIndex = nextUnansweredIndex(interview);
  return response.json({
    data: {
      evaluation,
      nextQuestion: nextIndex < 0 ? null : interview.questions[nextIndex],
      nextQuestionIndex: nextIndex,
      totalQuestions: interview.questions.length,
    },
  });
}

async function saveEvaluation(interview) {
  const answered = interview.questions.filter((question) => question.answer && question.evaluation);
  if (!answered.length) throw new AppError(409, "Answer at least one question before generating a report.", "ANSWERS_REQUIRED");
  const evaluation = await evaluateInterview({ questions: answered, role: interview.role, type: interview.type });
  const result = await InterviewResult.findOneAndUpdate(
    { interview: interview._id, user: interview.user },
    { ...evaluation, interview: interview._id, user: interview.user },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  );
  return result;
}

export async function evaluateCurrentInterview(request, response) {
  const interview = await findOwnedInterview(request.body.interviewId, request.user._id);
  const result = await saveEvaluation(interview);
  return response.json({ data: { result } });
}

export async function endInterview(request, response) {
  const interview = await findOwnedInterview(request.body.interviewId, request.user._id);
  if (interview.status === "completed") {
    const result = await InterviewResult.findOne({ interview: interview._id, user: request.user._id });
    if (!result) throw new AppError(500, "The completed interview report is missing.", "RESULT_NOT_FOUND");
    return response.json({ data: { interview, result } });
  }
  const result = await saveEvaluation(interview);
  interview.status = "completed";
  interview.endedAt = new Date();
  await interview.save();
  return response.json({ data: { interview, result } });
}

export async function getInterviewHistory(request, response) {
  const interviews = await Interview.find({ user: request.user._id })
    .select("role type difficulty mode status startedAt endedAt questions.answer")
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  const results = await InterviewResult.find({ user: request.user._id })
    .select("interview overallScore")
    .lean();
  const scoreByInterview = new Map(results.map((result) => [String(result.interview), result.overallScore]));
  return response.json({
    data: {
      interviews: interviews.map((interview) => ({
        id: interview._id,
        role: interview.role,
        type: interview.type,
        difficulty: interview.difficulty,
        mode: interview.mode,
        status: interview.status,
        startedAt: interview.startedAt,
        endedAt: interview.endedAt,
        answeredCount: interview.questions.filter((question) => question.answer).length,
        totalQuestions: interview.questions.length,
        score: scoreByInterview.get(String(interview._id)) ?? null,
      })),
    },
  });
}

export async function getInterviewResult(request, response) {
  const interview = await findOwnedInterview(request.params.id, request.user._id);
  const result = await InterviewResult.findOne({ interview: interview._id, user: request.user._id });
  if (!result) throw new AppError(404, "This interview does not have a completed report yet.", "RESULT_NOT_FOUND");
  return response.json({ data: { interview, result } });
}
