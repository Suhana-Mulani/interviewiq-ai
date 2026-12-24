# InterviewIQ

InterviewIQ is a full-stack interview-practice project. The browser app lives in `frontend/`; the Express API and private upload storage live in `server/`.

## Requirements

- Node.js 20.19 or newer
- A MongoDB database for account and interview persistence
- A Groq API key for AI-powered analysis, mentor chat, question generation and evaluation

## Configure and run

1. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI`, a random `JWT_SECRET` (at least 32 characters), and `GROQ_API_KEY`.
2. In `server/`, run `npm install`, then `npm run dev`.
3. In `frontend/`, run `npm install`, then `npm run dev`.
4. Open the Vite URL (normally `http://localhost:5173`). Its `/api` requests are proxied to `http://localhost:5000`.

The API starts in a degraded state without MongoDB credentials so `/api/health` remains available, but authenticated persistence routes return an explicit service-unavailable error. Groq endpoints likewise report missing configuration instead of returning demo AI content. No real API keys belong in frontend environment variables.

On startup, the API checks the Groq model-list endpoint and logs a sanitized connection result without printing credentials. `/api/health` reports API connectivity in `ai` and configured model availability separately in `aiModel`.

The text interview works without an avatar provider. Beyond Presence remains optional and is intentionally not called until its current official SDK/API requirements and credentials are available; no fake avatar session is presented as a real integration.

## Guest demo

The public `/demo` route offers temporary AI mentor chat, PDF resume analysis (2 MB maximum), supported-role skill-gap analysis, one three-question mock interview, an AI feedback report, and an unsaved roadmap preview. Guest API routes are unauthenticated by design but use separate IP rate limits, per-session quotas, UUID session IDs, and bounded in-memory storage with inactivity expiry. Guest resume uploads use memory storage only; chat, answers, reports, and roadmap previews are not written to MongoDB. Groq-backed features still require `GROQ_API_KEY`.

Guest sessions and rate-limit counters are process-local. A horizontally scaled production deployment should replace these stores with shared expiring storage and a distributed rate-limit store before adding multiple API instances.

## Build and tests

- `cd frontend; npm run build`
- `cd server; npm test`

See `frontend/README.md` for the step-by-step project walkthrough and interview explanation.

## Motion and accessibility

The client uses Framer Motion for short route, chat, interview-question, and score transitions. CSS handles lighter hover, focus, active-navigation, upload-progress, and loading-indicator effects. Animations honor `prefers-reduced-motion`; text interviews intentionally do not show microphone, waveform, or avatar activity because voice/avatar integrations are not enabled.
