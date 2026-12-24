import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { connectToDatabase, disconnectDatabase, isDatabaseConnected } from "./config/db.js";
import { errorHandler, AppError } from "./middleware/errors.js";
import { aiLimiter } from "./middleware/rateLimits.js";
import authRoutes from "./routes/authRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";
import skillsRoutes from "./routes/skillsRoutes.js";
import mentorRoutes from "./routes/mentorRoutes.js";
import roadmapRoutes from "./routes/roadmapRoutes.js";
import interviewRoutes from "./routes/interviewRoutes.js";
import guestRoutes from "./routes/guestRoutes.js";
import { verifyGroqConnection } from "./services/groqService.js";

export const app = express();
export default app;
let groqConnectionStatus = process.env.GROQ_API_KEY ? "not-checked" : "not-configured";
let groqModelStatus = process.env.GROQ_API_KEY ? "not-checked" : "not-configured";

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,
}));
app.use(cookieParser());
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (_request, response) => {
  response.json({
    data: {
      status: "ok",
      database: isDatabaseConnected() ? "connected" : process.env.MONGODB_URI ? "disconnected" : "not-configured",
      ai: groqConnectionStatus,
      aiModel: groqModelStatus,
    },
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/guest", guestRoutes);
app.use("/api/resume", aiLimiter, resumeRoutes);
app.use("/api/skills", aiLimiter, skillsRoutes);
app.use("/api/mentor", aiLimiter, mentorRoutes);
app.use("/api/roadmap", aiLimiter, roadmapRoutes);
app.use("/api/interviews", aiLimiter, interviewRoutes);

app.use((_request, _response, next) => next(new AppError(404, "API route not found.", "ROUTE_NOT_FOUND")));
app.use(errorHandler);

async function startServer() {
  if (process.env.MONGODB_URI) {
    await connectToDatabase();
    console.info("MongoDB connected successfully.");
  } else {
    console.warn("MONGODB_URI is not configured. Database routes will return 503 until configured.");
  }
  if (!process.env.GROQ_API_KEY) {
    console.warn("GROQ_API_KEY is not configured. AI routes will return 503 until configured.");
  }
  const port = Number(process.env.PORT) || 5000;
  const server = app.listen(port, () => {
    console.info(`InterviewIQ API listening on http://localhost:${port}`);
    if (process.env.GROQ_API_KEY) {
      groqConnectionStatus = "checking";
      groqModelStatus = "checking";
      verifyGroqConnection().then((modelAvailable) => {
        groqConnectionStatus = "connected";
        groqModelStatus = modelAvailable ? "available" : "unavailable";
        console.info("Groq connected successfully.");
        if (!modelAvailable) {
          console.warn("The configured GROQ_MODEL is not available to this API key.");
        }
      }).catch((error) => {
        groqConnectionStatus = "error";
        groqModelStatus = "unknown";
        const reason = Number.isInteger(error?.status) ? `HTTP ${error.status}` : error?.name || "ConnectionError";
        console.error(`Groq connection check failed (${reason}). Verify GROQ_API_KEY, GROQ_MODEL, and network access.`);
      });
    } else {
      groqConnectionStatus = "not-configured";
      groqModelStatus = "not-configured";
    }
  });

  let closing = false;
  async function closeServer() {
    if (closing) return;
    closing = true;
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
    await disconnectDatabase();
  }

  process.once("SIGINT", () => closeServer().then(() => process.exit(0)).catch((error) => {
    console.error("API shutdown failed:", error?.name || "Error");
    process.exit(1);
  }));
  process.once("SIGTERM", () => closeServer().then(() => process.exit(0)).catch((error) => {
    console.error("API shutdown failed:", error?.name || "Error");
    process.exit(1);
  }));
}

if (process.argv[1] && import.meta.url === new URL(`file:///${process.argv[1].replace(/\\/g, "/")}`).href) {
  startServer().catch((error) => {
    console.error("API startup failed:", error?.name || "Error");
    process.exitCode = 1;
  });
}
