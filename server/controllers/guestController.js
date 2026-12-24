import { AppError } from "../middleware/errors.js";
import { analyzeResume, answerGuestMentor, evaluateAnswer, evaluateInterview, generateQuestions, generateRoadmap, recommendSkillGaps } from "../services/groqService.js";
import { extractPdfText } from "../services/resumeParser.js";
import { compareSkills } from "../utils/skillFramework.js";
import { consumeGuestQuota, createGuestSession, getGuestSession, guestSessionLimits } from "../services/guestSessionStore.js";

const sampleProfile = {
  summary: "Clearly labeled sample candidate profile for exploring the guest demo; it is not a real person's resume.",
  skills: ["JavaScript", "React", "HTML & CSS"],
  education: ["Computer science coursework (sample)"],
  projects: ["Responsive portfolio interface (sample)"],
  experience: [],
  certifications: [],
};

function readGuestSession(request) {
  return getGuestSession(request.body.guestSessionId);
}

export async function startGuestSession(_request, response) {
  return response.status(201).json({
    data: {
      guestSessionId: createGuestSession(),
      expiresInMinutes: 30,
      message: "This guest session is temporary and is not saved to an account.",
    },
  });
}

export async function useSampleCandidate(request, response) {
  const session = readGuestSession(request);
  session.targetRole = "Frontend Developer";
  session.resumeAnalysis = structuredClone(sampleProfile);
  session.candidateSkills = [
    { name: "JavaScript", level: 3 },
    { name: "React", level: 2 },
  ];
  session.skillAnalysis = null;
  session.roadmap = null;
  return response.json({ data: { analysis: session.resumeAnalysis, sample: true, saved: false } });
}

export async function analyzeGuestResume(request, response) {
  const session = readGuestSession(request);
  const file = request.file;
  if (!file) throw new AppError(400, "Choose a PDF resume to analyze.", "RESUME_REQUIRED");
  if (file.mimetype !== "application/pdf" || !file.buffer.subarray(0, 5).equals(Buffer.from("%PDF-"))) {
    throw new AppError(400, "Only valid PDF resumes are accepted.", "INVALID_RESUME_TYPE");
  }

  consumeGuestQuota(session, "resumes", guestSessionLimits.resumeAnalyses);
  const text = await extractPdfText(file.buffer);
  const role = request.body.role?.trim() || session.targetRole || "Frontend Developer";
  const analysis = await analyzeResume(text, role);
  session.targetRole = role;
  session.resumeAnalysis = analysis;
  session.candidateSkills = [];
  session.skillAnalysis = null;
  session.roadmap = null;
  return response.json({ data: { analysis, sample: false, saved: false } });
}

export async function analyzeGuestSkills(request, response) {
  const session = readGuestSession(request);
  const role = request.body.role.trim();
  const skills = compareSkills(role, session.candidateSkills, session.resumeAnalysis?.skills || []);
  const gaps = skills.filter((skill) => skill.status === "missing" || skill.status === "developing");
  const recommendations = await recommendSkillGaps({
    role,
    gaps: gaps.map(({ name, category, priority, status }) => ({ name, category, priority, status })),
  });
  session.targetRole = role;
  session.skillAnalysis = { role, skills, gaps, recommendations };
  session.roadmap = null;
  return response.json({ data: { analysis: session.skillAnalysis, saved: false } });
}

export async function chatWithGuestMentor(request, response) {
  const session = readGuestSession(request);
  consumeGuestQuota(session, "chats", guestSessionLimits.chatMessages);
  const message = request.body.message.trim();
  const reply = await answerGuestMentor({
    history: session.chatHistory,
    message,
  });
  session.chatHistory.push({ role: "user", content: message });
  session.chatHistory.push({ role: "assistant", content: reply });
  session.chatHistory = session.chatHistory.slice(-12);
  return response.json({
    data: {
      reply,
      remainingMessages: guestSessionLimits.chatMessages - session.usage.chats,
      temporary: true,
    },
  });
}

export async function startGuestInterview(request, response) {
  const session = readGuestSession(request);
  if (session.interview) throw new AppError(409, "This guest session already has an interview. Start a new demo for another one.", "GUEST_INTERVIEW_EXISTS");
  consumeGuestQuota(session, "interviews", guestSessionLimits.interviews);

  const role = request.body.role.trim();
  const type = request.body.type;
  const difficulty = request.body.difficulty;
  try {
    const questions = await generateQuestions({
      profile: {
        name: "Guest candidate",
        targetRole: role,
        experienceLevel: "student",
        skills: session.resumeAnalysis?.skills || [],
      },
      type,
      difficulty,
      count: 3,
    });
    session.interview = {
      role,
      type,
      difficulty,
      currentIndex: 0,
      questions: questions.map((question) => ({ ...question, answer: "", evaluation: null })),
      result: null,
    };
  } catch (error) {
    session.usage.interviews -= 1;
    throw error;
  }

  return response.status(201).json({
    data: {
      interview: {
        role,
        type,
        difficulty,
        totalQuestions: 3,
        questionIndex: 0,
      },
      question: session.interview.questions[0],
      saved: false,
    },
  });
}

export async function submitGuestAnswer(request, response) {
  const session = readGuestSession(request);
  const interview = session.interview;
  if (!interview) throw new AppError(404, "Start a guest interview before submitting an answer.", "GUEST_INTERVIEW_NOT_FOUND");
  if (interview.result) throw new AppError(409, "This guest interview is complete.", "GUEST_INTERVIEW_COMPLETED");
  if (request.body.questionIndex !== interview.currentIndex) {
    throw new AppError(409, "Answer the current question before moving on.", "QUESTION_OUT_OF_ORDER");
  }

  const question = interview.questions[interview.currentIndex];
  const questionIndex = interview.currentIndex;
  const answer = request.body.answer.trim();
  const evaluation = await evaluateAnswer({
    question: question.prompt,
    answer,
    role: interview.role,
    difficulty: interview.difficulty,
  });
  question.answer = answer;
  question.evaluation = evaluation;

  if (questionIndex < interview.questions.length - 1) {
    interview.currentIndex += 1;
    return response.json({
      data: {
        evaluation,
        nextQuestion: interview.questions[interview.currentIndex],
        questionIndex: interview.currentIndex,
        totalQuestions: interview.questions.length,
        saved: false,
      },
    });
  }

  interview.result = await evaluateInterview({
    questions: interview.questions,
    role: interview.role,
    type: interview.type,
  });
  interview.currentIndex += 1;
  return response.json({
    data: {
      evaluation,
      nextQuestion: null,
      questionIndex: interview.currentIndex,
      totalQuestions: interview.questions.length,
      report: interview.result,
      saved: false,
    },
  });
}

export async function generateGuestRoadmap(request, response) {
  const session = readGuestSession(request);
  const role = request.body.role.trim();
  if (!session.skillAnalysis || session.skillAnalysis.role !== role) {
    throw new AppError(409, "Analyze skill gaps for this role before generating a roadmap preview.", "SKILL_ANALYSIS_REQUIRED");
  }
  const gaps = session.skillAnalysis.gaps.map(({ name, category, priority, status }) => ({ name, category, priority, status }));
  const interviewWeaknesses = session.interview?.result?.weaknesses || [];
  const roadmapGaps = gaps.length
    ? gaps
    : interviewWeaknesses.map((name) => ({ name, category: "Interview feedback", priority: "medium", status: "needs-practice" }));
  if (!roadmapGaps.length) {
    throw new AppError(409, "Complete a skill analysis or interview before generating a roadmap preview.", "ROADMAP_CONTEXT_REQUIRED");
  }
  consumeGuestQuota(session, "roadmaps", guestSessionLimits.roadmapGenerations);
  const tasks = await generateRoadmap({
    role,
    level: "student",
    gaps: roadmapGaps,
  });
  session.roadmap = tasks;
  return response.json({ data: { tasks, saved: false } });
}
