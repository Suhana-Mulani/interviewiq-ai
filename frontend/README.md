# InterviewIQ frontend

This folder contains the responsive React/Vite client. The app uses React Router for the landing, account, onboarding, dashboard, resume, skill analysis, mentor, interview, roadmap, history, and settings pages. Styling is implemented with styled-components.

The interface defaults to a dark-first palette with shared styled-components tokens for backgrounds, surfaces, borders, text, purple actions, and teal progress states.

Framer Motion provides short route, chat, interview-question, and result transitions. CSS handles lighter interaction feedback; both honor the user's reduced-motion preference.

The public landing page at `/` introduces the product workflow and its six core capabilities, with an illustrative dashboard and a local-only interview preview. The preview does not invent candidate scores or claim that optional avatar services are integrated; its main calls to action link to `/register`.

The public `/demo` route starts a temporary guest session for AI mentor chat, resume and skill analysis, a three-question interview, feedback, and an unsaved roadmap preview. Guest requests use a separate API client and do not require JWT authentication; guest activity is never saved to an account.

## Run

From this folder:

1. `npm install`
2. Start the API from `..\server` with `npm install` and `npm run dev`.
3. Run `npm run dev` here and open the local URL Vite prints.
4. Run `npm run build` to create the production client bundle.

Vite proxies `/api` requests to `http://localhost:5000`; see the project-root README for MongoDB and Groq setup.

## Step-by-step explanation

1. `src/main.jsx` mounts the application; `src/App.jsx` defines client routes and lazy-loads each page.
2. `src/context/AuthContext.jsx` restores the JWT session and provides login, registration, logout, and profile refresh.
3. The server stores the JWT in an HttpOnly, SameSite cookie; `src/services/api.js` sends same-origin API requests with credentials.
4. `src/components/AppShell.jsx` holds authenticated navigation; `src/components/ProtectedRoute.jsx` prevents unauthenticated access.
5. `src/pages/OnboardingPage.jsx` collects the candidate's current situation, target role, skills, and experience level.
6. `src/pages/ResumePage.jsx` uploads PDFs to the API, displays extracted resume evidence, and saves candidate corrections.
7. `src/pages/SkillsPage.jsx` combines role requirements with resume evidence and explicit candidate self-assessment; resume text alone never creates a proficiency score.
8. `src/pages/MentorPage.jsx` sends role-aware questions to the backend and renders persisted conversation history.
9. `src/pages/InterviewPages.jsx` sets up text interviews, collects and evaluates answers, and displays the saved report.
10. `src/pages/RoadmapPage.jsx` tracks AI-generated tasks; `src/pages/HistoryPage.jsx` opens completed reports or continues in-progress interviews.

API keys, MongoDB credentials, and JWT signing secrets must stay in `server/.env`. Without MongoDB or Groq configured, protected data and AI actions show explicit API errors rather than sample results. The interview mode is text-only; no Beyond Presence avatar or voice provider is faked.
