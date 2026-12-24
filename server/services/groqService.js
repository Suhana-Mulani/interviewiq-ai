import Groq from "groq-sdk";
import { AppError } from "../middleware/errors.js";

let client;

function getClient() {
  if (!process.env.GROQ_API_KEY) {
    throw new AppError(503, "AI features are unavailable until GROQ_API_KEY is configured.", "AI_UNAVAILABLE");
  }
  if (!client) client = new Groq({ apiKey: process.env.GROQ_API_KEY });
  return client;
}

export async function verifyGroqConnection() {
  const modelName = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";
  const models = await getClient().models.list();
  if (!Array.isArray(models.data)) {
    throw new AppError(502, "Groq returned an invalid model list.", "GROQ_INVALID_RESPONSE");
  }
  return models.data.some((model) => model.id === modelName);
}

function readJson(content, label) {
  try {
    const parsed = JSON.parse(content);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Expected an object");
    return parsed;
  } catch {
    throw new AppError(502, `The AI provider returned an invalid ${label} response. Please retry.`, "AI_INVALID_RESPONSE");
  }
}

function stringList(value, field, max = 12) {
  if (!Array.isArray(value) || value.length > max || value.some((entry) => typeof entry !== "string" || !entry.trim())) {
    throw new AppError(502, `The AI provider returned invalid ${field} data. Please retry.`, "AI_INVALID_RESPONSE");
  }
  return value.map((entry) => entry.trim().slice(0, 500));
}

function score(value, field) {
  if (!Number.isFinite(value) || value < 0 || value > 10) {
    throw new AppError(502, `The AI provider returned an invalid ${field} score. Please retry.`, "AI_INVALID_RESPONSE");
  }
  return Math.round(value * 10) / 10;
}

async function generateJson(system, prompt, maxTokens = 1800) {
  const response = await getClient().chat.completions.create({
    model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
    temperature: 0.2,
    max_tokens: maxTokens,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: system },
      { role: "user", content: prompt },
    ],
  });
  const content = response.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new AppError(502, "The AI provider returned an empty response. Please retry.", "AI_EMPTY_RESPONSE");
  }
  return readJson(content, "structured");
}

export async function analyzeResume(text, role) {
  const value = await generateJson(
    "Analyze only evidence present in the resume. Never infer proficiency. Return JSON with string fields summary and arrays skills, education, projects, experience, certifications. Use concise evidence-based entries.",
    JSON.stringify({ targetRole: role, resumeText: text.slice(0, 24000) }),
    1800,
  );
  if (typeof value.summary !== "string") {
    throw new AppError(502, "The AI provider returned an invalid resume summary. Please retry.", "AI_INVALID_RESPONSE");
  }
  return {
    summary: value.summary.trim().slice(0, 2000),
    skills: stringList(value.skills, "skills"),
    education: stringList(value.education, "education"),
    projects: stringList(value.projects, "projects"),
    experience: stringList(value.experience, "experience"),
    certifications: stringList(value.certifications, "certifications"),
  };
}

export async function generateQuestions({ profile, resumeText = "", type, difficulty, count }) {
  const value = await generateJson(
    "Create interview questions grounded in the supplied candidate profile and resume evidence. Return JSON {questions:[{prompt,topic}]}. Never claim the candidate has experience not present in the context.",
    JSON.stringify({
      candidate: { name: profile.name, role: profile.targetRole, experienceLevel: profile.experienceLevel, skills: profile.skills },
      resumeContext: resumeText.slice(0, 12000),
      interviewType: type,
      difficulty,
      requestedQuestionCount: count,
    }),
    Math.min(3000, 400 + count * 250),
  );
  if (!Array.isArray(value.questions) || value.questions.length !== count) {
    throw new AppError(502, "The AI provider did not return the requested number of questions. Please retry.", "AI_INVALID_RESPONSE");
  }
  return value.questions.map((question) => {
    if (typeof question?.prompt !== "string" || !question.prompt.trim()) {
      throw new AppError(502, "The AI provider returned an invalid interview question.", "AI_INVALID_RESPONSE");
    }
    return { prompt: question.prompt.trim().slice(0, 2000), topic: String(question.topic || "General").trim().slice(0, 80) };
  });
}

export async function evaluateAnswer({ question, answer, role, difficulty }) {
  const value = await generateJson(
    "Evaluate the candidate's answer fairly, based on the question and target role. Return JSON with numeric scores 0-10 for score, technicalAccuracy, conceptualUnderstanding, communication, completeness; string arrays strengths and improvements; a concise feedback string; and followUp as a relevant question string or null. Do not reward answer length by itself.",
    JSON.stringify({ question, answer, targetRole: role, difficulty }),
    1000,
  );
  if (typeof value.feedback !== "string" || !(value.followUp === null || typeof value.followUp === "string")) {
    throw new AppError(502, "The AI provider returned invalid answer feedback.", "AI_INVALID_RESPONSE");
  }
  return {
    score: score(value.score, "answer"),
    technicalAccuracy: score(value.technicalAccuracy, "technical accuracy"),
    conceptualUnderstanding: score(value.conceptualUnderstanding, "conceptual understanding"),
    communication: score(value.communication, "communication"),
    completeness: score(value.completeness, "completeness"),
    strengths: stringList(value.strengths, "strengths"),
    improvements: stringList(value.improvements, "improvements"),
    feedback: value.feedback.trim().slice(0, 2000),
    followUp: value.followUp?.trim().slice(0, 1000) || null,
  };
}

export async function evaluateInterview({ questions, role, type }) {
  const value = await generateJson(
    "Evaluate the full interview only from the provided questions, answers and per-answer evaluations. Return JSON with overallScore 0-100, technicalAccuracy, conceptualUnderstanding, communication, completeness each 0-10, arrays strengths, weaknesses, recommendations, and questionFeedback array with questionIndex, feedback, score 0-10. Do not invent evidence.",
    JSON.stringify({ targetRole: role, interviewType: type, questions }),
    1800,
  );
  if (!Number.isFinite(value.overallScore) || value.overallScore < 0 || value.overallScore > 100 || !Array.isArray(value.questionFeedback)) {
    throw new AppError(502, "The AI provider returned an invalid interview report.", "AI_INVALID_RESPONSE");
  }
  return {
    overallScore: Math.round(value.overallScore),
    technicalAccuracy: score(value.technicalAccuracy, "technical accuracy"),
    conceptualUnderstanding: score(value.conceptualUnderstanding, "conceptual understanding"),
    communication: score(value.communication, "communication"),
    completeness: score(value.completeness, "completeness"),
    strengths: stringList(value.strengths, "strengths"),
    weaknesses: stringList(value.weaknesses, "weaknesses"),
    recommendations: stringList(value.recommendations, "recommendations"),
    questionFeedback: value.questionFeedback.slice(0, questions.length).map((item) => ({
      questionIndex: Number.isInteger(item.questionIndex) && item.questionIndex >= 0 ? item.questionIndex : 0,
      feedback: String(item.feedback || "").slice(0, 2000),
      score: score(item.score, "question"),
    })),
  };
}

export async function answerMentor({ profile, resumeText, skills, history, message }) {
  const response = await getClient().chat.completions.create({
    model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
    temperature: 0.5,
    max_tokens: 900,
    messages: [
      {
        role: "system",
        content: `You are a supportive interview and career mentor. Give practical, personalized, concise advice. Do not make up credentials, interview scores, job facts, or resume evidence. Candidate profile: ${JSON.stringify(profile)}. Skills: ${JSON.stringify(skills)}. Resume evidence: ${resumeText.slice(0, 5000)}.`,
      },
      ...history.slice(-12).map(({ role, content }) => ({ role, content: content.slice(0, 4000) })),
      { role: "user", content: message },
    ],
  });
  const content = response.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new AppError(502, "The AI mentor returned an empty response. Please retry.", "AI_EMPTY_RESPONSE");
  }
  return content.trim().slice(0, 6000);
}

export async function answerGuestMentor({ history, message }) {
  const response = await getClient().chat.completions.create({
    model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
    temperature: 0.4,
    max_tokens: 500,
    messages: [
      {
        role: "system",
        content: "You are InterviewIQ's guest interview-preparation mentor. Give practical, kind, concise guidance for interview preparation and career skills. This is a temporary anonymous demo: do not ask for personal, contact, or confidential information; do not claim to save anything; do not invent candidate history, scores, job facts, or resume evidence. Keep replies under 160 words and explain when advice is general rather than based on a supplied profile.",
      },
      ...history.slice(-10).map(({ role, content }) => ({ role, content: content.slice(0, 1000) })),
      { role: "user", content: message },
    ],
  });
  const content = response.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new AppError(502, "The guest AI mentor returned an empty response. Please retry.", "AI_EMPTY_RESPONSE");
  }
  return content.trim().slice(0, 2000);
}

export async function generateRoadmap({ role, level, gaps }) {
  const value = await generateJson(
    "Create a practical 4-week interview-readiness roadmap from the supplied role and skill gaps. Return JSON {tasks:[{title,description,week,topic,resources,projectSuggestion}]}. Each resources value must be an array of up to 3 reputable resource names or URLs. Use only gaps supplied; do not make unsupported claims about the candidate.",
    JSON.stringify({ targetRole: role, experienceLevel: level, skillGaps: gaps }),
    2200,
  );
  if (!Array.isArray(value.tasks) || value.tasks.length < 4 || value.tasks.length > 16) {
    throw new AppError(502, "The AI provider returned an invalid learning roadmap.", "AI_INVALID_RESPONSE");
  }
  return value.tasks.map((task) => {
    if (typeof task?.title !== "string" || typeof task?.description !== "string" || !Number.isInteger(task.week) || task.week < 1 || task.week > 4) {
      throw new AppError(502, "The AI provider returned an invalid roadmap task.", "AI_INVALID_RESPONSE");
    }
    return {
      title: task.title.trim().slice(0, 160),
      description: task.description.trim().slice(0, 1200),
      week: task.week,
      topic: String(task.topic || "Practice").trim().slice(0, 80),
      resources: task.resources === undefined ? [] : stringList(task.resources, "roadmap resources", 3),
      projectSuggestion: String(task.projectSuggestion || "").trim().slice(0, 500),
      completed: false,
    };
  });
}

export async function recommendSkillGaps({ role, gaps }) {
  if (!gaps.length) return [];
  const value = await generateJson(
    "Recommend concrete, evidence-based actions to strengthen the supplied skills for the target role. Return JSON {recommendations:[string]}. Do not assign proficiency scores.",
    JSON.stringify({ targetRole: role, skillGaps: gaps }),
    900,
  );
  return stringList(value.recommendations, "recommendations", 8);
}
