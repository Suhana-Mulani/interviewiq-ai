import { useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import styled from "styled-components";
import {
  FiArrowRight,
  FiArrowUpRight,
  FiBookOpen,
  FiCheck,
  FiCheckCircle,
  FiCode,
  FiDatabase,
  FiFileText,
  FiMessageCircle,
  FiMic,
  FiTarget,
  FiTrendingUp,
  FiUser,
  FiZap,
} from "react-icons/fi";
import { Link } from "react-router-dom";
import { Button } from "./ui.jsx";

const SectionRoot = styled.section`
  padding: clamp(72px, 9vw, 116px) 0;
  border-top: 1px solid var(--border);
  background: ${({ $surface }) => ($surface ? "var(--surface)" : "var(--bg)")};
  scroll-margin-top: 82px;
`;
const WorkflowIcon = styled.span`display:block;margin-bottom:8px;color:var(--teal);`;
const Container = styled.div`width:min(1200px,calc(100% - 64px));margin:0 auto;@media(max-width:700px){width:calc(100% - 36px)}`;
const SectionHeader = styled.div`
  max-width: 720px;
  margin-bottom: 34px;
  h2 { margin: 10px 0 12px; font-size: clamp(29px, 4vw, 43px); line-height: 1.12; letter-spacing: -1.5px; }
  p { max-width: 650px; margin: 0; color: var(--secondary-text); font-size: 15px; line-height: 1.7; }
`;
const SectionEyebrow = styled.span`
  color: var(--teal);
  font-size: 10px;
  font-weight: 750;
  letter-spacing: 1.15px;
  text-transform: uppercase;
`;
const RevealFrame = styled(motion.div)``;
const IntroCenter = styled(SectionHeader)`margin:0 auto 42px;text-align:center;`;

export function ScrollReveal({ children, className, delay = 0, amount = 0.18 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount });
  const reduceMotion = useReducedMotion();
  return (
    <RevealFrame
      ref={ref}
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 17 }}
      animate={inView || reduceMotion ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: reduceMotion ? 0 : 0.32, delay: reduceMotion ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </RevealFrame>
  );
}

const ProblemGrid = styled.div`display:grid;grid-template-columns:1fr 1fr;gap:12px;@media(max-width:680px){grid-template-columns:1fr}`;
const ProblemItem = styled.article`
  min-height: 112px;
  padding: 18px;
  display: flex;
  align-items: flex-start;
  gap: 13px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--bg);
  h3 { margin: 1px 0 6px; font-size: 14px; }
  p { margin: 0; color: var(--secondary-text); font-size: 12px; line-height: 1.6; }
`;
const ProblemIcon = styled.span`
  width: 34px;
  height: 34px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 9px;
  color: var(--primary);
  background: #8B7CFF1B;
`;
const ProblemLayout = styled.div`display:grid;grid-template-columns:1fr .72fr;gap:24px;align-items:stretch;@media(max-width:850px){grid-template-columns:1fr}`;
const SolutionPanel = styled.aside`
  padding: 24px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  border: 1px solid #8B7CFF35;
  border-radius: 14px;
  background: #11121C;
  h3 { margin: 10px 0 8px; font-size: 19px; line-height: 1.3; }
  p { margin: 0; color: var(--secondary-text); font-size: 12px; line-height: 1.65; }
`;
const Loop = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 18px;
`;
const LoopItem = styled.span`
  padding: 6px 8px;
  border: 1px solid var(--border);
  border-radius: 7px;
  color: var(--text);
  background: var(--elevated);
  font-size: 9px;
`;

const problems = [
  [FiTarget, "Skill gaps stay hidden", "Candidates may know what they have studied, but not what a target role expects."],
  [FiFileText, "A resume isn't interview practice", "A polished document can't show how clearly someone explains their decisions."],
  [FiMessageCircle, "Generic questions miss context", "One-size-fits-all prompts rarely focus on a candidate's own experience and goals."],
  [FiTrendingUp, "Feedback is often hard to act on", "Without specific notes, it's difficult to turn a tough interview into a better next attempt."],
];

export function ProblemSection() {
  return (
    <SectionRoot id="problem" $surface>
      <Container>
        <ScrollReveal>
          <SectionHeader>
            <SectionEyebrow>THE PREPARATION GAP</SectionEyebrow>
            <h2>Knowing your skills isn't the same as being interview-ready.</h2>
            <p>Interview prep is often scattered across resumes, question banks, and guesswork. Candidates need a clearer way to understand what to practice next.</p>
          </SectionHeader>
        </ScrollReveal>
        <ProblemLayout>
          <ProblemGrid>
            {problems.map(([Icon, title, copy], index) => (
              <ScrollReveal key={title} delay={index * 0.045}>
                <ProblemItem>
                  <ProblemIcon><Icon aria-hidden="true" size={16} /></ProblemIcon>
                  <div><h3>{title}</h3><p>{copy}</p></div>
                </ProblemItem>
              </ScrollReveal>
            ))}
          </ProblemGrid>
          <ScrollReveal delay={0.12}>
            <SolutionPanel>
              <SectionEyebrow>ONE CONNECTED WORKFLOW</SectionEyebrow>
              <h3>Turn preparation into a plan you can follow.</h3>
              <p>InterviewIQ brings candidate context, resume evidence, skill analysis, interview practice, and next-step guidance into one place.</p>
              <Loop aria-label="InterviewIQ workflow">
                {["Profile", "Evidence", "Practice", "Feedback", "Roadmap"].map((item) => <LoopItem key={item}>{item}</LoopItem>)}
              </Loop>
            </SolutionPanel>
          </ScrollReveal>
        </ProblemLayout>
      </Container>
    </SectionRoot>
  );
}

const WorkflowGrid = styled.div`
  position: relative;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 12px;
  &::before {
    content: "";
    position: absolute;
    top: 20px;
    right: 8%;
    left: 8%;
    height: 1px;
    background: var(--border);
  }
  @media(max-width:900px){grid-template-columns:repeat(3,minmax(0,1fr));&::before{display:none}}
  @media(max-width:600px){grid-template-columns:1fr;gap:8px}
`;
const WorkflowCard = styled.article`
  position: relative;
  z-index: 1;
  min-height: 204px;
  padding: 17px 14px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
  @media(max-width:600px){min-height:0;display:grid;grid-template-columns:38px 1fr;gap:12px;padding:14px}
`;
const StepNumber = styled.span`
  width: 39px;
  height: 39px;
  margin-bottom: 19px;
  display: grid;
  place-items: center;
  border: 1px solid #8B7CFF4A;
  border-radius: 11px;
  color: var(--primary);
  background: var(--surface);
  font-size: 11px;
  font-weight: 750;
  @media(max-width:600px){margin:0}
`;
const WorkflowCopy = styled.div`
  h3 { margin: 0 0 7px; font-size: 13px; line-height: 1.4; }
  p { margin: 0; color: var(--secondary-text); font-size: 11px; line-height: 1.6; }
`;
const WorkflowFooter = styled.p`margin:22px 0 0;color:var(--secondary-text);font-size:11px;`;
const workflow = [
  ["Build Your Profile", "Enter your target job role and the skills you've worked with.", FiUser],
  ["Upload Your Resume", "Review extracted experience, projects, and technical skills.", FiFileText],
  ["Discover Your Skill Gaps", "Compare your profile with relevant job-role requirements.", FiTarget],
  ["Start an AI Mock Interview", "Answer personalized technical and behavioral questions.", FiMic],
  ["Get Your Performance Report", "Review answer feedback, strengths, growth areas, and next steps.", FiCheckCircle],
];

export function WorkflowSection() {
  return (
    <SectionRoot id="workflow">
      <Container>
        <ScrollReveal>
          <IntroCenter>
            <SectionEyebrow>HOW INTERVIEWIQ WORKS</SectionEyebrow>
            <h2>From your starting point to a focused next step.</h2>
            <p>A guided five-step loop connects your goals to practice and actionable reflection.</p>
          </IntroCenter>
        </ScrollReveal>
        <WorkflowGrid>
          {workflow.map(([title, copy, Icon], index) => (
            <ScrollReveal key={title} delay={index * 0.055} amount={0.12}>
              <WorkflowCard>
                <StepNumber>{String(index + 1).padStart(2, "0")}</StepNumber>
                <WorkflowCopy>
                  <WorkflowIcon><Icon aria-hidden="true" size={15} /></WorkflowIcon>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </WorkflowCopy>
              </WorkflowCard>
            </ScrollReveal>
          ))}
        </WorkflowGrid>
        <WorkflowFooter>Resume evidence is reviewed separately; proficiency levels are based on candidate self-assessment.</WorkflowFooter>
      </Container>
    </SectionRoot>
  );
}

const FeatureList = styled.div`display:grid;gap:19px;`;
const FeatureBand = styled.article`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: clamp(24px, 6vw, 74px);
  align-items: center;
  padding: 27px;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: ${({ $reverse }) => ($reverse ? "var(--surface)" : "var(--sidebar)")};
  & > :first-child { order: ${({ $reverse }) => ($reverse ? 2 : 1)}; }
  & > :last-child { order: ${({ $reverse }) => ($reverse ? 1 : 2)}; }
  @media(max-width:750px){
    grid-template-columns:1fr;
    gap:22px;
    padding:20px;
    & > :first-child, & > :last-child { order:initial; }
  }
`;
const FeatureText = styled.div`
  max-width: 450px;
  h3 { margin: 11px 0 9px; font-size: clamp(20px, 2.4vw, 27px); letter-spacing: -.7px; }
  p { margin: 0; color: var(--secondary-text); font-size: 13px; line-height: 1.7; }
`;
const FeatureIcon = styled.span`
  width: 37px;
  height: 37px;
  display: grid;
  place-items: center;
  border: 1px solid #8B7CFF38;
  border-radius: 10px;
  color: var(--primary);
  background: #8B7CFF16;
`;
const FeatureVisual = styled.div`
  min-height: 205px;
  padding: 19px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--bg);
`;
const VisualLabel = styled.span`margin-bottom:13px;color:var(--secondary-text);font-size:8px;font-weight:700;letter-spacing:.8px;`;
const ResumeVisualRow = styled.div`
  display:flex;
  justify-content:space-between;
  gap:15px;
  padding:10px 0;
  border-top:1px solid var(--border);
  color:var(--text);
  font-size:10px;
  span:last-child{color:var(--secondary-text)}
`;
const SkillVisualRows = styled.div`display:grid;gap:8px;`;
const SkillVisualRow = styled.div`
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
  padding:9px 10px;
  border:1px solid var(--border);
  border-radius:8px;
  color:var(--text);
  background:var(--surface);
  font-size:9px;
`;
const Signal = styled.span`
  color:${({ $kind }) => ($kind === "gap" ? "#F0C27B" : $kind === "evidence" ? "var(--teal)" : "var(--secondary-text)")};
  font-size:8px;
`;
const InterviewVisual = styled.div`
  padding:13px;
  border:1px solid var(--border);
  border-radius:9px;
  background:var(--surface);
  small{color:var(--teal);font-size:8px;font-weight:700;letter-spacing:.6px}
  p{margin:8px 0 0;color:var(--text);font-size:12px;line-height:1.55}
`;
const EvaluationLines = styled.div`display:grid;gap:9px;margin-top:12px;`;
const EvaluationLine = styled.div`
  display:flex;
  align-items:center;
  gap:9px;
  color:var(--secondary-text);
  font-size:9px;
  svg{color:var(--teal)}
`;
const ChatPreview = styled.div`display:grid;gap:8px;`;
const ChatLine = styled.p`
  max-width:88%;
  margin:0;
  padding:9px 11px;
  border:1px solid var(--border);
  border-radius:9px;
  color:var(--text);
  background:var(--surface);
  font-size:9px;
  line-height:1.55;
  ${({ $reply }) => $reply && "justify-self:end;background:#171E2B;color:var(--secondary-text);"}
`;
const RoadmapRows = styled.div`display:grid;gap:0;`;
const RoadmapRow = styled.div`
  display:grid;
  grid-template-columns:24px 1fr auto;
  gap:9px;
  align-items:center;
  padding:9px 0;
  border-top:1px solid var(--border);
  color:var(--text);
  font-size:9px;
  span:first-child{color:var(--primary);font-weight:700}
  small{color:var(--secondary-text);font-size:8px}
`;
const featureItems = [
  { icon: FiFileText, eyebrow: "01 · CONTEXT", title: "Smart Resume Intelligence", description: "Extract experience, projects, education, and skills from a PDF, then review and correct the summary before it informs your practice.", preview: "resume" },
  { icon: FiTarget, eyebrow: "02 · DIRECTION", title: "Personalized Skill Gap Analysis", description: "Compare target-role requirements with your profile, resume evidence, and explicit self-assessments—without guessing proficiency from keywords.", preview: "skills" },
  { icon: FiMic, eyebrow: "03 · PRACTICE", title: "AI Mock Interview Simulator", description: "Choose an interview style and difficulty to practice with questions shaped around your role and background.", preview: "interview" },
  { icon: FiCheckCircle, eyebrow: "04 · REFLECTION", title: "Intelligent Answer Evaluation", description: "Get structured feedback on answer relevance, reasoning, clarity, and completeness, with practical suggestions to improve.", preview: "evaluation" },
  { icon: FiMessageCircle, eyebrow: "05 · GUIDANCE", title: "AI Career Mentor", description: "Ask for role-aware explanations, interview coaching, or help turning a difficult answer into a clearer story.", preview: "mentor" },
  { icon: FiBookOpen, eyebrow: "06 · MOMENTUM", title: "Personalized Learning Roadmap", description: "Convert selected skill gaps and interview feedback into manageable study and project steps you can track.", preview: "roadmap" },
];

function FeaturePreview({ type }) {
  if (type === "resume") {
    return <><VisualLabel>RESUME ANALYSIS · SAMPLE UI</VisualLabel><ResumeVisualRow><span>Experience &amp; projects</span><span>Reviewable signals</span></ResumeVisualRow><ResumeVisualRow><span>Technical skills</span><span>Evidence extracted</span></ResumeVisualRow><ResumeVisualRow><span>Candidate corrections</span><span>Saved to profile</span></ResumeVisualRow></>;
  }
  if (type === "skills") {
    return <><VisualLabel>ROLE COMPARISON · SAMPLE UI</VisualLabel><SkillVisualRows><SkillVisualRow>React <Signal $kind="evidence">Profile evidence</Signal></SkillVisualRow><SkillVisualRow>Accessibility <Signal $kind="gap">Explore next</Signal></SkillVisualRow><SkillVisualRow>TypeScript <Signal>Self-assess</Signal></SkillVisualRow></SkillVisualRows></>;
  }
  if (type === "interview") {
    return <><VisualLabel>PERSONALIZED PROMPT · EXAMPLE</VisualLabel><InterviewVisual><small>TECHNICAL · FRONTEND</small><p>How would you investigate a slow interaction in a React interface?</p></InterviewVisual></>;
  }
  if (type === "evaluation") {
    return <><VisualLabel>ANSWER REPORT · SAMPLE STRUCTURE</VisualLabel><EvaluationLines><EvaluationLine><FiCheck size={13} /> Relevance to the question</EvaluationLine><EvaluationLine><FiCheck size={13} /> Reasoning and supporting examples</EvaluationLine><EvaluationLine><FiCheck size={13} /> Clarity and completeness</EvaluationLine></EvaluationLines></>;
  }
  if (type === "mentor") {
    return <><VisualLabel>MENTOR CHAT · EXAMPLE EXCHANGE</VisualLabel><ChatPreview><ChatLine>How can I explain a project challenge clearly?</ChatLine><ChatLine $reply>Frame the problem, your decision, and what changed because of your work.</ChatLine></ChatPreview></>;
  }
  return <><VisualLabel>LEARNING PLAN · EXAMPLE TASKS</VisualLabel><RoadmapRows><RoadmapRow><span>01</span><span>Review one role-relevant concept</span><small>Study</small></RoadmapRow><RoadmapRow><span>02</span><span>Practice explaining it with an example</span><small>Practice</small></RoadmapRow><RoadmapRow><span>03</span><span>Reflect on your next interview answer</span><small>Apply</small></RoadmapRow></RoadmapRows></>;
}

export function FeaturesSection() {
  return (
    <SectionRoot id="platform" $surface>
      <Container>
        <ScrollReveal>
          <SectionHeader>
            <SectionEyebrow>ONE PLATFORM, SIX CAPABILITIES</SectionEyebrow>
            <h2>Everything connects back to the candidate.</h2>
            <p>Each feature adds useful context to the next—from reviewing evidence to choosing a better next practice step.</p>
          </SectionHeader>
        </ScrollReveal>
        <FeatureList>
          {featureItems.map(({ icon: Icon, eyebrow, title, description, preview }, index) => (
            <ScrollReveal key={title} delay={index * 0.04} amount={0.12}>
              <FeatureBand $reverse={index % 2 === 1}>
                <FeatureText>
                  <FeatureIcon><Icon aria-hidden="true" size={17} /></FeatureIcon>
                  <SectionEyebrow>{eyebrow}</SectionEyebrow>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </FeatureText>
                <FeatureVisual role="group" aria-label={`${title} illustrative interface preview`}>
                  <FeaturePreview type={preview} />
                </FeatureVisual>
              </FeatureBand>
            </ScrollReveal>
          ))}
        </FeatureList>
      </Container>
    </SectionRoot>
  );
}

const InterviewLayout = styled.div`
  display:grid;
  grid-template-columns:minmax(0,1.3fr) minmax(240px,.7fr);
  gap:18px;
  @media(max-width:760px){grid-template-columns:1fr}
`;
const InterviewShell = styled.div`
  overflow:hidden;
  border:1px solid var(--border);
  border-radius:14px;
  background:var(--sidebar);
`;
const InterviewTop = styled.div`
  min-height:54px;
  padding:0 17px;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
  border-bottom:1px solid var(--border);
`;
const InterviewBrand = styled.div`
  display:flex;
  align-items:center;
  gap:9px;
  font-size:11px;
  font-weight:650;
  svg{color:var(--primary)}
`;
const PreviewFlag = styled.span`
  padding:5px 8px;
  border:1px solid var(--border);
  border-radius:99px;
  color:var(--secondary-text);
  font-size:8px;
  letter-spacing:.6px;
`;
const InterviewContent = styled.div`padding:22px;`;
const InterviewMeta = styled.div`display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;`;
const CategoryTabs = styled.div`display:flex;gap:7px;`;
const CategoryTab = styled.button`
  padding:7px 10px;
  border:1px solid ${({ $active }) => ($active ? "#8B7CFF65" : "var(--border)")};
  border-radius:7px;
  color:${({ $active }) => ($active ? "var(--text)" : "var(--secondary-text)")};
  background:${({ $active }) => ($active ? "#8B7CFF1D" : "var(--elevated)")};
  font-size:9px;
  &:hover{border-color:#8B7CFF75;color:var(--text)}
`;
const InterviewFlow = styled.div`display:flex;gap:6px;flex-wrap:wrap;`;
const FlowStep = styled.span`
  padding:5px 7px;
  border-radius:6px;
  color:${({ $active }) => ($active ? "var(--teal)" : "var(--secondary-text)")};
  background:${({ $active }) => ($active ? "#63D9C415" : "transparent")};
  font-size:8px;
`;
const AnswerField = styled.textarea`
  width:100%;
  min-height:100px;
  margin-top:12px;
  padding:12px;
  resize:vertical;
  border:1px solid var(--border);
  border-radius:9px;
  color:var(--text);
  background:var(--elevated);
  font:inherit;
  font-size:11px;
  line-height:1.6;
  &:focus{border-color:var(--primary);outline:2px solid #8B7CFF35;outline-offset:1px}
`;
const EvaluationPanel = styled.aside`
  padding:20px;
  border:1px solid var(--border);
  border-radius:14px;
  background:var(--surface);
  h3{margin:9px 0;font-size:16px;line-height:1.4}
  p{margin:0;color:var(--secondary-text);font-size:11px;line-height:1.65}
`;
const EvaluationDetails = styled.ul`
  display:grid;
  gap:10px;
  margin:18px 0 0;
  padding:0;
  list-style:none;
  li{display:flex;gap:8px;align-items:flex-start;color:var(--secondary-text);font-size:10px;line-height:1.5}
  svg{flex:none;color:var(--teal)}
`;
const AvatarNote = styled.p`
  max-width:850px;
  margin:18px auto 0;
  color:var(--secondary-text);
  font-size:10px;
  line-height:1.6;
  text-align:center;
  strong{color:var(--text)}
`;
const PreviewCta = styled(Button)`margin-top:16px;`;
const exampleQuestions = {
  technical: {
    category: "TECHNICAL · FRONTEND DEVELOPER",
    prompt: "How would you investigate a slow interaction in a React interface?",
  },
  behavioral: {
    category: "BEHAVIORAL · COLLABORATION",
    prompt: "Tell me about a time you had to adapt after receiving critical feedback.",
  },
};

export function InterviewPreviewSection() {
  const [category, setCategory] = useState("technical");
  const [draft, setDraft] = useState("");
  const reduceMotion = useReducedMotion();
  const currentQuestion = exampleQuestions[category];

  return (
    <SectionRoot id="interview-preview">
      <Container>
        <ScrollReveal>
          <SectionHeader>
            <SectionEyebrow>TRY THE INTERVIEW FLOW</SectionEyebrow>
            <h2>Experience an interview that adapts to you.</h2>
            <p>Switch between sample question types and try the answer field. This preview stays in your browser; it does not send an answer to AI or produce a score.</p>
          </SectionHeader>
        </ScrollReveal>
        <ScrollReveal>
          <InterviewLayout>
            <InterviewShell>
              <InterviewTop>
                <InterviewBrand><FiZap aria-hidden="true" /> Interview room preview</InterviewBrand>
                <PreviewFlag>LOCAL SAMPLE · NOT A LIVE SESSION</PreviewFlag>
              </InterviewTop>
              <InterviewContent>
                <InterviewMeta>
                  <CategoryTabs aria-label="Choose a sample interview question">
                    <CategoryTab type="button" $active={category === "technical"} aria-pressed={category === "technical"} onClick={() => setCategory("technical")}>Technical</CategoryTab>
                    <CategoryTab type="button" $active={category === "behavioral"} aria-pressed={category === "behavioral"} onClick={() => setCategory("behavioral")}>Behavioral</CategoryTab>
                  </CategoryTabs>
                  <InterviewFlow aria-label="Interview flow preview">
                    <FlowStep $active>Question</FlowStep><FlowStep>Answer</FlowStep><FlowStep>Feedback</FlowStep>
                  </InterviewFlow>
                </InterviewMeta>
                <AnimatePresence mode="wait" initial={false}>
                  <AnimateQuestion key={category} category={category} question={currentQuestion.prompt} reduceMotion={reduceMotion} label={currentQuestion.category} />
                </AnimatePresence>
                <AnswerField aria-label="Try a sample answer" placeholder="Type a practice answer here. It stays in this preview and is not submitted." value={draft} onChange={(event) => setDraft(event.target.value)} />
              </InterviewContent>
            </InterviewShell>
            <EvaluationPanel>
              <SectionEyebrow>WHAT THE REPORT COVERS</SectionEyebrow>
              <h3>Feedback should tell you what to do next.</h3>
              <p>A real completed interview can include answer-level notes and a performance summary. This panel describes the report structure; it is not a generated evaluation.</p>
              <EvaluationDetails>
                <li><FiCheckCircle aria-hidden="true" size={14} /> Relevance and technical accuracy</li>
                <li><FiCheckCircle aria-hidden="true" size={14} /> Reasoning, examples, and completeness</li>
                <li><FiCheckCircle aria-hidden="true" size={14} /> Communication and recommended practice</li>
              </EvaluationDetails>
              <PreviewCta as={Link} to="/register">Start a real interview <FiArrowRight aria-hidden="true" /></PreviewCta>
            </EvaluationPanel>
          </InterviewLayout>
        </ScrollReveal>
        <AvatarNote><strong>Optional avatar:</strong> Beyond Presence is not integrated in this build. The current mock interview experience is text-based.</AvatarNote>
      </Container>
    </SectionRoot>
  );
}

function AnimateQuestion({ category, question, label, reduceMotion }) {
  return (
    <AnimateQuestionFrame
      key={category}
      initial={reduceMotion ? false : { opacity: 0, y: 7, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduceMotion ? undefined : { opacity: 0, y: -4, scale: 0.99 }}
      transition={{ duration: reduceMotion ? 0 : 0.2, ease: "easeOut" }}
    >
      <QuestionPanelLabel>{label}</QuestionPanelLabel>
      <QuestionPanelText>{question}</QuestionPanelText>
    </AnimateQuestionFrame>
  );
}

const AnimateQuestionFrame = styled(motion.div)``;
const QuestionPanelLabel = styled.span`color:var(--teal);font-size:8px;font-weight:750;letter-spacing:.7px;`;
const QuestionPanelText = styled.h3`margin:8px 0 0;font-size:clamp(16px,2vw,20px);line-height:1.45;`;

const TechGrid = styled.div`
  display:grid;
  grid-template-columns:repeat(5,minmax(0,1fr));
  gap:10px;
  @media(max-width:850px){grid-template-columns:repeat(3,minmax(0,1fr))}
  @media(max-width:560px){grid-template-columns:1fr 1fr}
`;
const TechItem = styled.article`
  min-height:146px;
  padding:16px;
  border:1px solid var(--border);
  border-radius:11px;
  background:var(--surface);
  svg{color:var(--primary)}
  h3{margin:14px 0 6px;font-size:13px}
  p{margin:0;color:var(--secondary-text);font-size:10px;line-height:1.55}
`;
const TechFootnote = styled.p`
  max-width:850px;
  margin:18px 0 0;
  color:var(--secondary-text);
  font-size:10px;
  line-height:1.6;
`;
const technology = [
  [FiCode, "React + Vite", "Responsive, route-based candidate experience."],
  [FiZap, "Node.js + Express", "Validated API routes and interview workflows."],
  [FiDatabase, "MongoDB", "User-scoped profiles, practice history, and reports."],
  [FiMessageCircle, "Groq", "Backend AI integration for coaching and evaluation; requires a server API key."],
  [FiUser, "Beyond Presence", "Optional avatar provider; not integrated in this build."],
];

export function TechnologySection() {
  return (
    <SectionRoot id="technology" $surface>
      <Container>
        <ScrollReveal>
          <SectionHeader>
            <SectionEyebrow>BUILT AS A FULL-STACK PRODUCT</SectionEyebrow>
            <h2>AI features with a real application behind them.</h2>
            <p>The platform connects a React client to an Express API, user-scoped MongoDB persistence, and optional server-side AI services.</p>
          </SectionHeader>
        </ScrollReveal>
        <TechGrid>
          {technology.map(([Icon, name, description], index) => (
            <ScrollReveal key={name} delay={index * 0.045} amount={0.12}>
              <TechItem>
                <Icon aria-hidden="true" size={18} />
                <h3>{name}</h3>
                <p>{description}</p>
              </TechItem>
            </ScrollReveal>
          ))}
        </TechGrid>
        <TechFootnote>MongoDB and Groq features require server-side credentials. API keys remain on the backend; an optional provider is not presented as active until integrated and configured.</TechFootnote>
      </Container>
    </SectionRoot>
  );
}

const FinalPanel = styled.div`
  padding: clamp(28px, 6vw, 58px);
  border:1px solid #8B7CFF40;
  border-radius:17px;
  background:var(--surface);
  text-align:center;
  h2{max-width:760px;margin:0 auto 12px;font-size:clamp(29px,4.2vw,45px);line-height:1.1;letter-spacing:-1.6px}
  p{max-width:650px;margin:0 auto 22px;color:var(--secondary-text);font-size:14px;line-height:1.7}
`;
const FinalCTAButton = styled(Button)`min-height:46px;padding:0 18px;`;

export function FinalCTASection() {
  return (
    <SectionRoot>
      <Container>
        <ScrollReveal>
          <FinalPanel>
            <SectionEyebrow>YOUR NEXT STEP STARTS HERE</SectionEyebrow>
            <h2>Your next interview deserves better preparation.</h2>
            <p>Analyze your skills, practice with AI, understand your weaknesses, and build a roadmap toward your dream role.</p>
            <FinalCTAButton as={Link} to="/register">Start Preparing for Free <FiArrowUpRight aria-hidden="true" /></FinalCTAButton>
          </FinalPanel>
        </ScrollReveal>
      </Container>
    </SectionRoot>
  );
}
