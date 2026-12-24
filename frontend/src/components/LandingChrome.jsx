import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import styled from "styled-components";
import { FiArrowRight, FiMenu, FiPlay, FiX } from "react-icons/fi";
import { Button } from "./ui.jsx";

const Header = styled.header`
  position: sticky;
  top: 0;
  z-index: 30;
  border-bottom: 1px solid var(--border);
  background: var(--bg);
`;
const HeaderInner = styled.div`
  width: min(1200px, calc(100% - 64px));
  height: 74px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  @media (max-width: 700px) { width: calc(100% - 36px); height: 66px; }
`;
const Brand = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: var(--text);
  text-decoration: none;
  font-size: 19px;
  font-weight: 780;
  letter-spacing: -.7px;
`;
const BrandName = styled.span`color:var(--text);span{color:var(--primary)}`;
const BrandMark = styled.span`
  width: 33px;
  height: 33px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  color: #100E1B;
  background: var(--primary);
  font-size: 16px;
`;
const DesktopNav = styled.nav`
  display: flex;
  align-items: center;
  gap: 27px;
  @media (max-width: 900px) { gap: 16px; }
  @media (max-width: 700px) { display: none; }
`;
const NavAnchor = styled.a`
  position: relative;
  padding: 10px 0;
  color: var(--secondary-text);
  text-decoration: none;
  font-size: 12px;
  transition: color .18s ease;
  &::after {
    content: "";
    position: absolute;
    right: 0;
    bottom: 3px;
    left: 0;
    height: 1px;
    background: var(--primary);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform .2s ease;
  }
  &:hover, &:focus-visible { color: var(--text); }
  &:hover::after, &:focus-visible::after { transform: scaleX(1); }
`;
const HeaderActions = styled.div`display:flex;align-items:center;gap:17px;`;
const LoginLink = styled(Link)`
  color: var(--secondary-text);
  text-decoration: none;
  font-size: 12px;
  &:hover { color: var(--text); }
  @media (max-width: 700px) { display: none; }
`;
const HeaderCTA = styled(Button)`
  min-height: 38px;
  padding: 0 13px;
  font-size: 11px;
  @media (max-width: 420px) { display: none; }
`;
const HeaderDemo = styled(Button)`
  min-height:38px;
  padding:0 12px;
  border-color:#51478F;
  background:#8B7CFF18;
  font-size:11px;
  @media(max-width:700px){display:none}
`;
const MenuToggle = styled.button`
  display: none;
  width: 40px;
  height: 40px;
  place-items: center;
  border: 1px solid var(--border);
  border-radius: 9px;
  color: var(--text);
  background: var(--surface);
  font-size: 17px;
  @media (max-width: 700px) { display: grid; }
`;
const MobileNav = styled(motion.nav)`
  position: absolute;
  top: calc(100% + 1px);
  right: 0;
  left: 0;
  padding: 12px 18px 18px;
  display: grid;
  gap: 4px;
  border-bottom: 1px solid var(--border);
  background: var(--sidebar);
  box-shadow: 0 18px 28px #00000038;
`;
const MobileAnchor = styled.a`
  padding: 12px 10px;
  border-radius: 8px;
  color: var(--secondary-text);
  text-decoration: none;
  font-size: 13px;
  &:hover, &:focus-visible { color: var(--text); background: var(--elevated); }
`;
const MobileLogin = styled(Link)`
  padding: 12px 10px;
  color: var(--primary);
  text-decoration: none;
  font-size: 13px;
`;
const MobileDemo = styled(Link)`
  display:flex;
  align-items:center;
  gap:9px;
  padding:12px 10px;
  border:1px solid #51478F;
  border-radius:8px;
  color:var(--text);
  background:#8B7CFF18;
  text-decoration:none;
  font-size:13px;
  font-weight:650;
`;
const SkipLink = styled.a`
  position: absolute;
  z-index: 50;
  top: 8px;
  left: 8px;
  padding: 10px 14px;
  border-radius: 8px;
  color: #100E1B;
  background: var(--teal);
  transform: translateY(-160%);
  &:focus { transform: translateY(0); }
`;
const FooterRoot = styled.footer`
  border-top: 1px solid var(--border);
  background: var(--sidebar);
`;
const FooterInner = styled.div`
  width: min(1200px, calc(100% - 64px));
  min-height: 94px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  color: var(--secondary-text);
  font-size: 11px;
  @media (max-width: 700px) {
    width: calc(100% - 36px);
    min-height: 120px;
    align-items: flex-start;
    justify-content: center;
    flex-direction: column;
    gap: 12px;
  }
`;
const FooterLinks = styled.nav`display:flex;gap:18px;`;
const FooterLink = styled(Link)`
  color: var(--secondary-text);
  text-decoration: none;
  &:hover { color: var(--text); }
`;

const links = [
  ["#platform", "Platform"],
  ["#workflow", "How it works"],
  ["#interview-preview", "Interview preview"],
  ["#technology", "Technology"],
];

export function LandingNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!menuOpen) return undefined;
    function closeOnEscape(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <>
      <SkipLink href="#main-content">Skip to content</SkipLink>
      <Header>
        <HeaderInner>
          <Brand to="/" aria-label="InterviewIQ home" onClick={closeMenu}>
            <BrandMark aria-hidden="true">✦</BrandMark><BrandName>Interview<span>IQ</span></BrandName>
          </Brand>
          <DesktopNav aria-label="Main navigation">
            {links.map(([href, label]) => <NavAnchor href={href} key={href}>{label}</NavAnchor>)}
          </DesktopNav>
          <HeaderActions>
            <LoginLink to="/login">Login</LoginLink>
            <HeaderDemo as={Link} to="/demo" $secondary><FiPlay aria-hidden="true" /> Try InterviewIQ</HeaderDemo>
            <HeaderCTA as={Link} to="/register">Get Started <FiArrowRight aria-hidden="true" /></HeaderCTA>
            <MenuToggle
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMenuOpen((open) => !open)}
            >{menuOpen ? <FiX /> : <FiMenu />}</MenuToggle>
          </HeaderActions>
        </HeaderInner>
        <AnimatePresence initial={false}>
          {menuOpen && (
            <MobileNav
              id="mobile-navigation"
              aria-label="Mobile navigation"
              initial={reduceMotion ? false : { opacity: 0, y: -7 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -5 }}
              transition={{ duration: reduceMotion ? 0 : 0.18, ease: "easeOut" }}
            >
              {links.map(([href, label]) => <MobileAnchor href={href} key={href} onClick={closeMenu}>{label}</MobileAnchor>)}
              <MobileDemo to="/demo" onClick={closeMenu}><FiPlay aria-hidden="true" /> Try InterviewIQ</MobileDemo>
              <MobileLogin to="/login" onClick={closeMenu}>Login</MobileLogin>
              <Button as={Link} to="/register" onClick={closeMenu}>Get Started <FiArrowRight aria-hidden="true" /></Button>
            </MobileNav>
          )}
        </AnimatePresence>
      </Header>
    </>
  );
}

export function LandingFooter() {
  return (
    <FooterRoot>
      <FooterInner>
        <Brand to="/" aria-label="InterviewIQ home">
          <BrandMark aria-hidden="true">✦</BrandMark><BrandName>Interview<span>IQ</span></BrandName>
        </Brand>
        <span>Prepare Smarter. Practice Better. Become Job-Ready.</span>
        <FooterLinks aria-label="Account links">
          <FooterLink to="/login">Login</FooterLink>
          <FooterLink to="/register">Create account</FooterLink>
        </FooterLinks>
      </FooterInner>
    </FooterRoot>
  );
}
