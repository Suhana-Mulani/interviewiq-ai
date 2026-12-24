import { rateLimit } from "express-rate-limit";

function createLimiter(windowMs, limit, message, code) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler(_request, response) {
      return response.status(429).json({ error: message, code });
    },
  });
}

export const authLimiter = createLimiter(15 * 60 * 1000, 10, "Too many sign-in attempts. Try again later.", "AUTH_RATE_LIMIT");
export const aiLimiter = createLimiter(60 * 1000, 20, "AI request limit reached. Try again shortly.", "AI_RATE_LIMIT");
export const guestActionLimiter = createLimiter(60 * 60 * 1000, 60, "Guest demo request limit reached. Try again later.", "GUEST_RATE_LIMIT");
export const guestSessionLimiter = createLimiter(60 * 60 * 1000, 10, "Too many guest sessions were started. Try again later.", "GUEST_SESSION_RATE_LIMIT");
export const guestChatLimiter = createLimiter(60 * 1000, 6, "Guest AI request limit reached. Try again shortly.", "GUEST_AI_RATE_LIMIT");
export const guestInterviewLimiter = createLimiter(15 * 60 * 1000, 3, "Guest interview start limit reached. Try again later.", "GUEST_INTERVIEW_RATE_LIMIT");
export const guestResumeLimiter = createLimiter(60 * 60 * 1000, 3, "Guest resume and roadmap limit reached. Try again later.", "GUEST_UPLOAD_RATE_LIMIT");
