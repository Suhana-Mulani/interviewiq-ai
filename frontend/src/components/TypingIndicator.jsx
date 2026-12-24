import styled from "styled-components";

const Status = styled.div`
  display: flex;
  align-items: center;
  gap: 9px;
  min-height: 45px;
  padding: 7px 10px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
`;

const Avatar = styled.span`
  width: 30px;
  height: 30px;
  display: grid;
  flex: none;
  place-items: center;
  border: 1px solid #8B7CFF40;
  border-radius: 50%;
  color: var(--primary);
  background: #8B7CFF1A;
  font-size: 11px;
  font-weight: 750;
`;

const Identity = styled.span`
  display: grid;
  gap: 2px;
  strong { color: var(--text); font-size: 10px; }
  small { color: var(--secondary-text); font-size: 9px; }
`;

const OnlineDot = styled.span`
  width: 7px;
  height: 7px;
  margin-left: auto;
  border-radius: 50%;
  background: var(--teal);
`;

const Dots = styled.span`
  display: flex;
  align-items: center;
  gap: 4px;
  margin-left: auto;

  span {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--teal);
    animation: typing-bounce 1s infinite ease-in-out;
  }

  span:nth-child(2) { animation-delay: 120ms; }
  span:nth-child(3) { animation-delay: 240ms; }

  @keyframes typing-bounce {
    0%, 60%, 100% { opacity: .45; transform: translateY(0); }
    30% { opacity: 1; transform: translateY(-4px); }
  }

  @media (prefers-reduced-motion: reduce) {
    span { animation: none; opacity: .7; }
  }
`;

export default function TypingIndicator({ name, initial = "I", typing = false }) {
  const avatarInitial = typeof initial === "string"
    ? initial.trim().charAt(0).toUpperCase() || "I"
    : "I";

  return (
    <Status
      role={typing ? "status" : undefined}
      aria-live={typing ? "polite" : undefined}
      aria-label={typing ? `${name} is typing` : undefined}
    >
      <Avatar aria-hidden="true">{avatarInitial}</Avatar>
      <Identity>
        <strong>{name}</strong>
        <small>{typing ? "typing…" : "InterviewIQ interviewer"}</small>
      </Identity>
      {typing ? <Dots aria-hidden="true"><span /><span /><span /></Dots> : <OnlineDot aria-hidden="true" />}
    </Status>
  );
}
