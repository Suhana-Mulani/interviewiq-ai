import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";
import { FiArrowRight, FiClock, FiMic } from "react-icons/fi";
import api, { getErrorMessage } from "../services/api.js";
import { Button, Card, ErrorBanner, Eyebrow, Page, PageHeader, Subtitle, Title } from "../components/ui.jsx";

const Session = styled.div`display:grid;grid-template-columns:34px minmax(0,1fr) auto auto;align-items:center;gap:12px;padding:14px 0;border-top:1px solid var(--border);@media(max-width:620px){grid-template-columns:34px minmax(0,1fr);&>*:nth-child(n+3){grid-column:2}}`;
const Icon = styled.span`width:32px;height:32px;border-radius:10px;background:#8B7CFF1F;color:var(--primary);display:grid;place-items:center`;
const Info = styled.div`min-width:0;strong{display:block;font-size:11px;text-transform:capitalize}small{display:block;margin-top:4px;color:var(--secondary-text);font-size:9px}`;
const Score = styled.span`color:var(--teal);font-size:12px;font-weight:750`;
const Empty = styled.div`padding:25px;text-align:center;color:var(--secondary-text);font-size:11px;line-height:1.65`;

export default function HistoryPage() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/interviews/history")
      .then((response) => { if (active) setInterviews(response.data.data.interviews); })
      .catch((requestError) => { if (active) setError(getErrorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <Page>
      <PageHeader><div><Eyebrow>YOUR PRACTICE, ALL IN ONE PLACE</Eyebrow><Title>Interview history</Title><Subtitle>Review completed practice sessions or continue an interview you haven’t finished.</Subtitle></div><Button as={Link} to="/app/interviews/new"><FiMic /> New interview</Button></PageHeader>
      {error && <ErrorBanner role="alert">{error}</ErrorBanner>}
      <Card>
        {loading ? <Empty>Loading your interview history…</Empty> : interviews.length ? interviews.map((item) => {
          const date = new Date(item.startedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
          const destination = item.status === "completed" ? `/app/interviews/${item.id}/results` : `/app/interviews/${item.id}`;
          return <Session key={item.id}>
            <Icon><FiClock /></Icon>
            <Info><strong>{item.role} · {item.type}</strong><small>{date} · {item.difficulty} · {item.answeredCount}/{item.totalQuestions} answered</small></Info>
            {item.status === "completed" ? <Score>{item.score ?? "—"}{item.score !== null ? "%" : ""}</Score> : <Button as={Link} to={destination} $secondary>Continue <FiArrowRight /></Button>}
            {item.status === "completed" && <Button as={Link} to={destination} $secondary>View report <FiArrowRight /></Button>}
          </Session>;
        }) : <Empty>No interviews yet. Start a text interview when you’re ready to practice.</Empty>}
      </Card>
    </Page>
  );
}
