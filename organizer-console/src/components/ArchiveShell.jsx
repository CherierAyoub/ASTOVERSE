import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { apiFetch, formatClock } from '../lib/api.js';
import { Atmosphere } from './Atmosphere.jsx';
import { Icon, TerminalMark } from './Icons.jsx';

export function ArchiveShell({ team, eventState, secondsRemaining, onLogout, children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const atmoVariant = location.pathname === '/mission-control' ? 'mission' : 'workspace';

  async function handleLogout() {
    await apiFetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    if (onLogout) onLogout(null);
    navigate('/access');
  }

  const statusLabel = eventState?.status === 'RUNNING'
    ? 'EVENT RUNNING'
    : eventState?.status === 'ENDED'
      ? 'EVENT ENDED'
      : 'AWAITING START';

  return (
    <div className="archive-shell">
      <Atmosphere variant={atmoVariant} />
      <header className="archive-header">
        <div className="archive-header__inner shell-width">
          <Link to="/mission-control" className="brand" style={{ textDecoration: 'none' }}>
            <TerminalMark />
            <span>ASTRO<span className="brand__suffix">DETECTIVE</span></span>
          </Link>

          <nav className="archive-nav technical" aria-label="Investigation rooms">
            <NavLink to="/mission-control" className={({ isActive }) => `archive-nav__link ${isActive ? 'is-active' : ''}`}>
              Mission Control
            </NavLink>
            <NavLink to="/archive" className={({ isActive }) => `archive-nav__link ${isActive ? 'is-active' : ''}`}>
              Case Archive
            </NavLink>
            <NavLink to="/cosmic-vault" className={({ isActive }) => `archive-nav__link ${isActive ? 'is-active' : ''}`}>
              Cosmic Vault
            </NavLink>
            {eventState?.resultsRevealed && (
              <NavLink to="/results" className={({ isActive }) => `archive-nav__link is-reveal ${isActive ? 'is-active' : ''}`}>
                Final Results
              </NavLink>
            )}
          </nav>

          <div className="archive-header__meta">
            <div className="global-clock" data-status={eventState?.status ?? 'NOT_STARTED'} aria-live="off">
              <span className="global-clock__label technical">GLOBAL MISSION CLOCK</span>
              <span className="global-clock__value">{formatClock(secondsRemaining)}</span>
              <span className="global-clock__state technical">{statusLabel}</span>
            </div>

            {team && (
              <div className="team-badge">
                <div className="team-badge__info">
                  <span className="team-badge__name">{team.name}</span>
                  <span className="team-badge__mask technical">{team.codeMask || '3 INVESTIGATORS'}</span>
                </div>
                <button type="button" className="btn-ghost technical" onClick={handleLogout} title="Sign out">
                  Exit
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="archive-main shell-width">{children}</main>

      <footer className="terminal-footer">
        <div className="terminal-footer__inner shell-width technical">
          <span className="terminal-footer__identity">
            <span className="footer-ticks" aria-hidden="true" /> ASTRODETECTIVE <span className="footer-separator" aria-hidden="true">/</span> OBSERVATORY 07
          </span>
          <span className="terminal-footer__channel">
            <Icon name="lock" /> <span>Server-authoritative session</span>
            <span className="footer-separator" aria-hidden="true">/</span>
            <strong>{team ? `${team.investigators?.length ?? 3} / 3 Roster` : 'Unauthenticated'}</strong>
          </span>
        </div>
      </footer>
    </div>
  );
}
