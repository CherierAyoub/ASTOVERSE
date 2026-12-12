const glyphs = {
  arrow: <path d="M3.5 10h12m-5-5 5 5-5 5" />,
  check: <path d="m4 10 4 4 8-8" />,
  clock: <><circle cx="10" cy="10" r="6.5" /><path d="M10 6.4v3.9l2.4 1.6" /></>,
  info: <><circle cx="10" cy="10" r="6.5" /><path d="M10 9.1v4.2M10 6.8h.01" /></>,
  key: <><circle cx="6.5" cy="8" r="3.25" /><path d="m9.2 10 6 5.7m-2.4-2.3 1.7-1.7m.6 4 1.7-1.7" /></>,
  layers: <><path d="m3 7 7-4 7 4-7 4-7-4ZM3 10.5l7 4 7-4m-14 3.5 7 4 7-4" /></>,
  lock: <><rect x="5" y="8.5" width="10" height="8" rx="1" /><path d="M7 8.5v-2a3 3 0 1 1 6 0v2m-3 3.1v1.8" /></>,
  monitor: <><rect x="3.1" y="4" width="13.8" height="9.8" rx="1" /><path d="M10 13.8v3m-3.1 0h6.2" /></>,
  team: <><circle cx="8" cy="6.3" r="2.4" /><path d="M3.5 15v-1a3.3 3.3 0 0 1 3.3-3.3h2.4a3.3 3.3 0 0 1 3.3 3.3v1m.3-11a2.4 2.4 0 0 1 0 4.5m1.3 2.3a3.1 3.1 0 0 1 2.4 3.2v1" /></>,
};

export function Icon({ name, className }) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor"
      strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {glyphs[name]}
    </svg>
  );
}

export function TerminalMark() {
  return (
    <svg className="terminal-mark" width="36" height="36" viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false">
      <circle cx="24" cy="24" r="12" stroke="currentColor" strokeWidth="1.4" />
      <path d="M24 6v8m0 20v8M6 24h8m20 0h8M13 35l22-22" stroke="currentColor" strokeWidth="1.4" />
      <path d="m24 19 5 5-5 5-5-5z" fill="currentColor" />
    </svg>
  );
}
