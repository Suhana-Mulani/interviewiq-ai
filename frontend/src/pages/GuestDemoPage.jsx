import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";
import { FiArrowRight, FiBookOpen, FiCheckCircle, FiFileText, FiMessageCircle, FiPlay, FiSend, FiTarget } from "react-icons/fi";
import { Button, Card, ErrorBanner, Eyebrow, Field, Input, Select, TextArea } from "../components/ui.jsx";
import TypingIndicator from "../components/TypingIndicator.jsx";
import { getErrorMessage, guestApi } from "../services/api.js";

const Root = styled.div`min-height:100vh;background:var(--bg);color:var(--text);`;
const Header = styled.header`
  position:sticky;top:0;z-index:10;border-bottom:1px solid var(--border);background:var(--bg);
`;
const HeaderInner = styled.div`
  width:min(1240px,calc(100% - 48px));min-height:66px;margin:auto;display:flex;align-items:center;justify-content:space-between;gap:18px;
  @media(max-width:600px){width:calc(100% - 32px);align-items:flex-start;padding:13px 0;flex-direction:column}
`;
const Brand = styled(Link)`color:var(--text);font-size:16px;font-weight:750;letter-spacing:-.4px;text-decoration:none;span{color:var(--primary)}`;
const HeaderActions = styled.div`display:flex;align-items:center;gap:9px;flex-wrap:wrap;`;
const HeaderLink = styled(Link)`padding:8px 10px;color:var(--secondary-text);font-size:11px;text-decoration:none;&:hover{color:var(--text)}`;
const DemoMain = styled.main`width:min(1240px,calc(100% - 48px));margin:0 auto;padding:36px 0 70px;@media(max-width:600px){width:calc(100% - 32px);padding-top:25px}`;
const Intro = styled.div`
  display:flex;align-items:flex-end;justify-content:space-between;gap:24px;margin:0 0 19px;
  h1{margin:8px 0 8px;font-size:clamp(28px,4vw,40px);line-height:1.12;letter-spacing:-1.5px}
  p{max-width:680px;margin:0;color:var(--secondary-text);font-size:12px;line-height:1.65}
  @media(max-width:800px){align-items:flex-start;flex-direction:column}
`;
const SessionStatus = styled.div`
  display:flex;align-items:flex-start;gap:10px;margin-bottom:22px;padding:12px 14px;border:1px solid #28534B;border-radius:9px;color:var(--secondary-text);background:#10211F;font-size:10px;line-height:1.6;
  svg{flex:none;margin-top:1px;color:var(--teal)}
  strong{color:var(--text)}
`;
const QuickNav = styled.nav`display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px;`;
const QuickLink = styled.a`
  padding:7px 10px;border:1px solid var(--border);border-radius:7px;color:var(--secondary-text);background:var(--surface);font-size:9px;text-decoration:none;
  &:hover{border-color:var(--primary);color:var(--text)}
`;
const Columns = styled.div`display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,.92fr);gap:16px;align-items:start;@media(max-width:900px){grid-template-columns:1fr}`;
const Column = styled.div`display:grid;gap:16px;min-width:0;`;
const Panel = styled(Card)`padding:clamp(16px,2.4vw,22px);scroll-margin-top:85px;`;
const PanelHeading = styled.div`
  display:flex;align-items:flex-start;justify-content:space-between;gap:14px;margin-bottom:16px;
  h2{margin:5px 0 0;font-size:17px;letter-spacing:-.4px}
  p{margin:6px 0 0;color:var(--secondary-text);font-size:10px;line-height:1.6}
`;
const PanelIcon = styled.span`
  width:34px;height:34px;flex:none;display:grid;place-items:center;border:1px solid #8B7CFF35;border-radius:9px;color:var(--primary);background:#8B7CFF14;
`;
const ChatPanel = styled.div`
  min-height:184px;max-height:300px;overflow:auto;display:grid;align-content:start;gap:9px;padding:11px;border:1px solid var(--border);border-radius:9px;background:var(--bg);
`;
const ChatBubble = styled.div`
  max-width:88%;justify-self:${({ $user }) => ($user ? "end" : "start")};padding:9px 11px;border:1px solid var(--border);border-radius:9px;color:${({ $user }) => ($user ? "var(--text)" : "var(--secondary-text)")};background:${({ $user }) => ($user ? "#51478F" : "var(--surface)")};font-size:10px;line-height:1.6;white-space:pre-wrap;
`;
const FormRow = styled.form`display:flex;align-items:flex-end;gap:8px;margin-top:10px;`;
const ChatInput = styled(TextArea)`min-width:0;flex:1;min-height:42px;height:42px;resize:vertical;font-size:11px;`;
const FormNote = styled.p`margin:8px 0 0;color:var(--secondary-text);font-size:9px;line-height:1.5;`;
const ResumeActions = styled.div`display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 0;`;
const UploadAction = styled.label`
  min-height:40px;position:relative;display:inline-flex;align-items:center;justify-content:center;padding:0 12px;border:1px solid var(--border);border-radius:8px;color:var(--text);background:var(--elevated);font-size:10px;font-weight:650;cursor:pointer;
  &:hover{border-color:var(--primary);background:#8B7CFF16}
  &:focus-within{outline:2px solid var(--primary);outline-offset:3px}
`;
const FileInput = styled.input`position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;`;
const Notice = styled.div`margin-top:12px;padding:10px 11px;border:1px solid var(--border);border-radius:8px;color:var(--secondary-text);background:var(--elevated);font-size:9px;line-height:1.6;strong{color:var(--text)}`;
const ResultBlock = styled.div`margin-top:14px;padding-top:13px;border-top:1px solid var(--border);`;
const Summary = styled.p`margin:0;color:var(--secondary-text);font-size:10px;line-height:1.65;`;
const ChipList = styled.div`display:flex;flex-wrap:wrap;gap:6px;margin-top:9px;`;
const Chip = styled.span`padding:5px 8px;border:1px solid var(--border);border-radius:99px;color:var(--text);background:var(--elevated);font-size:9px;`;
const SkillList = styled.div`display:grid;gap:7px;margin-top:12px;`;
const SkillRow = styled.div`
  display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 10px;border:1px solid var(--border);border-radius:8px;background:var(--bg);font-size:10px;
  span:last-child{color:${({ $gap }) => ($gap ? "#F0C27B" : "var(--teal)")};font-size:9px;text-align:right}
`;
const SelectGrid = styled.div`display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:9px;margin-bottom:13px;@media(max-width:650px){grid-template-columns:1fr}`;
const QuestionBox = styled.div`margin:14px 0;padding:14px;border:1px solid var(--border);border-radius:9px;background:var(--bg);`;
const QuestionMeta = styled.div`display:flex;justify-content:space-between;gap:10px;color:var(--teal);font-size:8px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;`;
const QuestionText = styled.h3`margin:11px 0 0;font-size:16px;line-height:1.45;`;
const ProgressTrack = styled.div`
  height:5px;overflow:hidden;margin:12px 0;border-radius:99px;background:var(--border);
  &::after{content:"";display:block;width:${({ $value }) => `${$value}%`};height:100%;background:var(--primary);transition:width .25s ease}
`;
const Feedback = styled.div`margin-top:11px;padding:11px;border:1px solid #28534B;border-radius:8px;background:#10211F;p{margin:5px 0 0;color:var(--secondary-text);font-size:10px;line-height:1.6}strong{color:var(--teal)}`;
const ReportScore = styled.div`display:flex;align-items:center;gap:13px;margin:12px 0;padding:12px;border:1px solid #8B7CFF35;border-radius:9px;background:var(--bg);strong{color:var(--primary);font-size:25px;letter-spacing:-1px}span{color:var(--secondary-text);font-size:9px;line-height:1.5}`;
const RoadmapItem = styled.div`display:grid;grid-template-columns:28px 1fr;gap:9px;padding:10px 0;border-top:1px solid var(--border);span{color:var(--teal);font-size:9px;font-weight:700}strong{display:block;font-size:10px}p{margin:4px 0 0;color:var(--secondary-text);font-size:9px;line-height:1.55}`;
const Conversion = styled(Panel)`
  display:flex;align-items:center;justify-content:space-between;gap:20px;margin-top:18px;padding:17px 19px;
  h2{margin:0 0 5px;font-size:14px}
  p{margin:0;color:var(--secondary-text);font-size:10px;line-height:1.55}
  @media(max-width:700px){align-items:flex-start;flex-direction:column}
`;
const ConversionActions = styled.div`display:flex;flex-wrap:wrap;gap:8px;flex:none;`;
const Footer = styled.footer`padding-top:22px;color:var(--secondary-text);font-size:9px;text-align:center;`;

const initialMessages = [{
  role: "assistant",
  content: "Hi! I’m your temporary guest mentor. Ask about interview preparation, communication, or what to practice next.",
}];

export default function GuestDemoPage() {
  const [sessionId, setSessionId] = useState("");
  const [expiresInMinutes, setExpiresInMinutes] = useState(30);
  const [loadingSession, setLoadingSession] = useState(true);
  const [error, setError] = useState("");
  const [role, setRole] = useState("Frontend Developer");
  const [resumeAnalysis, setResumeAnalysis] = useState(null);
  const [resumeSource, setResumeSource] = useState("");
  const [skillAnalysis, setSkillAnalysis] = useState(null);
  const [roadmap, setRoadmap] = useState([]);
  const [messages, setMessages] = useState(initialMessages);
  const [chatText, setChatText] = useState("");
  const [remainingMessages, setRemainingMessages] = useState(10);
  const [busy, setBusy] = useState("");
  const [interviewType, setInterviewType] = useState("technical");
  const [difficulty, setDifficulty] = useState("intermediate");
  const [interview, setInterview] = useState(null);
  const [question, setQuestion] = useState(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [lastEvaluation, setLastEvaluation] = useState(null);
  const [report, setReport] = useState(null);
  const [answerNotes, setAnswerNotes] = useState([]);

  useEffect(() => {
    let active = true;
    guestApi.post("/session")
      .then(({ data }) => {
        if (!active) return;
        setSessionId(data.data.guestSessionId);
        setExpiresInMinutes(data.data.expiresInMinutes);
      })
      .catch((requestError) => { if (active) setError(getErrorMessage(requestError)); })
      .finally(() => { if (active) setLoadingSession(false); });
    return () => { active = false; };
  }, []);

  function clearError() {
    setError("");
  }

  async function sendChat(event) {
    event.preventDefault();
    const message = chatText.trim();
    if (!sessionId || !message || busy || remainingMessages <= 0) return;
    const previousMessages = messages;
    clearError();
    setMessages((current) => [...current, { role: "user", content: message }]);
    setChatText("");
    setBusy("chat");
    try {
      const { data } = await guestApi.post("/chat", { guestSessionId: sessionId, message });
      setMessages((current) => [...current, { role: "assistant", content: data.data.reply }]);
      setRemainingMessages(data.data.remainingMessages);
    } catch (requestError) {
      setMessages(previousMessages);
      setChatText(message);
      setError(getErrorMessage(requestError));
    } finally {
      setBusy("");
    }
  }

  async function useSampleCandidate() {
    if (!sessionId || busy) return;
    clearError();
    setBusy("resume");
    try {
      const { data } = await guestApi.post("/resume/sample", { guestSessionId: sessionId });
      setResumeAnalysis(data.data.analysis);
      setResumeSource("Clearly labeled sample candidate");
      setRole("Frontend Developer");
      setSkillAnalysis(null);
      setRoadmap([]);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy("");
    }
  }

  async function uploadResume(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf" || !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Choose a PDF file. Other formats are not accepted.");
      event.target.value = "";
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("Guest resume uploads are limited to 2 MB.");
      event.target.value = "";
      return;
    }
    if (!sessionId || busy) return;
    clearError();
    setBusy("resume");
    const formData = new FormData();
    formData.append("resume", file);
    formData.append("guestSessionId", sessionId);
    formData.append("role", role);
    try {
      const { data } = await guestApi.post("/resume/analyze", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResumeAnalysis(data.data.analysis);
      setResumeSource("Temporary PDF analysis");
      setSkillAnalysis(null);
      setRoadmap([]);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy("");
      event.target.value = "";
    }
  }

  async function analyzeSkills() {
    if (!sessionId || busy) return;
    clearError();
    setBusy("skills");
    try {
      const { data } = await guestApi.post("/skills/analyze", { guestSessionId: sessionId, role });
      setSkillAnalysis(data.data.analysis);
      setRoadmap([]);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy("");
    }
  }

  async function startInterview(event) {
    event.preventDefault();
    if (!sessionId || busy) return;
    clearError();
    setBusy("interview");
    setReport(null);
    setLastEvaluation(null);
    setAnswerNotes([]);
    try {
      const { data } = await guestApi.post("/interview/start", {
        guestSessionId: sessionId,
        role,
        type: interviewType,
        difficulty,
      });
      setInterview(data.data.interview);
      setQuestion(data.data.question);
      setQuestionIndex(data.data.interview.questionIndex);
      setAnswer("");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy("");
    }
  }

  async function submitAnswer(event) {
    event.preventDefault();
    if (!sessionId || !answer.trim() || !interview || busy) return;
    clearError();
    setBusy("answer");
    const currentAnswer = answer.trim();
    try {
      const { data } = await guestApi.post("/interview/answer", {
        guestSessionId: sessionId,
        questionIndex,
        answer: currentAnswer,
      });
      setLastEvaluation(data.data.evaluation);
      setAnswerNotes((current) => [...current, {
        question: question.prompt,
        answer: currentAnswer,
        evaluation: data.data.evaluation,
      }]);
      setAnswer("");
      if (data.data.report) {
        setReport(data.data.report);
        setQuestion(null);
      } else {
        setQuestion(data.data.nextQuestion);
        setQuestionIndex(data.data.questionIndex);
      }
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy("");
    }
  }

  async function generateRoadmap() {
    if (!sessionId || busy) return;
    clearError();
    setBusy("roadmap");
    try {
      const { data } = await guestApi.post("/roadmap/preview", { guestSessionId: sessionId, role });
      setRoadmap(data.data.tasks);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy("");
    }
  }

  const sessionReady = Boolean(sessionId) && !loadingSession;
  const questionCount = 3;

  return (
    <Root>
      <Header>
        <HeaderInner>
          <Brand to="/">Interview<span>IQ</span></Brand>
          <HeaderActions>
            <HeaderLink to="/">Back to landing</HeaderLink>
            <Button as={Link} to="/login" $secondary>Login</Button>
            <Button as={Link} to="/register">Create Free Account <FiArrowRight aria-hidden="true" /></Button>
          </HeaderActions>
        </HeaderInner>
      </Header>
      <DemoMain>
        <Intro>
          <div>
            <Eyebrow>INTERVIEWIQ · TEMPORARY GUEST WORKSPACE</Eyebrow>
            <h1>Try the full interview-preparation flow.</h1>
            <p>Chat with the AI mentor, explore resume and skill insights, practice a three-question interview, and preview a learning roadmap—all without creating an account.</p>
          </div>
          <Button as="a" href="#mentor" $secondary><FiPlay aria-hidden="true" /> Explore the demo</Button>
        </Intro>
        <SessionStatus role="status"><FiCheckCircle aria-hidden="true" /><span><strong>Temporary session:</strong> your demo chat, resume analysis, interview answers, and report are held in memory only, expire after inactivity (up to {expiresInMinutes} minutes), and are never saved to an account. No login is required.</span></SessionStatus>
        {error && <ErrorBanner role="alert">{error}</ErrorBanner>}
        <QuickNav aria-label="Guest demo sections">
          <QuickLink href="#mentor">AI mentor</QuickLink><QuickLink href="#resume">Resume &amp; skills</QuickLink><QuickLink href="#interview">Mock interview</QuickLink><QuickLink href="#roadmap">Roadmap preview</QuickLink>
        </QuickNav>
        <Columns>
          <Column>
            <Panel id="mentor">
              <PanelHeading>
                <div><Eyebrow>GUEST AI MENTOR</Eyebrow><h2>Ask a preparation question</h2><p>Powered by the server-side Groq integration. Guest messages stay temporary.</p></div>
                <PanelIcon><FiMessageCircle aria-hidden="true" /></PanelIcon>
              </PanelHeading>
              <ChatPanel aria-live="polite">
                {messages.map((item, index) => <ChatBubble key={`${item.role}-${index}`} $user={item.role === "user"}>{item.content}</ChatBubble>)}
                {busy === "chat" && <TypingIndicator name="Guest AI Mentor" initial="G" typing />}
              </ChatPanel>
              <FormRow onSubmit={sendChat}>
                <ChatInput aria-label="Ask the guest AI mentor" placeholder="What should I practice for a frontend interview?" value={chatText} onChange={(event) => setChatText(event.target.value)} maxLength={1000} disabled={!sessionReady || remainingMessages <= 0 || busy === "chat"} />
                <Button type="submit" aria-label="Send message" disabled={!sessionReady || !chatText.trim() || remainingMessages <= 0 || busy === "chat"}>{busy === "chat" ? "Thinking…" : <FiSend aria-hidden="true" />}</Button>
              </FormRow>
              <FormNote>{loadingSession ? "Starting temporary guest session…" : `${remainingMessages} of 10 guest messages available. This conversation is not written to MongoDB.`}</FormNote>
            </Panel>

            <Panel id="resume">
              <PanelHeading>
                <div><Eyebrow>RESUME INTELLIGENCE</Eyebrow><h2>Use a sample or analyze a PDF</h2><p>Guest PDF uploads are text-extracted in memory, limited to 2 MB, and not stored on disk or in MongoDB.</p></div>
                <PanelIcon><FiFileText aria-hidden="true" /></PanelIcon>
              </PanelHeading>
              <Field>Target role for resume analysis<Input value={role} maxLength={100} onChange={(event) => { setRole(event.target.value); setSkillAnalysis(null); setRoadmap([]); }} placeholder="Frontend Developer" /></Field>
              <ResumeActions>
                <Button type="button" onClick={useSampleCandidate} disabled={!sessionReady || Boolean(busy)}>{busy === "resume" ? "Loading sample…" : "Use sample candidate"}</Button>
                <UploadAction>
                  {busy === "resume" ? "Analyzing…" : "Upload a PDF (max 2 MB)"}
                  <FileInput type="file" accept="application/pdf,.pdf" onChange={uploadResume} disabled={!sessionReady || Boolean(busy)} aria-label="Choose a PDF resume for temporary guest analysis" />
                </UploadAction>
              </ResumeActions>
              {resumeAnalysis && (
                <ResultBlock>
                  <Eyebrow>{resumeSource.toUpperCase()} · NOT SAVED</Eyebrow>
                  <Summary>{resumeAnalysis.summary}</Summary>
                  <ChipList>{resumeAnalysis.skills.map((skill) => <Chip key={skill}>{skill}</Chip>)}</ChipList>
                  {resumeAnalysis.projects.length > 0 && <Notice><strong>Projects:</strong> {resumeAnalysis.projects.join(" · ")}</Notice>}
                  {resumeAnalysis.education.length > 0 && <Notice><strong>Education:</strong> {resumeAnalysis.education.join(" · ")}</Notice>}
                </ResultBlock>
              )}
            </Panel>

            <Panel>
              <PanelHeading>
                <div><Eyebrow>ROLE REQUIREMENTS</Eyebrow><h2>Sample skill gap analysis</h2><p>Compare resume evidence and sample self-assessments against the selected supported role.</p></div>
                <PanelIcon><FiTarget aria-hidden="true" /></PanelIcon>
              </PanelHeading>
              <Button type="button" $secondary onClick={analyzeSkills} disabled={!sessionReady || !role.trim() || Boolean(busy)}>{busy === "skills" ? "Analyzing gaps…" : "Analyze skill gaps"}</Button>
              {skillAnalysis && (
                <ResultBlock>
                  <Eyebrow>{skillAnalysis.role} · {skillAnalysis.gaps.length} PRACTICE AREAS</Eyebrow>
                  <SkillList>{skillAnalysis.skills.map((skill) => (
                    <SkillRow key={skill.name} $gap={skill.status === "missing" || skill.status === "developing"}>
                      <span>{skill.name} <small>· {skill.category}</small></span><span>{skill.status.replaceAll("-", " ")}</span>
                    </SkillRow>
                  ))}</SkillList>
                  {skillAnalysis.recommendations.length > 0 && <Notice><strong>Suggestions:</strong> {skillAnalysis.recommendations.join(" · ")}</Notice>}
                </ResultBlock>
              )}
            </Panel>
          </Column>

          <Column>
            <Panel id="interview">
              <PanelHeading>
                <div><Eyebrow>THREE QUESTIONS · AI EVALUATION</Eyebrow><h2>Start a guest mock interview</h2><p>Choose your role, category, and difficulty. The demo limits each temporary session to one interview.</p></div>
                <PanelIcon><FiPlay aria-hidden="true" /></PanelIcon>
              </PanelHeading>
              {!interview && (
                <form onSubmit={startInterview}>
                  <SelectGrid>
                    <Field>Target job role<Input value={role} onChange={(event) => { setRole(event.target.value); setSkillAnalysis(null); setRoadmap([]); }} minLength={2} maxLength={100} required /></Field>
                    <Field>Category<Select value={interviewType} onChange={(event) => setInterviewType(event.target.value)}><option value="technical">Technical</option><option value="behavioral">Behavioral</option></Select></Field>
                    <Field>Difficulty<Select value={difficulty} onChange={(event) => setDifficulty(event.target.value)}><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></Select></Field>
                  </SelectGrid>
                  <Button type="submit" disabled={!sessionReady || !role.trim() || Boolean(busy)}>{busy === "interview" ? "Generating questions…" : "Start 3-question interview"} <FiArrowRight aria-hidden="true" /></Button>
                </form>
              )}
              {question && interview && (
                <>
                  <ProgressTrack $value={(questionIndex / questionCount) * 100} />
                  <QuestionBox>
                    <TypingIndicator name="AI Interviewer" initial="G" typing={busy === "answer"} />
                    <QuestionMeta><span>{interview.type} · {interview.difficulty}</span><span>Question {questionIndex + 1} of {questionCount}</span></QuestionMeta>
                    <QuestionText>{question.prompt}</QuestionText>
                  </QuestionBox>
                  <form onSubmit={submitAnswer}>
                    <Field>Your answer<TextArea value={answer} maxLength={4000} minLength={1} onChange={(event) => setAnswer(event.target.value)} placeholder="Write your answer. The guest demo evaluates up to 3 answers." required /></Field>
                    <ResumeActions><Button type="submit" disabled={!sessionReady || !answer.trim() || Boolean(busy)}>{busy === "answer" ? "Evaluating…" : "Submit answer"} <FiSend aria-hidden="true" /></Button></ResumeActions>
                  </form>
                  {lastEvaluation && <Feedback><strong>Answer feedback · {lastEvaluation.score}/10</strong><p>{lastEvaluation.feedback}</p>{lastEvaluation.improvements.length > 0 && <p><strong>Try next:</strong> {lastEvaluation.improvements.join(" ")}</p>}</Feedback>}
                </>
              )}
              {interview && !question && report && (
                <ResultBlock>
                  <Eyebrow>GUEST REPORT · TEMPORARY</Eyebrow>
                  <ReportScore><strong>{report.overallScore}</strong><span>OUT OF 100<br />Based on this guest interview only—not a hiring prediction.</span></ReportScore>
                  <Summary><strong>Strengths:</strong> {report.strengths.join(" · ") || "No strengths returned."}</Summary>
                  <Notice><strong>Practice next:</strong> {report.weaknesses.join(" · ") || report.recommendations.join(" · ") || "Review your answer feedback."}</Notice>
                  {answerNotes.map((note, index) => <Feedback key={`answer-${index}`}><strong>Q{index + 1} · {note.evaluation.score}/10</strong><p>{note.evaluation.feedback}</p></Feedback>)}
                  <Notice>Want to save your interview results? Create a free account to keep your report and track progress.</Notice>
                  <ResumeActions>
                    <Button as={Link} to="/register">Create Free Account <FiArrowRight aria-hidden="true" /></Button>
                    <Button as={Link} to="/login" $secondary>Login</Button>
                  </ResumeActions>
                </ResultBlock>
              )}
              {interview && !report && <FormNote>Guest sessions have a fixed limit of {questionCount} generated questions; no history is saved.</FormNote>}
            </Panel>

            <Panel id="roadmap">
              <PanelHeading>
                <div><Eyebrow>PERSONALIZED ROADMAP PREVIEW</Eyebrow><h2>Turn gaps into next steps</h2><p>Generate a temporary plan from this session’s skill analysis. The demo never saves a roadmap.</p></div>
                <PanelIcon><FiBookOpen aria-hidden="true" /></PanelIcon>
              </PanelHeading>
              <Button type="button" $secondary onClick={generateRoadmap} disabled={!sessionReady || !skillAnalysis || Boolean(busy)}>{busy === "roadmap" ? "Building preview…" : "Build my roadmap preview"}</Button>
              {!skillAnalysis && <FormNote>Run the skill gap analysis first to personalize this preview.</FormNote>}
              {roadmap.length > 0 && (
                <ResultBlock>
                  <Eyebrow>FOUR-WEEK PLAN · NOT SAVED</Eyebrow>
                  {roadmap.map((task, index) => <RoadmapItem key={`${task.week}-${task.title}`}><span>W{task.week || index + 1}</span><div><strong>{task.title}</strong><p>{task.description}</p></div></RoadmapItem>)}
                  <Notice>Build a personalized career roadmap you can keep by creating a free account.</Notice>
                  <ResumeActions>
                    <Button as={Link} to="/register">Create Free Account <FiArrowRight aria-hidden="true" /></Button>
                    <Button as={Link} to="/login" $secondary>Login</Button>
                  </ResumeActions>
                </ResultBlock>
              )}
            </Panel>

            <Conversion>
              <div><h2>Want to save your interview results?</h2><p>Create your free account to track your progress, keep interview results, and build a personalized career roadmap—or log in to continue your existing journey.</p></div>
              <ConversionActions>
                <Button as={Link} to="/register">Create Free Account <FiArrowRight aria-hidden="true" /></Button>
                <Button as={Link} to="/login" $secondary>Login</Button>
              </ConversionActions>
            </Conversion>
          </Column>
        </Columns>
        <Footer>Guest demo uses temporary in-memory session state. Registered account features remain separate and protected.</Footer>
      </DemoMain>
    </Root>
  );
}
