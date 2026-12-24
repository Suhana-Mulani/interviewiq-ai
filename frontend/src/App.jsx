import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import styled from "styled-components";
import { AuthProvider } from "./context/AuthContext.jsx";
import GlobalStyle from "./styles/GlobalStyle.jsx";

const AppShell = lazy(() => import("./components/AppShell.jsx"));
const ProtectedRoute = lazy(() => import("./components/ProtectedRoute.jsx"));
const LandingPage = lazy(() => import("./pages/LandingPage.jsx"));
const GuestDemoPage = lazy(() => import("./pages/GuestDemoPage.jsx"));
const AuthPage = lazy(() => import("./pages/AuthPage.jsx"));
const OnboardingPage = lazy(() => import("./pages/OnboardingPage.jsx"));
const DashboardPage = lazy(() => import("./pages/DashboardPage.jsx"));
const ResumePage = lazy(() => import("./pages/ResumePage.jsx"));
const SkillsPage = lazy(() => import("./pages/SkillsPage.jsx"));
const MentorPage = lazy(() => import("./pages/MentorPage.jsx"));
const InterviewSetup = lazy(() => import("./pages/InterviewPages.jsx").then((module) => ({ default: module.InterviewSetup })));
const InterviewRoom = lazy(() => import("./pages/InterviewPages.jsx").then((module) => ({ default: module.InterviewRoom })));
const InterviewResults = lazy(() => import("./pages/InterviewPages.jsx").then((module) => ({ default: module.InterviewResults })));
const RoadmapPage = lazy(() => import("./pages/RoadmapPage.jsx"));
const HistoryPage = lazy(() => import("./pages/HistoryPage.jsx"));
const SettingsPage = lazy(() => import("./pages/SettingsPage.jsx"));
const LoadingScreen = styled.main`min-height:100vh;display:grid;place-items:center;color:var(--secondary-text);background:var(--bg);`;

function PageNotFound() {
  return <main><h1>Page not found</h1><a href="/">Return to InterviewIQ</a></main>;
}

function LoadingPage() {
  return <LoadingScreen>Loading InterviewIQ…</LoadingScreen>;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <GlobalStyle />
        <Suspense fallback={<LoadingPage />}>
          <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/demo" element={<GuestDemoPage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/app" element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="onboarding" element={<OnboardingPage />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="resume" element={<ResumePage />} />
            <Route path="skills" element={<SkillsPage />} />
            <Route path="mentor" element={<MentorPage />} />
            <Route path="interviews/new" element={<InterviewSetup />} />
            <Route path="interviews/:id" element={<InterviewRoom />} />
            <Route path="interviews/:id/results" element={<InterviewResults />} />
            <Route path="roadmap" element={<RoadmapPage />} />
            <Route path="history" element={<HistoryPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
            <Route path="*" element={<PageNotFound />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}
