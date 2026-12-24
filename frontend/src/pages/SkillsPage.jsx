import { useEffect, useMemo, useState } from "react";
import styled from "styled-components";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { FiRefreshCw, FiSave, FiTarget } from "react-icons/fi";
import { useAuth } from "../context/AuthContext.jsx";
import api, { getErrorMessage } from "../services/api.js";
import { Button, Card, ErrorBanner, Eyebrow, Page, PageHeader, Select, Subtitle, Title } from "../components/ui.jsx";

const Layout = styled.div`display:grid;grid-template-columns: minmax(0,1.3fr) minmax(260px,.7fr);gap:14px;@media(max-width:850px){grid-template-columns:1fr}`;
const SkillRow = styled.div`display:grid;grid-template-columns:minmax(120px,1fr) 120px minmax(110px,.9fr);gap:12px;align-items:center;padding:11px 0;border-top:1px solid var(--border);font-size:10px;@media(max-width:600px){grid-template-columns:1fr 115px}.skill-meta{color:var(--secondary-text);font-size:9px}@media(max-width:600px){.skill-meta{grid-column:1/-1}}`;
const Status = styled.span`
  width: fit-content;
  padding: 5px 8px;
  border-radius: 99px;
  color: ${({ $status }) => $status === "self-assessed" ? "var(--teal)" : $status === "resume-evidence" ? "#B8ACFF" : $status === "developing" ? "#F0C27B" : "#F18484"};
  background: ${({ $status }) => $status === "self-assessed" ? "#63D9C415" : $status === "resume-evidence" ? "#8B7CFF1F" : $status === "developing" ? "#F0C27B18" : "#F1848418"};
  font-size: 8px;
  font-weight: 700;
  white-space: nowrap;
`;
const Chart = styled.div`height:210px;width:100%;`;
const Legend = styled.div`display:grid;gap:8px;margin-top:8px;font-size:10px;color:var(--secondary-text);`;
const LegendRow = styled.div`display:flex;align-items:center;gap:8px;span:first-child{width:8px;height:8px;border-radius:50%;background:${({ $color }) => $color}}`;
const Recommendation = styled.li`margin:9px 0;color:var(--secondary-text);font-size:11px;line-height:1.55`;
const RecommendationList = styled.ul`padding-left:17px;margin:0;`;
const SaveRatingsButton = styled(Button)`margin-top:16px;`;
const InsightsColumn = styled.div`display:grid;gap:14px;align-content:start;`;
const LegendValue = styled.strong`margin-left:auto;color:var(--text);`;
const Empty = styled.div`padding:22px;border:1px dashed var(--border);border-radius:9px;text-align:center;color:var(--secondary-text);font-size:11px;line-height:1.6;background:#0D1017`;
const RowTitle = styled.h2`margin:0 0 7px;font-size:13px`;
const Caption = styled.p`margin:0 0 13px;color:var(--secondary-text);font-size:10px;line-height:1.6`;
const palette = ["var(--teal)", "var(--primary)", "#F0C27B", "#F18484"];
const statuses = ["self-assessed", "resume-evidence", "developing", "missing"];
const statusNames = { "self-assessed": "Self-assessed", "resume-evidence": "Resume evidence", developing: "Developing", missing: "Needs practice" };

export default function SkillsPage() {
  const { user, setUser } = useAuth();
  const [analysis, setAnalysis] = useState(null);
  const [ratings, setRatings] = useState({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/skills/")
      .then((response) => {
        if (!active) return;
        const next = response.data.data.analysis;
        setAnalysis(next);
        const values = {};
        for (const skill of next?.skills || []) if (skill.selfAssessment) values[skill.name] = String(skill.selfAssessment);
        setRatings(values);
      })
      .catch((requestError) => { if (active) setError(getErrorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const counts = useMemo(() => statuses.map((status, index) => ({
    name: statusNames[status],
    value: analysis?.skills?.filter((skill) => skill.status === status).length || 0,
    color: palette[index],
  })).filter((item) => item.value > 0), [analysis]);

  async function analyze() {
    setError("");
    setBusy(true);
    try {
      const response = await api.post("/skills/analyze");
      const next = response.data.data.analysis;
      setAnalysis(next);
      const values = {};
      for (const skill of next.skills) if (skill.selfAssessment) values[skill.name] = String(skill.selfAssessment);
      setRatings(values);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  async function saveRatings() {
    setError("");
    setBusy(true);
    const roleSkills = new Map((analysis?.skills || []).map((skill) => [skill.name.toLowerCase(), skill.name]));
    const updated = user.skills.map((skill) => {
      const key = skill.name.toLowerCase();
      if (!roleSkills.has(key)) return skill;
      const value = ratings[roleSkills.get(key)];
      return value ? { name: skill.name, level: Number(value) } : { name: skill.name };
    });
    const known = new Set(updated.map((skill) => skill.name.toLowerCase()));
    for (const [name, value] of Object.entries(ratings)) {
      if (value && !known.has(name.toLowerCase())) updated.push({ name, level: Number(value) });
    }
    try {
      const response = await api.patch("/auth/profile", { skills: updated });
      setUser(response.data.data.user);
      const result = await api.post("/skills/analyze");
      setAnalysis(result.data.data.analysis);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Page>
      <PageHeader>
        <div><Eyebrow>ROLE REQUIREMENTS, NOT GUESSES</Eyebrow><Title>Skill gap analysis</Title><Subtitle>Compare a role framework with your self-assessment and resume evidence. Resume mentions never become proficiency scores.</Subtitle></div>
        <Button onClick={analyze} disabled={busy || loading}><FiRefreshCw /> {busy ? "Working…" : "Analyze skills"}</Button>
      </PageHeader>
      {error && <ErrorBanner role="alert">{error}</ErrorBanner>}
      {!analysis ? <Card>{loading ? <Empty>Loading your skill analysis…</Empty> : <Empty><FiTarget /><br />Analyze your skills to compare your profile with the {user.targetRole || "target role"} framework.</Empty>}</Card> : (
        <Layout>
          <Card>
            <RowTitle>Skills for {analysis.role}</RowTitle>
            <Caption>Choose a level only for skills you have personally assessed. Resume evidence is shown separately.</Caption>
            {analysis.skills.map((skill) => (
              <SkillRow key={skill.name}>
                <strong>{skill.name}</strong>
                <Select aria-label={`Self-assessment for ${skill.name}`} value={ratings[skill.name] || ""} onChange={(event) => setRatings((current) => ({ ...current, [skill.name]: event.target.value }))}>
                  <option value="">Not self-assessed</option>
                  {[1, 2, 3, 4, 5].map((level) => <option value={level} key={level}>{level} / 5</option>)}
                </Select>
                <div><Status $status={skill.status}>{statusNames[skill.status]}</Status><div className="skill-meta">{skill.category} · {skill.priority} priority</div></div>
              </SkillRow>
            ))}
            <SaveRatingsButton onClick={saveRatings} disabled={busy}><FiSave /> Save self-assessment</SaveRatingsButton>
          </Card>
          <InsightsColumn>
            <Card>
              <RowTitle>Evidence signals</RowTitle>
              <Caption>Counts show assessment source and learning gaps, not a made-up readiness score.</Caption>
              <Chart><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={counts} dataKey="value" nameKey="name" innerRadius={52} outerRadius={78} paddingAngle={3}>{counts.map((item) => <Cell key={item.name} fill={item.color} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></Chart>
              <Legend>{counts.map((item) => <LegendRow key={item.name} $color={item.color}><span />{item.name}<LegendValue>{item.value}</LegendValue></LegendRow>)}</Legend>
            </Card>
            <Card><RowTitle>Next useful steps</RowTitle>{analysis.recommendations.length ? <RecommendationList>{analysis.recommendations.map((item, index) => <Recommendation key={`${item}-${index}`}>{item}</Recommendation>)}</RecommendationList> : <Caption>No skill gaps were returned for this analysis.</Caption>}</Card>
          </InsightsColumn>
        </Layout>
      )}
    </Page>
  );
}
