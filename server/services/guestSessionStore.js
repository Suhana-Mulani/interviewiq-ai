import { randomUUID } from "node:crypto";
import { AppError } from "../middleware/errors.js";

const SESSION_TTL_MS = 30 * 60 * 1000;
const MAX_SESSION_LIFETIME_MS = 2 * 60 * 60 * 1000;
const MAX_SESSIONS = 500;
const sessions = new Map();

function removeExpiredSessions(now = Date.now()) {
  for (const [id, session] of sessions) {
    if (session.expiresAt <= now) sessions.delete(id);
  }
}

const cleanupTimer = setInterval(() => removeExpiredSessions(), 60 * 1000);
cleanupTimer.unref();

export function createGuestSession() {
  const now = Date.now();
  removeExpiredSessions(now);
  while (sessions.size >= MAX_SESSIONS) {
    const oldestId = sessions.keys().next().value;
    if (!oldestId) break;
    sessions.delete(oldestId);
  }

  const id = randomUUID();
  sessions.set(id, {
    createdAt: now,
    expiresAt: now + SESSION_TTL_MS,
    maxExpiresAt: now + MAX_SESSION_LIFETIME_MS,
    usage: { chats: 0, resumes: 0, interviews: 0, roadmaps: 0 },
    chatHistory: [],
    resumeAnalysis: null,
    candidateSkills: [],
    skillAnalysis: null,
    interview: null,
    roadmap: null,
  });
  return id;
}

export function getGuestSession(id) {
  const session = typeof id === "string" ? sessions.get(id) : null;
  const now = Date.now();
  if (!session || session.expiresAt <= now) {
    if (session) sessions.delete(id);
    throw new AppError(410, "This guest session has expired. Start a new demo.", "GUEST_SESSION_EXPIRED");
  }
  session.expiresAt = Math.min(now + SESSION_TTL_MS, session.maxExpiresAt);
  return session;
}

export function consumeGuestQuota(session, action, limit) {
  if (session.usage[action] >= limit) {
    throw new AppError(429, "This guest demo has reached its temporary limit. Create an account to continue.", "GUEST_LIMIT_REACHED");
  }
  session.usage[action] += 1;
}

export const guestSessionLimits = Object.freeze({
  chatMessages: 10,
  resumeAnalyses: 2,
  interviews: 1,
  roadmapGenerations: 2,
});
