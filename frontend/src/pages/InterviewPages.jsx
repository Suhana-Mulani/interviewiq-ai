import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import styled from "styled-components";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { FiArrowLeft, FiArrowRight, FiCheck, FiClock, FiMic, FiSend } from "react-icons/fi";
import { useAuth } from "../context/AuthContext.jsx";
import api, { getErrorMessage } from "../services/api.js";
import AnimatedNumber from "../components/AnimatedNumber.jsx";
import TypingIndicator from "../components/TypingIndicator.jsx";
import { Button, Card, ErrorBanner, Eyebrow, Field, FormError, Grid, Input, Page, PageHeader, Select, Subtitle, TextArea, Title } from "../components/ui.jsx";

const SetupForm = styled.form`display:grid;gap:15px;max-width:760px`;
const Help = styled.p`margin:-6px 0 0;color:var(--secondary-text);font-size:10px;line-height:1.55`;
const InterviewLayout = styled.div`display:grid;grid-template-columns:minmax(0,1fr) 260px;gap:14px;@media(max-width:850px){grid-template-columns:1fr}`;
const QuestionCard = styled(Card)`padding:clamp(18px,4vw,30px)`;
const QuestionTop = styled.div`display:flex;justify-content:space-between;align-items:center;gap:10px;color:var(--secondary-text);font-size:10px`;
const ProgressTrack = styled.div`height:5px;margin:12px 0 24px;border-radius:99px;background:var(--border);overflow:hidden;&:after{content:"";display:block;width:${({ $value }) => `${$value}%`};height:100%;background:var(--primary);transition:width .25s ease}`;
const Prompt = styled.h2`margin:15px 0 9px;font-size:clamp(19px,2.4vw,26px);line-height:1.35;letter-spacing:-.7px`;
const Context = styled.p`margin:0 0 19px;color:var(--secondary-text);font-size:11px;line-height:1.65`;
const Answer = styled(TextArea)`min-height:145px;font-size:12px`;
const CardTitle = styled.h2`margin:0 0 12px;font-size:13px;letter-spacing:-.3px`;
const Panel = styled(Card)`align-self:start;`;
const InfoRow = styled.div`padding:10px 0;border-top:1px solid var(--border);display:flex;justify-content:space-between;gap:9px;color:var(--secondary-text);font-size:10px;strong{color:var(--text);font-size:10px;text-transform:capitalize}`;
const Feedback = styled.div`margin-top:16px;padding:13px;border:1px solid #8B7CFF35;border-radius:9px;background:var(--elevated);h3{margin:0 0 5px;font-size:11px}p{margin:0;color:var(--secondary-text);font-size:10px;line-height:1.6}`;
const Score = styled.span`color:var(--teal);font-weight:750`;
const ResultScore = styled.div`
  width: 96px;
  height: 96px;
  display: grid;
  place-items: center;
  flex: none;
  position: relative;
  svg { position: absolute; inset: 0; transform: rotate(-90deg); }
  circle { fill: none; stroke-width: 8; }
  .track { stroke: var(--border); }
  .progress { stroke: var(--primary); stroke-linecap: round; }
  div { position: relative; display: grid; justify-items: center; gap: 1px; }
  strong { font-size: 24px; letter-spacing: -1px; }
  small { font-size: 8px; color: var(--secondary-text); }
`;
const ScoreBlock = styled.div`display:flex;align-items:center;gap:19px;h2{font-size:15px;margin:0 0 7px}p{margin:0;color:var(--secondary-text);font-size:10px;line-height:1.6}`;
const Timeline = styled.div`display:grid;gap:12px`;
const QuestionResult = styled.div`padding:13px 0;border-top:1px solid var(--border);h3{margin:0 0 6px;font-size:11px}p{margin:4px 0;color:var(--secondary-text);font-size:10px;line-height:1.6}`;
const Chart = styled.div`width:100%;height:230px`;
const Empty = styled.div`padding:20px;text-align:center;color:var(--secondary-text);font-size:11px;line-height:1.6`;
const SubmitAnswer = styled(Button)`margin-top:12px;`;
const InterviewNote = styled.div`margin-top:14px;padding:12px;border:1px solid var(--border);border-radius:9px;background:var(--elevated);color:var(--secondary-text);font-size:10px;line-height:1.6`;
const ReportList = styled(motion.ul)`margin:0;padding-left:17px;color:var(--secondary-text);font-size:10px;line-height:1.7;`;
const ReportItem = styled(motion.li)`margin:5px 0;`;
const reportStagger = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } };
const reportItem = { hidden: { opacity: 0, y: 5 }, visible: { opacity: 1, y: 0, transition: { duration: 0.2 } } };

const types = [
  ["technical", "Technical"],
  ["behavioral", "Behavioral"],
  ["hr", "HR"],
  ["resume-based", "Resume-based"],
  ["mixed", "Mixed"],
];
const difficultyNames = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" };

function AnimatedClock({ value, reduceMotion }) {
  return <motion.span
    key={value}
    initial={reduceMotion ? false : { opacity: 0, y: 2 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: reduceMotion ? 0 : 0.12, ease: "easeOut" }}
  >{value}</motion.span>;
}

export function InterviewSetup() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { role: user.targetRole || "", type: "technical", difficulty: "intermediate", questionCount: 5, durationMinutes: 20 },
  });

  async function onSubmit(values) {
    setError("");
    try {
      const response = await api.post("/interviews/start", {
        ...values,
        questionCount: Number(values.questionCount),
        durationMinutes: Number(values.durationMinutes),
        mode: "text",
      });
      navigate(`/app/interviews/${response.data.data.interview._id}`);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  return (
    <Page>
      <PageHeader><div><Eyebrow>MAKE THIS PRACTICE YOURS</Eyebrow><Title>Set up an interview</Title><Subtitle>Questions are generated for your role and experience. Text mode works without an avatar or voice provider.</Subtitle></div></PageHeader>
      <Card>
        <SetupForm onSubmit={handleSubmit(onSubmit)} noValidate>
          {error && <ErrorBanner role="alert">{error}</ErrorBanner>}
          <Field>Target job role<Input placeholder="Frontend Developer" {...register("role", { required: "Enter the role you’re preparing for.", minLength: 2, maxLength: 100 })} />{errors.role && <FormError>{errors.role.message || "Enter a valid role."}</FormError>}</Field>
          <Grid>
            <Field>Interview type<Select {...register("type", { required: true })}>{types.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</Select></Field>
            <Field>Difficulty<Select {...register("difficulty", { required: true })}>{Object.entries(difficultyNames).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</Select></Field>
            <Field>Number of questions<Input type="number" min="3" max="10" {...register("questionCount", { required: true, min: 3, max: 10 })} />{errors.questionCount && <FormError>Choose 3–10 questions.</FormError>}</Field>
            <Field>Time limit (minutes)<Input type="number" min="5" max="90" {...register("durationMinutes", { required: true, min: 5, max: 90 })} />{errors.durationMinutes && <FormError>Choose 5–90 minutes.</FormError>}</Field>
          </Grid>
          <Help>Resume-based interviews require an uploaded resume. Text is evaluated by the configured AI service; a score is never estimated from answer length.</Help>
          <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Preparing questions…" : "Start text interview"} <FiArrowRight /></Button>
        </SetupForm>
      </Card>
    </Page>
  );
}

export function InterviewRoom() {
  const reduceMotion = useReducedMotion();
  const { user } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const [interview, setInterview] = useState(null);
  const [question, setQuestion] = useState(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(null);
  const [answer, setAnswer] = useState("");
  const [lastEvaluation, setLastEvaluation] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [evaluating, setEvaluating] = useState(false);

  useEffect(() => {
    let active = true;
    api.post("/interviews/question", { interviewId: id })
      .then((response) => {
        if (!active) return;
        const data = response.data.data;
        setInterview(data.interview);
        setQuestion(data.question);
        setQuestionIndex(data.questionIndex);
        setTotalQuestions(data.totalQuestions);
        setRemainingSeconds(data.remainingSeconds);
      })
      .catch((requestError) => { if (active) setError(getErrorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  useEffect(() => {
    if (remainingSeconds === null || remainingSeconds <= 0) return undefined;
    const timer = window.setInterval(() => setRemainingSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [remainingSeconds]);

  async function finishInterview() {
    setError("");
    setBusy(true);
    try {
      await api.post("/interviews/end", { interviewId: id });
      navigate(`/app/interviews/${id}/results`, { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      setBusy(false);
    }
  }

  async function submitAnswer(event) {
    event.preventDefault();
    if (!answer.trim() || busy) return;
    setError("");
    setBusy(true);
    setEvaluating(true);
    try {
      const response = await api.post("/interviews/answer", {
        interviewId: id,
        questionIndex,
        answer: answer.trim(),
      });
      const data = response.data.data;
      setLastEvaluation(data.evaluation);
      setAnswer("");
      setTotalQuestions(data.totalQuestions);
      if (!data.nextQuestion) {
        await api.post("/interviews/end", { interviewId: id });
        navigate(`/app/interviews/${id}/results`, { replace: true });
        return;
      }
      setQuestion(data.nextQuestion);
      setQuestionIndex(data.nextQuestionIndex);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
      setEvaluating(false);
    }
  }

  const clock = remainingSeconds === null ? "—" : `${String(Math.floor(remainingSeconds / 60)).padStart(2, "0")}:${String(remainingSeconds % 60).padStart(2, "0")}`;

  if (loading) return <Page><Card><Empty>Preparing your interview room…</Empty></Card></Page>;
  if (error && !question) return <Page><ErrorBanner role="alert">{error}</ErrorBanner><Button as={Link} to="/app/interviews/new"><FiArrowLeft /> Back to setup</Button></Page>;
  if (!question || !interview) return null;

  return (
    <Page>
      <PageHeader>
        <div><Eyebrow>TEXT INTERVIEW · {interview.type.toUpperCase()}</Eyebrow><Title>{interview.role}</Title><Subtitle>{difficultyNames[interview.difficulty]} practice. Think aloud, take a breath, and answer in your own words.</Subtitle></div>
        <Button $secondary onClick={finishInterview} disabled={busy}>End interview</Button>
      </PageHeader>
      {error && <ErrorBanner role="alert">{error}</ErrorBanner>}
      <InterviewLayout>
        <QuestionCard>
          <TypingIndicator name="AI Interviewer" initial={user.name} typing={evaluating} />
          <QuestionTop><span>Question {questionIndex + 1} of {totalQuestions}{question.isFollowUp ? " · Follow-up" : ""}</span><span><FiClock /> <AnimatedClock value={clock} reduceMotion={reduceMotion} /></span></QuestionTop>
          <ProgressTrack $value={Math.min(100, ((questionIndex + 1) / Math.max(totalQuestions, 1)) * 100)} />
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={question._id || questionIndex}
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -5 }}
              transition={{ duration: reduceMotion ? 0 : 0.18, ease: "easeOut" }}
            >
              <Eyebrow>{question.topic || "INTERVIEW QUESTION"}</Eyebrow>
              <Prompt>{question.prompt}</Prompt>
              <Context>Explain how you arrived at your answer. You can mention assumptions or examples that helped you decide.</Context>
            </motion.div>
          </AnimatePresence>
          <form onSubmit={submitAnswer}>
            <Field>Your answer<Answer autoFocus placeholder="Write your answer here…" value={answer} maxLength={12000} onChange={(event) => setAnswer(event.target.value)} /></Field>
            <SubmitAnswer type="submit" disabled={busy || !answer.trim()}>{busy ? "Evaluating…" : "Submit answer"} <FiSend /></SubmitAnswer>
          </form>
          {lastEvaluation && <Feedback><h3>Feedback on your previous answer · <Score>{lastEvaluation.score}/10</Score></h3><p>{lastEvaluation.feedback}</p>{lastEvaluation.improvements.length > 0 && <p><strong>Try next:</strong> {lastEvaluation.improvements.join(" ")}</p>}</Feedback>}
        </QuestionCard>
        <Panel>
          <CardTitle>Interview details</CardTitle>
          <InfoRow><span>Format</span><strong>Text</strong></InfoRow>
          <InfoRow><span>Questions</span><strong>{questionIndex + 1} / {totalQuestions}</strong></InfoRow>
          <InfoRow><span>Time remaining</span><strong><AnimatedClock value={clock} reduceMotion={reduceMotion} /></strong></InfoRow>
          <InterviewNote>
            Answers are evaluated by the configured AI service. If the service is unavailable, the answer is not marked complete.
          </InterviewNote>
        </Panel>
      </InterviewLayout>
    </Page>
  );
}

export function InterviewResults() {
  const reduceMotion = useReducedMotion();
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api.get(`/interviews/${id}/results`)
      .then((response) => { if (active) setReport(response.data.data); })
      .catch((requestError) => { if (active) setError(getErrorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) return <Page><Card><Empty>Loading your interview report…</Empty></Card></Page>;
  if (error) return <Page><ErrorBanner role="alert">{error}</ErrorBanner><Button as={Link} to="/app/history"><FiArrowLeft /> Interview history</Button></Page>;
  if (!report) return null;

  const { interview, result } = report;
  const chartData = [
    { name: "Technical accuracy", value: result.technicalAccuracy },
    { name: "Conceptual understanding", value: result.conceptualUnderstanding },
    { name: "Communication", value: result.communication },
    { name: "Completeness", value: result.completeness },
  ];

  return (
    <Page>
      <PageHeader><div><Eyebrow>INTERVIEW COMPLETE</Eyebrow><Title>Your practice report</Title><Subtitle>{interview.role} · {interview.type} · {new Date(interview.startedAt).toLocaleDateString()}</Subtitle></div><Button as={Link} to="/app/interviews/new"><FiMic /> Practice again</Button></PageHeader>
      <Card><ScoreBlock><ResultScore role="img" aria-label={`Overall score: ${result.overallScore} out of 100`}><svg viewBox="0 0 96 96" aria-hidden="true"><circle className="track" cx="48" cy="48" r="42" /><motion.circle className="progress" cx="48" cy="48" r="42" pathLength={1} initial={reduceMotion ? false : { pathLength: 0 }} animate={{ pathLength: result.overallScore / 100 }} transition={{ duration: reduceMotion ? 0 : 0.75, ease: "easeOut" }} /></svg><div><strong><AnimatedNumber value={result.overallScore} /></strong><small>OUT OF 100</small></div></ResultScore><div><Eyebrow>OVERALL RESULT</Eyebrow><h2>A snapshot of this practice session</h2><p>Scores and feedback are based on the answers submitted in this interview. Use the suggestions as coaching, not as a hiring prediction.</p></div></ScoreBlock></Card>
      <Grid>
      <Card><CardTitle>Evaluation dimensions</CardTitle><Chart><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData} layout="vertical" margin={{ top: 8, right: 20, bottom: 0, left: 20 }}><CartesianGrid stroke="var(--border)" horizontal={false} /><XAxis type="number" domain={[0, 10]} tick={{ fontSize: 9, fill: "var(--secondary-text)" }} /><YAxis type="category" dataKey="name" width={145} tick={{ fontSize: 9, fill: "var(--secondary-text)" }} /><Tooltip /><Bar dataKey="value" fill="var(--primary)" radius={[0, 5, 5, 0]} isAnimationActive={!reduceMotion} /></BarChart></ResponsiveContainer></Chart></Card>
      <Card><CardTitle>Strengths</CardTitle>{result.strengths.length ? <ReportList initial={reduceMotion ? false : "hidden"} animate="visible" variants={reportStagger}>{result.strengths.map((item, index) => <ReportItem key={`${item}-${index}`} variants={reportItem}>{item}</ReportItem>)}</ReportList> : <Empty>No strengths were returned for this session.</Empty>}</Card>
      <Card><CardTitle>Areas to improve</CardTitle>{result.weaknesses.length ? <ReportList initial={reduceMotion ? false : "hidden"} animate="visible" variants={reportStagger}>{result.weaknesses.map((item, index) => <ReportItem key={`${item}-${index}`} variants={reportItem}>{item}</ReportItem>)}</ReportList> : <Empty>No improvement items were returned for this session.</Empty>}</Card>
      <Card><CardTitle>Recommended next steps</CardTitle>{result.recommendations.length ? <ReportList initial={reduceMotion ? false : "hidden"} animate="visible" variants={reportStagger}>{result.recommendations.map((item, index) => <ReportItem key={`${item}-${index}`} variants={reportItem}>{item}</ReportItem>)}</ReportList> : <Empty>No recommendations were returned for this session.</Empty>}</Card>
      </Grid>
      <Card><CardTitle>Question-by-question feedback</CardTitle><Timeline>{interview.questions.filter((question) => question.answer).map((question, index) => {
        const feedback = result.questionFeedback.find((item) => item.questionIndex === index);
        return <QuestionResult key={question._id || index}><h3>{index + 1}. {question.prompt}</h3><p><strong>Your answer:</strong> {question.answer}</p>{feedback && <p><strong>Coach feedback ({feedback.score}/10):</strong> {feedback.feedback}</p>}</QuestionResult>;
      })}</Timeline></Card>
      <Button $secondary as={Link} to="/app/history"><FiArrowLeft /> Back to interview history</Button>
    </Page>
  );
}
