import { useNavigate } from 'react-router-dom';
import { Atmosphere } from '../components/Atmosphere.jsx';
import { AccessPanel } from '../components/AccessPanel.jsx';
import { MissionBrief } from '../components/MissionBrief.jsx';
import { TerminalFooter, TerminalHeader } from '../components/TerminalChrome.jsx';
import { createAccessClient } from '../lib/access-api.js';

const accessClient = createAccessClient({
  endpoint: import.meta.env.VITE_ACCESS_ENDPOINT || '/api/access/verify',
});

export function AccessPage({ team, onVerified }) {
  const navigate = useNavigate();

  return (
    <div className="terminal-shell">
      <Atmosphere variant="access" />
      <a className="skip-link" href="#team-access-code">Skip to team access</a>
      <TerminalHeader verified={Boolean(team)} />
      <main className="terminal-main shell-width">
        <div className="page-register technical">
          <span className="page-register__title"><span className="register-index" aria-hidden="true">01</span> Access terminal</span>
          <span className="page-register__rule" aria-hidden="true" />
          <span className="page-register__id">OBS-07 <span aria-hidden="true">/</span> Entry</span>
        </div>
        <div className="terminal-layout">
          <MissionBrief />
          <div>
            <AccessPanel client={accessClient} team={team} onVerified={onVerified} />
            {team && (
              <div className="enter-mission-bar">
                <button type="button" className="submit-button enter-mission-btn" onClick={() => navigate('/mission-control')}>
                  <span>Enter Mission Control</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
      <TerminalFooter configured={accessClient.configured} transport={accessClient.transport} />
    </div>
  );
}
