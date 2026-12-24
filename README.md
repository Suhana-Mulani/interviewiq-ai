# InterviewIQ
### AI-Powered Interview Preparation & Career Intelligence Platform

**Prepare Smarter. Interview Better. Become Job-Ready.**

InterviewIQ is an AI-powered platform designed to help candidates prepare for technical and behavioral interviews through intelligent resume analysis, personalized skill gap identification, realistic interview simulations, and actionable performance feedback.

The platform brings interview preparation and career development together in one personalized experience.

---

## Live Demo

[Open InterviewIQ] https://interviewiq-ai-five.vercel.app/



## Key Features

- **Resume Analysis:** Extract and evaluate relevant skills, experience, and projects from uploaded resumes.
- **Skill Gap Analysis:** Identify areas for improvement based on the candidate's target job role.
- **AI Mock Interviews:** Simulate personalized technical and behavioral interview sessions.
- **Performance Evaluation:** Generate structured feedback highlighting strengths and improvement areas.
- **AI Career Mentor:** Provide personalized interview preparation and career guidance.
- **Learning Roadmaps:** Recommend structured learning paths based on identified skill gaps.
- **Guest Access:** Allow visitors to explore selected features without creating an account.
- **User Authentication:** Support secure registration, login, and personalized user experiences.

## Application Workflow

1. **Profile Setup** – Provide skills, experience, and target job role.
2. **Resume Analysis** – Upload a resume for AI-powered evaluation.
3. **Skill Assessment** – Identify strengths and areas requiring improvement.
4. **Interview Simulation** – Participate in role-specific technical and behavioral interviews.
5. **Performance Feedback** – Receive structured evaluation and recommendations.
6. **Continuous Improvement** – Follow a personalized learning roadmap.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| UI & Styling | Styled Components |
| Animations | Motion for React |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| AI Integration | Groq API |
| Optional Avatar Integration | Beyond Presence |

## System Architecture

```text
                  INTERVIEWIQ
                       |
                 React Frontend
                       |
                  REST API Layer
                       |
                Node.js + Express
                  /          \
          MongoDB Atlas     Groq API
               |                |
        Persistent Data    AI Processing
```

## Project Structure

```text
InterviewIQ/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── context/
│   │   └── App.jsx
│   └── package.json
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── server.js
│   └── package.json
│
└── README.md
```

## Installation & Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account
- Groq API key
- Git

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd InterviewIQ
```

### 2. Set up the frontend

```bash
cd frontend
npm install
npm run dev
```

### 3. Set up the backend

Open a separate terminal:

```bash
cd backend
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=your_supported_model
CLIENT_URL=http://localhost:5173
```

### 5. Run the backend

```bash
npm run dev
```

The frontend and backend will run independently and communicate through REST APIs.

**Security:** Keep environment variables private. Never commit API keys, database credentials, or secrets to version control.

## Application Screenshots

Add screenshots of the implemented application to showcase its interface and functionality.

- Landing Page
- Candidate Dashboard
- Resume Analysis
- Skill Gap Analysis
- AI Mock Interview
- Performance Feedback

## Future Enhancements

- Real-time AI interviewer with voice and avatar interaction.
- Advanced interview performance analytics.
- Adaptive interview difficulty based on candidate performance.
- Expanded coding and technical interview simulations.
- More detailed career development recommendations.

## Project Objective

InterviewIQ aims to make interview preparation more structured, accessible, and personalized by combining artificial intelligence with practical interview simulations and performance-based feedback.

## Author

**Suhana Bashir Mulani**  
Computer Engineering Student

- GitHub: [GitHub Profile] https://github.com/Suhana-Mulani
*InterviewIQ — Transforming interview preparation through AI.*
