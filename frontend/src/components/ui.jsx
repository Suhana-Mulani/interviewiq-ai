import styled from "styled-components";
import { Link } from "react-router-dom";

export const Page = styled.div`display: grid; gap: 22px;`;
export const PageHeader = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 18px;
  margin-bottom: 4px;
  @media (max-width: 640px) { align-items: flex-start; flex-direction: column; }
`;
export const Eyebrow = styled.span`
  display: block;
  color: var(--teal);
  font-size: 10px;
  font-weight: 750;
  letter-spacing: 1.15px;
  text-transform: uppercase;
`;
export const Title = styled.h1`
  margin: 8px 0 7px;
  color: var(--ink);
  font-size: clamp(24px, 3vw, 32px);
  line-height: 1.13;
  letter-spacing: -1.15px;
`;
export const Subtitle = styled.p`
  max-width: 680px;
  margin: 0;
  color: var(--muted);
  font-size: 13px;
  line-height: 1.65;
`;
export const Card = styled.section`
  padding: 21px;
  border: 1px solid var(--line);
  border-radius: 13px;
  background: var(--surface);
  box-shadow: 0 10px 32px #00000012;
  transition: border-color .18s ease, background-color .18s ease, box-shadow .18s ease;
  &:hover { border-color: #353D50; box-shadow: 0 12px 36px #00000020; }
  @media (max-width: 640px) { padding: 16px; }
`;
export const Button = styled.button`
  min-height: 40px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  padding: 0 15px;
  border: 1px solid ${({ $secondary }) => ($secondary ? "var(--border)" : "var(--primary)")};
  border-radius: 8px;
  color: ${({ $secondary }) => ($secondary ? "var(--text)" : "#100E1B")};
  background: ${({ $secondary }) => ($secondary ? "var(--elevated)" : "var(--primary)")};
  font-size: 12px;
  font-weight: 650;
  text-decoration: none;
  transition: transform .15s ease, box-shadow .15s ease, background .15s ease;
  &:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 8px 20px #00000035; filter: brightness(1.08); }
  &:active:not(:disabled) { transform: translateY(0) scale(.98); }
  svg { transition: transform .18s ease; }
  &:hover:not(:disabled) svg { transform: translateX(2px); }
  &:disabled { cursor: not-allowed; opacity: .58; }
`;
export const TextLink = styled(Link)`
  color: var(--primary);
  font-size: 12px;
  font-weight: 650;
  text-decoration: none;
  &:hover { text-decoration: underline; }
`;
export const ErrorBanner = styled.div`
  padding: 11px 13px;
  border: 1px solid #65383D;
  border-radius: 8px;
  color: #F2A5A5;
  background: #211619;
  font-size: 12px;
  line-height: 1.5;
`;
export const SuccessBanner = styled.div`
  padding: 11px 13px;
  border: 1px solid #28534B;
  border-radius: 8px;
  color: var(--teal);
  background: #10211F;
  font-size: 12px;
`;
export const Field = styled.label`
  display: grid;
  gap: 7px;
  color: var(--text);
  font-size: 11px;
  font-weight: 650;
`;
export const Input = styled.input`
  width: 100%;
  min-height: 42px;
  padding: 0 11px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--elevated);
  color: var(--ink);
  font-size: 12px;
  &:focus { border-color: var(--primary); }
`;
export const TextArea = styled.textarea`
  width: 100%;
  min-height: 105px;
  resize: vertical;
  padding: 11px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--elevated);
  color: var(--ink);
  font-size: 12px;
  line-height: 1.55;
`;
export const Select = styled.select`
  width: 100%;
  min-height: 42px;
  padding: 0 11px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--elevated);
  color: var(--ink);
  font-size: 12px;
`;
export const FormError = styled.span`
  color: var(--danger);
  font-size: 10px;
  font-weight: 500;
`;
export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(${({ $columns = 2 }) => $columns}, minmax(0, 1fr));
  gap: ${({ $gap = 14 }) => `${$gap}px`};
  @media (max-width: 700px) { grid-template-columns: 1fr; }
`;
export const Muted = styled.p`color: var(--muted); font-size: 11px; line-height: 1.6;`;
export const PageActions = styled.div`display: flex; flex-wrap: wrap; gap: 9px; align-items: center;`;
