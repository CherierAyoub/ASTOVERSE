import { Icon, TerminalMark } from './Icons.jsx';

export function TerminalHeader({ verified }) {
  return (
    <header className="terminal-header">
      <div className="terminal-header__inner shell-width">
        <div className="brand">
          <TerminalMark />
          <span>ASTRO<span className="brand__suffix">DETECTIVE</span></span>
        </div>
        <div className="system-identity technical">
          <span>Observatory 07</span><span className="system-identity__slash" aria-hidden="true">/</span><span>Investigation system</span>
        </div>
        <div className="terminal-status technical" data-verified={verified}>
          <span className="status-dot" aria-hidden="true" />
          {verified ? 'Team verified' : 'Terminal ready'}
        </div>
      </div>
    </header>
  );
}

export function TerminalFooter({ configured, transport }) {
  const channel = !configured ? 'Not configured'
    : transport === 'https' ? 'HTTPS configured'
      : transport === 'loopback' ? 'Local HTTP only' : 'HTTPS required';

  return (
    <footer className="terminal-footer">
      <div className="terminal-footer__inner shell-width technical">
        <span className="terminal-footer__identity"><span className="footer-ticks" aria-hidden="true" /> ASTRODETECTIVE <span className="footer-separator" aria-hidden="true">/</span> OBS-07</span>
        <span className="terminal-footer__channel"><Icon name="lock" /> <span>Secure channel</span><span className="footer-separator" aria-hidden="true">/</span><strong>{channel}</strong></span>
      </div>
    </footer>
  );
}
