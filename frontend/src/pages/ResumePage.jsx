import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import styled from "styled-components";
import { FiCheck, FiEdit2, FiFileText, FiTrash2, FiUploadCloud } from "react-icons/fi";
import api, { getErrorMessage } from "../services/api.js";
import { Button, Card, ErrorBanner, Eyebrow, Field, FormError, Input, Page, PageHeader, Subtitle, SuccessBanner, TextArea, Title } from "../components/ui.jsx";

const UploadArea = styled.div`
  min-height: 200px;
  padding: 22px;
  border: 1px dashed var(--border);
  border-radius: 12px;
  transition: border-color .18s ease, background-color .18s ease, box-shadow .18s ease;
  display: grid;
  place-items: center;
  align-content: center;
  gap: 9px;
  color: var(--secondary-text);
  background: var(--elevated);
  text-align: center;
  ${({ $dragging }) => $dragging && "border-color:var(--primary);background:#8B7CFF16;box-shadow:0 0 0 3px #8B7CFF16;"}
  strong { color: var(--text); font-size: 13px; }
  small { font-size: 10px; }
`;
const HiddenInput = styled.input`position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;`;
const FileIcon = styled.div`width:44px;height:44px;border-radius:13px;background:#8B7CFF1F;color:var(--primary);display:grid;place-items:center;font-size:20px`;
const FileRow = styled.div`display:flex;align-items:center;gap:12px;padding:14px;border:1px solid var(--border);border-radius:10px;background:var(--elevated);`;
const FileInfo = styled.div`min-width:0;flex:1;strong{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px}small{display:block;margin-top:4px;color:var(--secondary-text);font-size:9px}`;
const Actions = styled.div`display:flex;gap:8px;flex-wrap:wrap;margin-top:14px`;
const ResultSection = styled.div`margin-top:22px;h3{margin:0 0 9px;font-size:12px}p,li{color:var(--secondary-text);font-size:11px;line-height:1.6}ul{margin:0;padding-left:17px}li{margin:4px 0}`;
const Chips = styled.div`display:flex;gap:7px;flex-wrap:wrap`;
const Chip = styled.span`padding:6px 9px;border:1px solid #8B7CFF35;border-radius:99px;background:#8B7CFF16;color:#B8ACFF;font-size:9px;font-weight:650`;
const ResultCategory = styled(motion.div)`margin-top:16px;`;
const UploadSuccessIcon = styled(motion.span)`display:inline-flex;vertical-align:middle;margin-right:6px;`;
const PrivacyNote = styled.small`display:block;margin-top:15px;color:var(--secondary-text);font-size:9px;`;
const EditGrid = styled.div`display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px;margin-top:15px;@media(max-width:700px){grid-template-columns:1fr}`;
const Progress = styled.div`height:6px;width:100%;margin-top:11px;border-radius:99px;background:var(--border);overflow:hidden;&:after{content:"";display:block;width:${({ $value }) => `${$value}%`};height:100%;background:var(--primary);transition:width .25s ease}`;
const Empty = styled.div`padding:30px;text-align:center;color:var(--secondary-text);font-size:11px;line-height:1.6`;
const AnimatedResults = motion.create(ResultSection);

const categories = ["skills", "education", "projects", "experience", "certifications"];
const labels = { skills: "Skills", education: "Education", projects: "Projects", experience: "Experience", certifications: "Certifications" };
const resumeResultStagger = { hidden: { opacity: 0, y: 6 }, visible: { opacity: 1, y: 0, transition: { duration: 0.2, staggerChildren: 0.05 } } };
const resumeResultItem = { hidden: { opacity: 0, y: 4 }, visible: { opacity: 1, y: 0, transition: { duration: 0.18 } } };

export default function ResumePage() {
  const reduceMotion = useReducedMotion();
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [editing, setEditing] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const inputRef = useRef(null);
  const [draft, setDraft] = useState({});

  async function loadResume() {
    const response = await api.get("/resume/");
    setResume(response.data.data.resume);
  }

  useEffect(() => {
    let active = true;
    api.get("/resume/")
      .then((response) => { if (active) setResume(response.data.data.resume); })
      .catch((requestError) => { if (active) setError(getErrorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function uploadFile(file) {
    setError("");
    setUploadSuccess(false);
    if (!file) return;
    if (file.type !== "application/pdf" || !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Choose a PDF file. Other formats are not accepted.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("The PDF must be 5 MB or smaller.");
      return;
    }
    const formData = new FormData();
    formData.append("resume", file);
    setBusy(true);
    setProgress(0);
    try {
      const response = await api.post("/resume/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress(event) {
          if (event.total) setProgress(Math.round((event.loaded / event.total) * 100));
        },
      });
      setResume(response.data.data.resume);
      setUploadSuccess(true);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
      setProgress(0);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function analyze() {
    setError("");
    setBusy(true);
    try {
      const response = await api.post("/resume/analyze");
      setResume(response.data.data.resume);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  function beginEdit() {
    const analysis = resume?.analysis || {};
    setDraft({
      summary: analysis.summary || "",
      ...Object.fromEntries(categories.map((key) => [key, (analysis[key] || []).join("\n")])),
    });
    setEditing(true);
  }

  async function saveEdits() {
    setError("");
    setBusy(true);
    const analysis = {
      summary: draft.summary,
      ...Object.fromEntries(categories.map((key) => [key, draft[key].split("\n").map((item) => item.trim()).filter(Boolean)])),
    };
    try {
      const response = await api.patch(`/resume/${resume.id}`, { analysis });
      setResume(response.data.data.resume);
      setEditing(false);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  async function removeResume() {
    if (!window.confirm("Delete your saved resume and its extracted text?")) return;
    setError("");
    setBusy(true);
    try {
      await api.delete("/resume/");
      setResume(null);
      setEditing(false);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Page>
      <PageHeader><div><Eyebrow>YOUR EXPERIENCE, IN CONTEXT</Eyebrow><Title>Resume analysis</Title><Subtitle>Upload a PDF to extract resume evidence, then review and correct the AI summary before using it for practice.</Subtitle></div></PageHeader>
      {error && <ErrorBanner role="alert">{error}</ErrorBanner>}
      {loading ? <Card><Empty>Loading your private resume…</Empty></Card> : (
        <Card>
          {resume ? (
            <>
              {uploadSuccess && <SuccessBanner role="status"><UploadSuccessIcon
                initial={reduceMotion ? false : { scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: reduceMotion ? 0 : 0.22, ease: "easeOut" }}
              ><FiCheck /></UploadSuccessIcon>Resume uploaded successfully.</SuccessBanner>}
              <FileRow>
                <FileIcon><FiFileText /></FileIcon>
                <FileInfo><strong>{resume.fileName}</strong><small>{(resume.size / 1024).toFixed(0)} KB · Private to your account</small></FileInfo>
                <Button $secondary onClick={() => inputRef.current?.click()} disabled={busy}>Replace</Button>
              </FileRow>
              {busy && progress > 0 && <Progress $value={progress} aria-label={`Upload ${progress}% complete`} />}
              {!resume.analysis?.analyzedAt ? (
                <Actions><Button onClick={analyze} disabled={busy}>{busy ? "Analyzing…" : "Analyze resume"}</Button><Button $secondary onClick={removeResume} disabled={busy}><FiTrash2 /> Delete resume</Button></Actions>
              ) : (
                <>
                  <AnimatedResults
                    initial={reduceMotion ? false : "hidden"}
                    animate={reduceMotion ? undefined : "visible"}
                    variants={resumeResultStagger}
                  >
                    <Eyebrow>AI-EXTRACTED INFORMATION · REVIEW BEFORE USE</Eyebrow>
                    <motion.p variants={resumeResultItem}>{resume.analysis.summary}</motion.p>
                    {categories.map((category) => <ResultCategory key={category} variants={resumeResultItem}>
                      <h3>{labels[category]}</h3>
                      {(resume.analysis[category] || []).length
                        ? <Chips>{resume.analysis[category].map((item) => <Chip key={item}>{item}</Chip>)}</Chips>
                        : <small>No evidence found in this resume.</small>}
                    </ResultCategory>)}
                  </AnimatedResults>
                  {editing ? (
                    <EditGrid>
                      <Field>Summary<TextArea value={draft.summary} maxLength={2000} onChange={(event) => setDraft((current) => ({ ...current, summary: event.target.value }))} /></Field>
                      {categories.map((category) => <Field key={category}>{labels[category]} · one item per line
                        <TextArea value={draft[category]} maxLength={10000} onChange={(event) => setDraft((current) => ({ ...current, [category]: event.target.value }))} />
                      </Field>)}
                    </EditGrid>
                  ) : null}
                  <Actions>
                    {editing
                      ? <><Button onClick={saveEdits} disabled={busy}><FiCheck /> Save corrections</Button><Button $secondary onClick={() => setEditing(false)} disabled={busy}>Cancel</Button></>
                      : <Button $secondary onClick={beginEdit}><FiEdit2 /> Correct extracted details</Button>}
                    <Button $secondary onClick={analyze} disabled={busy}>Re-analyze</Button>
                    <Button $secondary onClick={removeResume} disabled={busy}><FiTrash2 /> Delete</Button>
                  </Actions>
                </>
              )}
            </>
          ) : (
            <Empty>
              <UploadArea $dragging={dragging}
                onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={(event) => { event.preventDefault(); setDragging(false); uploadFile(event.dataTransfer.files[0]); }}>
                <FileIcon><FiUploadCloud /></FileIcon>
                <strong>Drop a PDF resume here</strong>
                <small>PDF only · Up to 5 MB · Uploaded securely to the API</small>
                <Button type="button" onClick={() => inputRef.current?.click()} disabled={busy}>{busy ? "Uploading…" : "Choose PDF"}</Button>
                {busy && progress > 0 && <Progress $value={progress} />}
              </UploadArea>
            </Empty>
          )}
          <HiddenInput ref={inputRef} type="file" accept="application/pdf,.pdf" onChange={(event) => uploadFile(event.target.files?.[0])} />
          <PrivacyNote>The original PDF is held in server memory only. Extracted text and your reviewed analysis are stored privately with your account.</PrivacyNote>
        </Card>
      )}
    </Page>
  );
}
