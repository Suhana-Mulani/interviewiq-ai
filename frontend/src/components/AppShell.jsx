import { useState } from "react";
import { NavLink, Navigate, Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import styled from "styled-components";
import {
  FiActivity,
  FiBookOpen,
  FiFileText,
  FiGrid,
  FiLogOut,
  FiMenu,
  FiMessageCircle,
  FiMic,
  FiTarget,
  FiSettings,
  FiX,
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext.jsx";
import { getErrorMessage } from "../services/api.js";

const Shell = styled.div`
  min-height: 100vh;
  display: grid;
  grid-template-columns: 248px minmax(0, 1fr);
  @media (max-width: 860px) { grid-template-columns: 1fr; }
`;
const Sidebar = styled.aside`
  position: sticky;
  top: 0;
  height: 100vh;
  padding: 22px 15px 15px;
  background: var(--sidebar);
  border-right: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  z-index: 20;
  @media (max-width: 860px) {
    position: fixed;
    left: ${({ $open }) => ($open ? "0" : "-280px")};
    width: 260px;
    transition: left .18s ease;
    box-shadow: ${({ $open }) => ($open ? "12px 0 36px #161c2b24" : "none")};
  }
`;
const Brand = styled(NavLink)`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 3px 8px 26px;
  text-decoration: none;
  font-size: 19px;
  font-weight: 800;
  letter-spacing: -.7px;
  span { color: var(--brand); }
`;
const Mark = styled.span`
  display: grid;
  place-items: center;
  width: 33px;
  height: 33px;
  border-radius: 10px;
  background: var(--brand);
  color: #100E1B;
  font-size: 16px;
`;
const NavTitle = styled.div`
  padding: 0 10px 9px;
  color: var(--secondary-text);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
`;
const Nav = styled.nav`
  display: grid;
  gap: 4px;
`;
const NavItem = styled(NavLink)`
  position: relative;
  min-height: 41px;
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 0 11px;
  border-radius: 8px;
  color: var(--secondary-text);
  text-decoration: none;
  font-size: 12px;
  font-weight: 500;
  &:hover { background: var(--elevated); color: var(--text); }
  &.active { color: var(--primary); background: #8B7CFF16; font-weight: 650; }
  svg { transition: transform .18s ease, color .18s ease; }
  &:hover svg { transform: translateX(1px); }
  &::before {
    content: "";
    position: absolute;
    left: 0;
    top: 9px;
    bottom: 9px;
    width: 3px;
    border-radius: 0 3px 3px 0;
    background: var(--brand);
    transform: scaleY(0);
    transition: transform .18s ease;
  }
  &.active::before { transform: scaleY(1); }
`;
const SidebarBottom = styled.div`
  margin-top: auto;
  border-top: 1px solid var(--line);
  padding: 13px 3px 0;
`;
const UserButton = styled.button`
  display: flex;
  gap: 10px;
  align-items: center;
  width: 100%;
  padding: 7px;
  border: 0;
  background: transparent;
  text-align: left;
`;
const Avatar = styled.span`
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  flex: none;
  border-radius: 50%;
  background: #8B7CFF1F;
  color: var(--primary);
  font-size: 10px;
  font-weight: 750;
`;
const UserText = styled.span`
  min-width: 0;
  display: grid;
  gap: 3px;
  strong { overflow: hidden; text-overflow: ellipsis; font-size: 11px; }
  small { color: var(--secondary-text); font-size: 10px; }
`;
const Main = styled.main`min-width: 0;`;
const Topbar = styled.header`
  height: 62px;
  padding: 0 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--sidebar);
  border-bottom: 1px solid var(--line);
  color: var(--secondary-text);
  font-size: 11px;
  @media (max-width: 860px) { padding: 0 18px; }
`;
const MenuButton = styled.button`
  display: none;
  border: 0;
  background: transparent;
  color: var(--ink);
  font-size: 19px;
  @media (max-width: 860px) { display: grid; place-items: center; }
`;
const TopbarLabel = styled.span`margin-left: auto;`;
const Content = styled.div`
  max-width: 1240px;
  margin: 0 auto;
  padding: 32px 36px 48px;
  @media (max-width: 860px) { padding: 24px 18px 36px; }
`;
const MobileOverlay = styled.button`
  display: none;
  @media (max-width: 860px) {
    display: ${({ $open }) => ($open ? "block" : "none")};
    position: fixed;
    inset: 0;
    z-index: 19;
    border: 0;
    background: #05070BBA;
    opacity: ${({ $open }) => ($open ? 1 : 0)};
    transition: opacity .18s ease;
  }
`;
const Logout = styled.button`
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  margin-top: 13px;
  padding: 9px 10px;
  border: 0;
  border-radius: 7px;
  color: var(--secondary-text);
  background: transparent;
  font-size: 11px;
  text-align: left;
  &:hover { background: #F1848415; color: var(--danger); }
`;
const LogoutError = styled.span`color: var(--danger);font-size:9px;`;

const items = [
  ["/app/dashboard", "Dashboard", FiGrid],
  ["/app/resume", "Resume", FiFileText],
  ["/app/skills", "Skill analysis", FiTarget],
  ["/app/mentor", "AI mentor", FiMessageCircle],
  ["/app/interviews/new", "Mock interview", FiMic],
  ["/app/roadmap", "Learning roadmap", FiBookOpen],
  ["/app/history", "Interview history", FiActivity],
  ["/app/settings", "Settings", FiSettings],
];

export default function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const { user, logout } = useAuth();
  const location = useLocation();
  const reduceMotion = useReducedMotion();
  const isOnboarding = location.pathname === "/app/onboarding";

  if (!user.onboardingCompleted && !isOnboarding) return <Navigate to="/app/onboarding" replace />;
  if (user.onboardingCompleted && isOnboarding) return <Navigate to="/app/dashboard" replace />;

  return (
    <Shell>
      <MobileOverlay $open={menuOpen} aria-label="Close navigation" onClick={() => setMenuOpen(false)} />
      <Sidebar $open={menuOpen}>
        <Brand to="/app/dashboard" onClick={() => setMenuOpen(false)}><Mark>✦</Mark> interview<span>iq</span></Brand>
        <NavTitle>WORKSPACE</NavTitle>
        <Nav aria-label="Workspace navigation">
          {items.map(([to, label, Icon]) => (
            <NavItem key={to} to={to} className={({ isActive }) => isActive ? "active" : ""} onClick={() => setMenuOpen(false)}>
              <Icon size={17} /> {label}
            </NavItem>
          ))}
        </Nav>
        <SidebarBottom>
          <UserButton as={NavLink} to="/app/settings" onClick={() => setMenuOpen(false)}>
            <Avatar>{user.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</Avatar>
            <UserText><strong>{user.name}</strong><small>{user.targetRole || "Set your target role"}</small></UserText>
          </UserButton>
          <Logout onClick={async () => {
            setLogoutError("");
            try { await logout(); } catch (error) { setLogoutError(getErrorMessage(error)); }
          }}><FiLogOut size={15} /> Sign out</Logout>
          {logoutError && <LogoutError role="alert">{logoutError}</LogoutError>}
        </SidebarBottom>
      </Sidebar>
      <Main>
        <Topbar>
          <MenuButton aria-label={menuOpen ? "Close menu" : "Open menu"} onClick={() => setMenuOpen((open) => !open)}>
            {menuOpen ? <FiX /> : <FiMenu />}
          </MenuButton>
          <TopbarLabel>Your next opportunity starts here</TopbarLabel>
        </Topbar>
        <Content>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.pathname}
              initial={reduceMotion ? false : { opacity: 0, y: 7 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: reduceMotion ? 0 : 0.18, ease: "easeOut" }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </Content>
      </Main>
    </Shell>
  );
}
