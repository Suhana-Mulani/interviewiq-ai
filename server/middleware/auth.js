import jwt from "jsonwebtoken";
import { AppError } from "./errors.js";
import { User } from "../models/User.js";

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new AppError(503, "Authentication is not configured. Set a JWT_SECRET of at least 32 characters.", "AUTH_UNAVAILABLE");
  }
  return secret;
}

export function assertJwtConfigured() {
  getJwtSecret();
}

export function signAccessToken(userId) {
  return jwt.sign({ sub: userId }, getJwtSecret(), { algorithm: "HS256", expiresIn: "7d" });
}

export function setAuthCookie(response, userId) {
  const token = signAccessToken(userId);
  response.cookie("interviewiq_session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export function clearAuthCookie(response) {
  response.clearCookie("interviewiq_session", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api",
  });
}

export async function requireAuth(request, _response, next) {
  try {
    const header = request.get("authorization") || "";
    const [scheme, token] = header.split(" ");
    const cookieToken = request.cookies?.interviewiq_session;
    const accessToken = scheme === "Bearer" && token ? token : cookieToken;
    if (!accessToken) throw new AppError(401, "Please sign in to continue.", "UNAUTHENTICATED");

    let payload;
    try {
      payload = jwt.verify(accessToken, getJwtSecret(), { algorithms: ["HS256"] });
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(401, "Your session is invalid or has expired. Please sign in again.", "INVALID_TOKEN");
    }
    if (typeof payload === "string" || !payload.sub) {
      throw new AppError(401, "Your session is invalid. Please sign in again.", "INVALID_TOKEN");
    }

    const user = await User.findById(payload.sub).select("_id name email targetRole experienceLevel skills onboardingCompleted");
    if (!user) throw new AppError(401, "This account no longer exists.", "ACCOUNT_NOT_FOUND");
    request.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}
