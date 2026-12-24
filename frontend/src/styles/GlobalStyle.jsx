import { createGlobalStyle } from "styled-components";

const GlobalStyle = createGlobalStyle`
  :root {
    font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    color-scheme: dark;
    color: #F1F3F8;
    background: #090B10;
    font-synthesis: none;
    text-rendering: optimizeLegibility;
    -webkit-font-smoothing: antialiased;
    --bg: #090B10;
    --sidebar: #0D1017;
    --surface: #121722;
    --elevated: #171E2B;
    --primary: #8B7CFF;
    --teal: #63D9C4;
    --text: #F1F3F8;
    --secondary-text: #929BAE;
    --border: #252C3A;
    --ink: var(--text);
    --muted: var(--secondary-text);
    --line: var(--border);
    --brand: var(--primary);
    --danger: #F18484;
    --success: var(--teal);
  }
  * { box-sizing: border-box; }
  html { min-width: 320px; background: var(--bg); scroll-behavior: smooth; scroll-padding-top: 82px; }
  body { margin: 0; min-width: 320px; min-height: 100vh; color: var(--text); background: var(--bg); }
  button, input, textarea, select { font: inherit; }
  button, a { -webkit-tap-highlight-color: transparent; }
  button, a, [role="button"] { transition: color .18s ease, background-color .18s ease, border-color .18s ease; }
  button { cursor: pointer; }
  button:focus-visible, a:focus-visible, input:focus-visible, textarea:focus-visible, select:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 3px;
  }
  a { color: inherit; }
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
  input, textarea, select { color-scheme: dark; }
  input::placeholder, textarea::placeholder { color: #697387; opacity: 1; }
  option { color: var(--text); background: var(--elevated); }
  ::selection { color: var(--text); background: #51478F; }
  ::-webkit-scrollbar { width: 10px; height: 10px; }
  ::-webkit-scrollbar-track { background: var(--bg); }
  ::-webkit-scrollbar-thumb { background: #343C4D; border: 2px solid var(--bg); border-radius: 99px; }
  .recharts-cartesian-grid line { stroke: var(--border); }
  .recharts-cartesian-axis-tick-value { fill: var(--secondary-text); }
  .recharts-default-tooltip { background: var(--elevated) !important; border: 1px solid var(--border) !important; border-radius: 9px; color: var(--text); }
  .recharts-tooltip-label, .recharts-tooltip-item { color: var(--text) !important; }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      scroll-behavior: auto !important;
      animation-duration: .01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: .01ms !important;
    }
  }
`;

export default GlobalStyle;
