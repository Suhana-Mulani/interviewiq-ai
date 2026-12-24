import { useEffect, useMemo, useState } from "react";
import styled from "styled-components";
import { FiBookOpen, FiCheck, FiExternalLink, FiPlus } from "react-icons/fi";
import api, { getErrorMessage } from "../services/api.js";
import { Button, Card, ErrorBanner, Eyebrow, Page, PageHeader, Subtitle, Title } from "../components/ui.jsx";

const ProgressTrack = styled.div`height:8px;margin:12px 0 5px;border-radius:99px;background:var(--border);overflow:hidden;&:after{content:"";display:block;width:${({ $value }) => `${$value}%`};height:100%;background:var(--teal);transition:width .3s ease}`;
const Week = styled.section`margin-top:18px;h2{font-size:13px;margin:0 0 10px;color:var(--text)}`;
const Task = styled.article`padding:14px 0;border-top:1px solid var(--border);display:grid;grid-template-columns:24px minmax(0,1fr);gap:10px;`;
const Checkbox = styled.input`width:16px;height:16px;margin-top:1px;accent-color:var(--teal)`;
const TaskTitle = styled.h3`font-size:11px;margin:0 0 5px;line-height:1.45;color:${({ $completed }) => ($completed ? "var(--secondary-text)" : "var(--text)")};text-decoration:${({ $completed }) => ($completed ? "line-through" : "none")};`;
const TaskDescription = styled.p`font-size:10px;line-height:1.6;color:var(--secondary-text);margin:0 0 7px;`;
const Topic = styled.span`display:inline-block;margin:0 0 7px;padding:4px 7px;border:1px solid #8B7CFF35;border-radius:99px;background:#8B7CFF16;color:#B8ACFF;font-size:8px;font-weight:650`;
const Resources = styled.div`display:flex;flex-wrap:wrap;gap:8px;margin-top:7px;a{display:inline-flex;align-items:center;gap:4px;color:var(--teal);font-size:9px;text-decoration:none}a:hover{text-decoration:underline}`;
const ResourceLabel = styled.span`font-size:9px;color:var(--secondary-text);`;
const Empty = styled.div`padding:27px 15px;text-align:center;color:var(--secondary-text);font-size:11px;line-height:1.65`;
const Score = styled.strong`font-size:17px;color:var(--teal)`;
const PlanTop = styled.div`display:flex;justify-content:space-between;gap:12px;align-items:center;`;
const RoleTitle = styled.h2`margin:6px 0;font-size:17px;`;
const Completion = styled.div`text-align:right;color:var(--secondary-text);font-size:9px;`;

function safeResourceUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

export default function RoadmapPage() {
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/roadmap/")
      .then((response) => { if (active) setRoadmap(response.data.data.roadmap); })
      .catch((requestError) => { if (active) setError(getErrorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const completion = useMemo(() => {
    const tasks = roadmap?.tasks || [];
    return tasks.length ? Math.round((tasks.filter((task) => task.completed).length / tasks.length) * 100) : 0;
  }, [roadmap]);

  async function generate() {
    setError("");
    setBusy(true);
    try {
      const response = await api.post("/roadmap/generate");
      setRoadmap(response.data.data.roadmap);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  async function toggleTask(task) {
    setError("");
    const next = !task.completed;
    setRoadmap((current) => ({
      ...current,
      tasks: current.tasks.map((item) => item._id === task._id ? { ...item, completed: next } : item),
    }));
    try {
      await api.put(`/roadmap/tasks/${task._id}`, { completed: next });
    } catch (requestError) {
      setRoadmap((current) => ({
        ...current,
        tasks: current.tasks.map((item) => item._id === task._id ? { ...item, completed: task.completed } : item),
      }));
      setError(getErrorMessage(requestError));
    }
  }

  const weeks = [...new Set((roadmap?.tasks || []).map((task) => task.week))].sort((a, b) => a - b);

  return (
    <Page>
      <PageHeader><div><Eyebrow>SMALL STEPS, REAL MOMENTUM</Eyebrow><Title>Learning roadmap</Title><Subtitle>A practical plan generated from the skill gaps you chose to work on. Mark tasks complete as you go.</Subtitle></div>
        {roadmap && <Button $secondary onClick={generate} disabled={busy}><FiPlus /> Create a new plan</Button>}
      </PageHeader>
      {error && <ErrorBanner role="alert">{error}</ErrorBanner>}
      {loading ? <Card><Empty>Loading your roadmap…</Empty></Card> : roadmap ? (
        <Card>
          <PlanTop>
            <div><Eyebrow>YOUR PLAN FOR</Eyebrow><RoleTitle>{roadmap.role}</RoleTitle></div>
            <Completion><Score>{completion}%</Score><div>complete</div></Completion>
          </PlanTop>
          <ProgressTrack $value={completion} aria-label={`${completion}% complete`} />
          {weeks.map((week) => (
            <Week key={week}>
              <h2>Week {week}</h2>
              {roadmap.tasks.filter((task) => task.week === week).map((task) => (
                <Task key={task._id}>
                  <Checkbox type="checkbox" checked={task.completed} onChange={() => toggleTask(task)} aria-label={`Mark ${task.title} complete`} />
                  <div>
                    <TaskTitle $completed={task.completed}>{task.title}</TaskTitle>
                    <Topic>{task.topic}</Topic>
                    <TaskDescription>{task.description}</TaskDescription>
                    {task.projectSuggestion && <TaskDescription><strong>Try building:</strong> {task.projectSuggestion}</TaskDescription>}
                    {task.resources?.length > 0 && <Resources>{task.resources.map((resource, index) => {
                      const href = safeResourceUrl(resource);
                      return href ? <a href={href} target="_blank" rel="noreferrer" key={`${href}-${index}`}>{resource} <FiExternalLink /></a> : <ResourceLabel key={`${resource}-${index}`}><FiBookOpen /> {resource}</ResourceLabel>;
                    })}</Resources>}
                  </div>
                </Task>
              ))}
            </Week>
          ))}
        </Card>
      ) : (
        <Card><Empty><FiBookOpen /><p>Analyze your skills first, then generate a plan from the gaps you want to work on.</p><Button onClick={generate} disabled={busy}>{busy ? "Building your roadmap…" : "Generate learning roadmap"} <FiCheck /></Button></Empty></Card>
      )}
    </Page>
  );
}
