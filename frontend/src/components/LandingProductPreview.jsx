import { motion, useReducedMotion } from "framer-motion";
import styled from "styled-components";
import { FiActivity, FiArrowUpRight, FiCheck, FiFileText, FiMessageCircle, FiTarget } from "react-icons/fi";

const PreviewStage = styled.div`
  position: relative;
  min-width: 0;
  perspective: 1300px;
`;
const PreviewWindow = styled(motion.section)`
  overflow: hidden;
  border: 1px solid #343C4D;
  border-radius: 17px;
  background: #0D1017;
  box-shadow: 0 34px 80px #00000052, 0 2px 6px #00000045;
`;
const WindowBar = styled.div`
  min-height: 53px;
  padding: 0 17px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border-bottom: 1px solid var(--border);
  background: #10141D;
`;
const WindowIdentity = styled.div`
  display: flex;
  align-items: center;
  gap: 9px;
  strong { display: block; font-size: 11px; }
  small { display: block; margin-top: 3px; color: var(--secondary-text); font-size: 9px; }
`;
const WindowIcon = styled.span`
  width: 27px;
  height: 27px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  color: var(--primary);
  background: #8B7CFF1F;
`;
const PreviewMode = styled.span`
  padding: 5px 8px;
  border: 1px solid var(--border);
  border-radius: 99px;
  color: var(--secondary-text);
  font-size: 8px;
  letter-spacing: .5px;
`;
const PreviewBody = styled.div`padding:19px;`;
const PreviewHeading = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
  h2 { margin: 4px 0 0; font-size: clamp(16px, 2vw, 21px); letter-spacing: -.5px; }
  @media (max-width: 480px) { align-items:flex-start; flex-direction:column; }
`;
const PreviewEyebrow = styled.span`
  display: block;
  color: var(--teal);
  font-size: 8px;
  font-weight: 750;
  letter-spacing: .9px;
  text-transform: uppercase;
`;
const RolePill = styled.span`
  padding: 6px 9px;
  border: 1px solid #8B7CFF35;
  border-radius: 99px;
  color: #B8ACFF;
  background: #8B7CFF14;
  font-size: 9px;
`;
const PreviewGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  @media (max-width: 500px) { grid-template-columns: 1fr; }
`;
const MiniPanel = styled.div`
  min-width: 0;
  padding: 13px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--surface);
`;
const PanelHeading = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
  h3 { margin: 0; font-size: 10px; font-weight: 650; }
`;
const TinyLabel = styled.span`color:var(--secondary-text);font-size:8px;line-height:1.4;text-align:right;`;
const ReadinessRow = styled.div`display:flex;align-items:center;gap:12px;`;
const ScoreRing = styled.div`
  width: 49px;
  height: 49px;
  flex: none;
  display: grid;
  place-items: center;
  border: 4px solid #252C3A;
  border-right-color: var(--primary);
  border-radius: 50%;
  color: var(--text);
  font-size: 15px;
  font-weight: 700;
`;
const ReadinessCopy = styled.div`
  strong { display:block;font-size:10px; }
  p { margin:4px 0 0;color:var(--secondary-text);font-size:8px;line-height:1.45; }
`;
const SkillList = styled.div`display:flex;flex-wrap:wrap;gap:6px;`;
const SkillChip = styled.span`
  padding: 5px 7px;
  border: 1px solid var(--border);
  border-radius: 6px;
  color: var(--text);
  background: var(--elevated);
  font-size: 8px;
`;
const ResumeState = styled.div`
  display:flex;
  align-items:center;
  gap:8px;
  color:var(--secondary-text);
  font-size:9px;
  svg { color:var(--primary); }
`;
const StateDot = styled.span`
  width: 7px;
  height: 7px;
  border: 1px solid #697387;
  border-radius: 50%;
`;
const ChartPlaceholder = styled.div`
  height: 40px;
  display: grid;
  grid-template-rows: repeat(3, 1fr);
  margin: 4px 0 6px;
  border-bottom: 1px solid var(--border);
  span { border-top: 1px solid #252C3A; }
`;
const ChartLegend = styled.div`
  display:flex;
  justify-content:space-between;
  gap:8px;
  color:var(--secondary-text);
  font-size:7px;
`;
const MentorSnippet = styled.div`
  display:grid;
  gap:6px;
  p {
    max-width: 96%;
    margin:0;
    padding:7px 8px;
    border-radius:7px;
    color:var(--secondary-text);
    background:var(--elevated);
    font-size:8px;
    line-height:1.45;
  }
  p:last-child { justify-self:end;color:var(--text);background:#51478F; }
`;
const NextList = styled.ul`
  display:grid;
  gap:7px;
  margin:0;
  padding:0;
  list-style:none;
  li { display:flex;align-items:center;gap:7px;color:var(--secondary-text);font-size:8px; }
  svg { color:var(--teal); }
`;
const Toast = styled(motion.div)`
  position:absolute;
  z-index:2;
  display:flex;
  align-items:center;
  gap:9px;
  min-width:180px;
  padding:10px 12px;
  border:1px solid #343C4D;
  border-radius:10px;
  background:var(--elevated);
  box-shadow:0 12px 30px #0000004a;
  svg { flex:none;color:var(--teal); }
  strong { display:block;font-size:9px; }
  small { display:block;margin-top:3px;color:var(--secondary-text);font-size:8px; }
  @media (max-width: 900px) { display:none; }
`;
const ResumeToast = styled(Toast)`top:13%;right:-30px;`;
const SkillToast = styled(Toast)`bottom:29%;left:-35px;`;
const FeedbackToast = styled(Toast)`right:9%;bottom:-19px;`;

export default function LandingProductPreview() {
  const reduceMotion = useReducedMotion();
  const floatTransition = { duration: 6, repeat: Infinity, ease: "easeInOut" };

  return (
    <PreviewStage role="group" aria-label="Illustrative InterviewIQ product dashboard preview">
      <PreviewWindow
        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={reduceMotion ? undefined : { y: -3, rotateX: 0.5 }}
        transition={{ duration: reduceMotion ? 0 : 0.32, delay: reduceMotion ? 0 : 0.12, ease: "easeOut" }}
      >
        <WindowBar>
          <WindowIdentity><WindowIcon>✦</WindowIcon><div><strong>InterviewIQ</strong><small>Candidate workspace · product preview</small></div></WindowIdentity>
          <PreviewMode>ILLUSTRATIVE</PreviewMode>
        </WindowBar>
        <PreviewBody>
          <PreviewHeading>
            <div><PreviewEyebrow>YOUR PREPARATION OVERVIEW</PreviewEyebrow><h2>Build your interview baseline</h2></div>
            <RolePill>Frontend Developer</RolePill>
          </PreviewHeading>
          <PreviewGrid>
            <MiniPanel>
              <PanelHeading><h3>Readiness snapshot</h3><TinyLabel>After your first interview</TinyLabel></PanelHeading>
              <ReadinessRow><ScoreRing aria-label="Score not available yet">—</ScoreRing><ReadinessCopy><strong>Your score starts here</strong><p>Complete a mock interview to get a real baseline.</p></ReadinessCopy></ReadinessRow>
            </MiniPanel>
            <MiniPanel>
              <PanelHeading><h3>Technical skills</h3><TinyLabel>Sample profile</TinyLabel></PanelHeading>
              <SkillList><SkillChip>React</SkillChip><SkillChip>JavaScript</SkillChip><SkillChip>HTML &amp; CSS</SkillChip></SkillList>
            </MiniPanel>
            <MiniPanel>
              <PanelHeading><h3>Resume analysis</h3><TinyLabel>Candidate workspace</TinyLabel></PanelHeading>
              <ResumeState><FiFileText aria-hidden="true" /><StateDot /> Waiting for your PDF</ResumeState>
              <TinyLabel>Experience, projects, and skills are reviewed after upload.</TinyLabel>
            </MiniPanel>
            <MiniPanel>
              <PanelHeading><h3>Interview performance</h3><TinyLabel>Report preview</TinyLabel></PanelHeading>
              <ChartPlaceholder aria-hidden="true"><span /><span /><span /></ChartPlaceholder>
              <ChartLegend><span>Technical</span><span>Behavioral</span><span>Communication</span></ChartLegend>
            </MiniPanel>
            <MiniPanel>
              <PanelHeading><h3>AI mentor</h3><TinyLabel>Example exchange</TinyLabel></PanelHeading>
              <MentorSnippet><p>How can I make my project explanation clearer?</p><p>Start with the problem, then describe your decisions and outcome.</p></MentorSnippet>
            </MiniPanel>
            <MiniPanel>
              <PanelHeading><h3>Next steps</h3><TinyLabel>Personalized after analysis</TinyLabel></PanelHeading>
              <NextList><li><FiCheck aria-hidden="true" /> Complete your profile</li><li><FiCheck aria-hidden="true" /> Add your resume</li><li><FiCheck aria-hidden="true" /> Practice your first interview</li></NextList>
            </MiniPanel>
          </PreviewGrid>
        </PreviewBody>
      </PreviewWindow>
      <ResumeToast
        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
        animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: [0, -4, 0] }}
        transition={reduceMotion ? { duration: 0 } : { ...floatTransition, delay: 0.25 }}
      ><FiFileText aria-hidden="true" /><div><strong>Resume insights</strong><small>Experience signals after upload</small></div></ResumeToast>
      <SkillToast
        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
        animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: [0, 4, 0] }}
        transition={reduceMotion ? { duration: 0 } : { ...floatTransition, delay: 0.8 }}
      ><FiTarget aria-hidden="true" /><div><strong>Role skill comparison</strong><small>Gaps and priorities from your profile</small></div></SkillToast>
      <FeedbackToast
        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
        animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: [0, -3, 0] }}
        transition={reduceMotion ? { duration: 0 } : { ...floatTransition, delay: 1.2 }}
      ><FiActivity aria-hidden="true" /><div><strong>Interview feedback</strong><small>Answer notes and next steps</small></div></FeedbackToast>
      <span className="sr-only">The dashboard preview uses illustrative labels and contains no candidate results or scores.</span>
    </PreviewStage>
  );
}
