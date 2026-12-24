import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import styled from "styled-components";
import { FiArrowRight, FiBookOpen, FiFileText, FiMessageCircle, FiMic, FiTarget } from "react-icons/fi";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useAuth } from "../context/AuthContext.jsx";
import api, { getErrorMessage } from "../services/api.js";
import AnimatedNumber from "../components/AnimatedNumber.jsx";
import { Button, Card, ErrorBanner, Eyebrow, Grid, Page, PageHeader, Subtitle, Title } from "../components/ui.jsx";

const Welcome = styled.div`display:flex;align-items:flex-end;justify-content:space-between;gap:20px;@media(max-width:650px){align-items:flex-start;flex-direction:column}`;
const ActionGrid = styled.div`display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;@media(max-width:900px){grid-template-columns:repeat(2,minmax(0,1fr))}@media(max-width:450px){grid-template-columns:1fr}`;
const Action = styled(Link)`
  min-height: 126px;
  padding: 15px;
  display: grid;
  align-content: space-between;
  gap: 12px;
  text-decoration: none;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
  transition: transform .18s ease, box-shadow .18s ease, border-color .18s ease;
  &:hover { transform: translateY(-2px); border-color: #3B4355; box-shadow: 0 12px 30px #00000035; }
  strong { font-size: 11px; }
  small { color: var(--secondary-text); font-size: 9px; line-height: 1.5; }
`;
const ActionIcon = styled.span`width:31px;height:31px;display:grid;place-items:center;border-radius:9px;color:var(--primary);background:#8B7CFF1F;font-size:16px`;
const Metrics = styled.div`display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;@media(max-width:650px){grid-template-columns:1fr}`;
const Metric = styled(Card)`padding:16px;strong{display:block;margin:8px 0 3px;font-size:24px;letter-spacing:-.8px}small{color:var(--secondary-text);font-size:10px}`;
const RoleValue = styled.strong`font-size:17px !important;`;
const SectionTitle = styled.h2`margin:0 0 14px;font-size:14px;letter-spacing:-.35px`;
const RecentTitle = styled(SectionTitle)`margin-top:18px;`;
const Row = styled.div`display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 0;border-top:1px solid var(--border);font-size:11px;small{display:block;margin-top:4px;color:var(--secondary-text);font-size:9px}`;
const Empty = styled.div`padding:22px;border:1px dashed var(--border);border-radius:9px;color:var(--secondary-text);text-align:center;font-size:11px;line-height:1.6;background:#0D1017`;
const ChartWrap = styled.div`height:210px;width:100%;margin-top:5px`;
const TwoCol = styled.div`display:grid;grid-template-columns:1.2fr .8fr;gap:14px;@media(max-width:800px){grid-template-columns:1fr}`;
const Status = styled.span`padding:4px 8px;border:1px solid #28534B;border-radius:99px;background:#10211F;color:var(--teal);font-size:9px;font-weight:650`;
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } };
const entrance = { hidden: { opacity: 0, y: 8 }, visible: { opacity: 1, y: 0, transition: { duration: 0.24 } } };

export default function DashboardPage() {
  const { user } = useAuth();
  const reduceMotion = useReducedMotion();
  const [data, setData] = useState({ resume: null, skills: null, interviews: [] });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get("/resume/"),
      api.get("/skills/"),
      api.get("/interviews/history"),
    ]).then(([resume, skills, history]) => {
      if (!active) return;
      setData({
        resume: resume.data.data.resume,
        skills: skills.data.data.analysis,
        interviews: history.data.data.interviews,
      });
    }).catch((requestError) => {
      if (active) setError(getErrorMessage(requestError));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const results = data.interviews.filter((interview) => Number.isFinite(interview.score));
  const average = results.length ? Math.round(results.reduce((sum, item) => sum + item.score, 0) / results.length) : null;
  const skillCounts = data.skills?.skills?.reduce((counts, skill) => {
    counts[skill.status] = (counts[skill.status] || 0) + 1;
    return counts;
  }, {}) || {};
  const chartData = [
    { status: "Self-assessed", count: skillCounts["self-assessed"] || 0 },
    { status: "Resume evidence", count: skillCounts["resume-evidence"] || 0 },
    { status: "Developing", count: skillCounts.developing || 0 },
    { status: "Missing", count: skillCounts.missing || 0 },
  ];

  return (
    <Page>
      <Welcome>
        <PageHeader><div><Eyebrow>YOUR CAREER, ONE ANSWER AT A TIME</Eyebrow><Title>Welcome back, {user.name.split(" ")[0]}.</Title><Subtitle>Small, focused practice adds up. Here’s where your preparation stands today.</Subtitle></div></PageHeader>
        <Button as={Link} to="/app/interviews/new"><FiMic /> Start mock interview</Button>
      </Welcome>
      {error && <ErrorBanner role="alert">{error}</ErrorBanner>}
      <Metrics
        as={motion.div}
        initial={reduceMotion ? false : "hidden"}
        animate={reduceMotion ? undefined : "visible"}
        variants={stagger}
      >
        <motion.div variants={entrance}><Metric><Eyebrow>TARGET ROLE</Eyebrow><RoleValue>{user.targetRole || "Not set"}</RoleValue><small>Based on your profile</small></Metric></motion.div>
        <motion.div variants={entrance}><Metric><Eyebrow>INTERVIEWS COMPLETED</Eyebrow><strong>{loading ? "…" : <AnimatedNumber value={results.length} />}</strong><small>Saved to your private history</small></Metric></motion.div>
        <motion.div variants={entrance}><Metric><Eyebrow>AVERAGE INTERVIEW SCORE</Eyebrow><strong>{loading ? "…" : average === null ? "—" : <AnimatedNumber value={average} suffix="%" />}</strong><small>{average === null ? "Finish an interview to get a report" : "Across completed interviews"}</small></Metric></motion.div>
      </Metrics>
      <section>
        <SectionTitle>Pick up where you want to grow</SectionTitle>
        <ActionGrid
          as={motion.div}
          initial={reduceMotion ? false : "hidden"}
          animate={reduceMotion ? undefined : "visible"}
          variants={stagger}
        >
          <motion.div variants={entrance}><Action to="/app/interviews/new"><ActionIcon><FiMic /></ActionIcon><span><strong>Start mock interview</strong><small>Practice technical, behavioral, HR, or mixed questions.</small></span></Action></motion.div>
          <motion.div variants={entrance}><Action to="/app/mentor"><ActionIcon><FiMessageCircle /></ActionIcon><span><strong>Chat with your mentor</strong><small>Get role-aware coaching grounded in your profile.</small></span></Action></motion.div>
          <motion.div variants={entrance}><Action to="/app/skills"><ActionIcon><FiTarget /></ActionIcon><span><strong>Analyze your skills</strong><small>Compare your self-assessment with role requirements.</small></span></Action></motion.div>
          <motion.div variants={entrance}><Action to="/app/roadmap"><ActionIcon><FiBookOpen /></ActionIcon><span><strong>Open your roadmap</strong><small>Turn skill gaps into manageable weekly steps.</small></span></Action></motion.div>
        </ActionGrid>
      </section>
      <TwoCol>
        <Card>
          <SectionTitle>Skill snapshot</SectionTitle>
          {!data.skills && !loading
            ? <Empty>Analyze your skills to see role requirements and resume evidence here. No proficiency is inferred from resume text.</Empty>
            : <ChartWrap><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData} margin={{ top: 5, right: 12, bottom: 3, left: -18 }}><CartesianGrid stroke="var(--border)" vertical={false} /><XAxis dataKey="status" tick={{ fontSize: 9, fill: "var(--secondary-text)" }} interval={0} /><YAxis allowDecimals={false} tick={{ fontSize: 9, fill: "var(--secondary-text)" }} /><Tooltip /><Bar dataKey="count" fill="var(--primary)" radius={[5, 5, 0, 0]} isAnimationActive={!reduceMotion} /></BarChart></ResponsiveContainer></ChartWrap>}
        </Card>
        <Card>
          <SectionTitle>Your preparation</SectionTitle>
          <Row><span><FiFileText /> Resume</span><Status>{data.resume?.analysis?.analyzedAt ? "Analyzed" : data.resume ? "Uploaded" : "Not added"}</Status></Row>
          <Row><span><FiTarget /> Skill analysis</span><Status>          {data.skills ? "Ready" : "Not analyzed"}</Status></Row>
          <Row><span><FiBookOpen /> Learning roadmap</span><Button as={Link} to="/app/roadmap" $secondary>View <FiArrowRight /></Button></Row>
          {data.interviews.length > 0 && <><RecentTitle>Recent interview</RecentTitle><Row><span>{data.interviews[0].role} · {data.interviews[0].type}</span><Status>{data.interviews[0].score === null ? data.interviews[0].status : `${data.interviews[0].score}%`}</Status></Row></>}
          {loading && <Empty>Loading your private dashboard…</Empty>}
        </Card>
      </TwoCol>
    </Page>
  );
}
