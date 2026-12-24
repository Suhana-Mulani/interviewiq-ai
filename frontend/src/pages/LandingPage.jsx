import { Fragment } from "react";
import styled from "styled-components";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { FiArrowRight, FiCheckCircle } from "react-icons/fi";
import { Button } from "../components/ui.jsx";
import LandingProductPreview from "../components/LandingProductPreview.jsx";
import { LandingFooter, LandingNavbar } from "../components/LandingChrome.jsx";
import {
  FeaturesSection,
  FinalCTASection,
  InterviewPreviewSection,
  ProblemSection,
  TechnologySection,
  WorkflowSection,
} from "../components/LandingSections.jsx";

const PageRoot = styled.div`
  min-height: 100vh;
  overflow: clip;
  color: var(--text);
  background: var(--bg);
`;
const Main = styled.main``;
const Hero = styled.section`
  width: min(1200px, calc(100% - 64px));
  min-height: 690px;
  margin: 0 auto;
  padding: clamp(62px, 8vw, 104px) 0 86px;
  display: grid;
  grid-template-columns: minmax(0, .98fr) minmax(0, 1.02fr);
  align-items: center;
  gap: clamp(30px, 4vw, 48px);
  @media(max-width:900px){
    min-height:0;
    grid-template-columns:1fr;
    padding:64px 0 78px;
  }
  @media(max-width:700px){width:calc(100% - 36px);padding:51px 0 62px;gap:40px}
`;
const HeroCopy = styled.div`max-width:560px;`;
const HeroLabel = styled.div`
  width:fit-content;
  margin-bottom:21px;
  padding:8px 11px;
  border:1px solid var(--border);
  border-radius:7px;
  color:var(--teal);
  background:var(--surface);
  font-size:9px;
  font-weight:750;
  letter-spacing:1px;
  line-height:1.4;
  @media(max-width:500px){font-size:8px;letter-spacing:.65px}
`;
const HeroTitle = styled.h1`
  margin:0;
  color:var(--text);
  font-size:clamp(39px,5.1vw,64px);
  line-height:1.03;
  letter-spacing:-3.5px;
  @media(max-width:600px){font-size:clamp(37px,10vw,50px);letter-spacing:-2.5px}
`;
const WordLines = styled(motion.span)`display:block;`;
const WordLine = styled.span`display:block;`;
const Word = styled(motion.span)`
  display:inline-block;
  &:last-child span{color:var(--primary)}
`;
const HeroDescription = styled.p`
  max-width:540px;
  margin:22px 0 0;
  color:var(--secondary-text);
  font-size:15px;
  line-height:1.75;
  @media(max-width:600px){font-size:14px}
`;
const HeroButtons = styled.div`
  display:flex;
  align-items:center;
  gap:11px;
  flex-wrap:wrap;
  margin-top:25px;
  a{min-height:46px;padding:0 16px}
`;
const ExploreLink = styled(Button)`
  border-color:transparent;
  color:var(--secondary-text);
  background:transparent;
  text-decoration:none;
  scroll-behavior:smooth;
`;
const TryDemoButton = styled(Button)`
  border-color:#51478F;
  color:var(--text);
  background:#8B7CFF18;
`;
const SupportLine = styled.p`
  display:flex;
  align-items:flex-start;
  gap:8px;
  margin:19px 0 0;
  color:var(--secondary-text);
  font-size:11px;
  line-height:1.55;
  svg{flex:none;margin-top:1px;color:var(--teal)}
`;
const ProductStage = styled.div`min-width:0;`;
const HeroAnimation = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.045, delayChildren: 0.04 } },
};
const WordAnimation = {
  hidden: { opacity: 0, y: 13 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.29, ease: [0.22, 1, 0.36, 1] } },
};
const headlineLines = ["Prepare Smarter.", "Interview Better.", "Become Job-Ready."];
const headlineText = "Prepare Smarter. Interview Better. Become Job-Ready.";

export default function LandingPage() {
  const reduceMotion = useReducedMotion();

  return (
    <PageRoot>
      <LandingNavbar />
      <Main id="main-content" tabIndex={-1}>
        <Hero>
          <HeroCopy>
            <HeroLabel>AI-POWERED INTERVIEW &amp; CAREER INTELLIGENCE PLATFORM</HeroLabel>
            <HeroTitle aria-label={headlineText}>
              <WordLines
                aria-hidden="true"
                initial={reduceMotion ? false : "hidden"}
                animate={reduceMotion ? undefined : "visible"}
                variants={HeroAnimation}
              >
                {headlineLines.map((line) => (
                  <WordLine key={line}>
                    {line.split(" ").map((word, index) => (
                      <Fragment key={word}>
                        {index > 0 ? " " : null}
                        <Word variants={WordAnimation}>
                          {word === "Job-Ready." ? <span>{word}</span> : word}
                        </Word>
                      </Fragment>
                    ))}
                  </WordLine>
                ))}
              </WordLines>
            </HeroTitle>
            <HeroDescription>
              An AI-powered interview preparation platform that analyzes your resume, identifies skill gaps, simulates realistic technical and behavioral interviews, and turns your performance into a personalized career roadmap.
            </HeroDescription>
            <HeroButtons>
              <Button as={Link} to="/register">Get Started <FiArrowRight aria-hidden="true" /></Button>
              <TryDemoButton as={Link} to="/demo" $secondary>Try InterviewIQ</TryDemoButton>
              <ExploreLink as="a" href="#workflow" $secondary>Explore How It Works</ExploreLink>
            </HeroButtons>
            <SupportLine><FiCheckCircle aria-hidden="true" /> From resume analysis to real-time interview feedback — everything you need to prepare with confidence.</SupportLine>
          </HeroCopy>
          <ProductStage>
            <LandingProductPreview />
          </ProductStage>
        </Hero>
        <ProblemSection />
        <WorkflowSection />
        <FeaturesSection />
        <InterviewPreviewSection />
        <TechnologySection />
        <FinalCTASection />
      </Main>
      <LandingFooter />
    </PageRoot>
  );
}
