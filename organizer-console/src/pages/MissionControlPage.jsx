import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch, formatClock } from '../lib/api.js';

export function MissionControlPage({ team, eventState, secondsRemaining }) {
  const [phases, setPhases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    apiFetch('/api/phases')
      .then((data) => {
        if (!cancelled) {
          setPhases(data.phases || []);
          setError('');
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [eventState?.status]);

  const currentPhase = phases.find((p) => p.status === 'IN_PROGRESS' || p.status === 'AVAILABLE');
  const allSubmitted = phases.length === 5 && phases.every((p) => p.status === 'SUBMITTED');

  return (
    <div className="page-stack">
      <div className="mc-figma-grid">
        {/* Left Editorial Column (matching Figma 03 · Mission timeline) */}
        <section className="mc-figma-left">
          <span className="technical" style={{ color: 'var(--amber)' }}>02 &nbsp;/&nbsp; FLIGHT PLAN</span>
          <h1 className="figma-editorial-h1 mc-figma-title">
            From first<br />signal to<br />final verdict.
          </h1>
          <p className="mc-lead">
            {eventState?.status === 'NOT_STARTED'
              ? 'Your team is authenticated and standing by. Phase 01 unlocks automatically when the organizer starts the 180-minute clock.'
              : eventState?.status === 'ENDED'
                ? 'The 180-minute global clock has elapsed. New submissions are locked.'
                : allSubmitted
                  ? 'All five phases are submitted. Proceed to the Cosmic Vault to seal your case file.'
                  : `One investigation. Five phases. Follow the evidence through Phase 0${currentPhase?.number ?? 1}.`}
          </p>

          <div className="mc-actions">
            {eventState?.status === 'RUNNING' && currentPhase && (
              <Link to={`/mission/${currentPhase.slug}`} className="submit-button" style={{ textDecoration: 'none', width: 'auto' }}>
                <span>{currentPhase.status === 'IN_PROGRESS' ? `RESUME PHASE 0${currentPhase.number} →` : `ENTER PHASE 0${currentPhase.number} →`}</span>
              </Link>
            )}
            {allSubmitted && (
              <Link to="/cosmic-vault" className="submit-button" style={{ textDecoration: 'none', width: 'auto' }}>
                <span>OPEN COSMIC VAULT →</span>
              </Link>
            )}
            <Link to="/archive" className="btn-outline technical">CASE ARCHIVE ↗</Link>
          </div>

          <div className="mc-telemetry-cards">
            <div className="mc-clock-box">
              <span className="technical muted-copy">GLOBAL MISSION CLOCK</span>
              <div className="mc-clock-digits">{formatClock(secondsRemaining)}</div>
              <span className="technical muted-copy">
                {eventState?.status === 'RUNNING' && eventState?.endsAt
                  ? `DEADLINE: ${new Date(eventState.endsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`
                  : eventState?.status === 'ENDED'
                    ? 'DEADLINE REACHED'
                    : '180 MINUTES FROM START'}
              </span>
            </div>

            <div className="mc-roster-box">
              <span className="technical muted-copy">INVESTIGATOR ROSTER (3 / 3)</span>
              <ol className="mc-roster-list">
                {(team?.investigators || []).map((name, i) => (
                  <li key={name}>
                    <span className="technical" style={{ color: 'var(--amber)' }}>0{i + 1}</span>
                    <span>{name}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Right Timeline Stack (matching Figma Seven expedition stages) */}
        <section className="mc-figma-right" aria-label="Five-phase mission timeline">
          <div className="section-head" style={{ borderBottom: 'none', marginBottom: '.5rem' }}>
            <h2 className="technical muted-copy">THE MISSION TIMELINE</h2>
            <span className="technical muted-copy">SEQUENTIAL UNLOCK</span>
          </div>

          {error && <div className="error-banner" role="alert">{error}</div>}

          {loading ? (
            <p className="muted-copy">Loading mission timeline…</p>
          ) : (
            <div className="figma-timeline">
              {phases.map((p) => {
                const unlocked = p.status !== 'LOCKED';
                const isActive = p.status === 'AVAILABLE' || p.status === 'IN_PROGRESS';
                const isDone = p.status === 'SUBMITTED';

                return (
                  <article
                    key={p.slug}
                    className={`figma-stage ${isActive ? 'is-active' : ''} ${isDone ? 'is-submitted' : ''} ${!unlocked ? 'is-locked' : ''}`}
                  >
                    <div className="figma-stage__node" aria-hidden="true" />
                    <span className="figma-stage__num technical">0{p.number}</span>
                    <div className="figma-stage__body">
                      <h3>{p.title}</h3>
                      <p className="figma-stage__meta technical">
                        [ {p.status.replace('_', ' ')} ] &nbsp;/&nbsp; [ {p.maxPoints} PTS ] &nbsp;/&nbsp; {p.subtitle}
                      </p>
                    </div>
                    <div className="figma-stage__actions">
                      {unlocked && eventState?.status !== 'NOT_STARTED' ? (
                        <Link to={`/mission/${p.slug}`} className="btn-outline technical">
                          {isDone ? 'VIEW' : 'OPEN →'}
                        </Link>
                      ) : (
                        <span className="technical muted-copy">LOCKED</span>
                      )}
                      {p.receiptCode && (
                        <Link to={`/receipt/${p.receiptCode}`} className="btn-ghost technical">
                          {p.receiptCode}
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <div className="rule-notice technical" role="note" style={{ marginTop: '1rem' }}>
            DRAFTS ARE NOT SUBMISSIONS — CONFIRM FINAL SUBMIT BEFORE THE GLOBAL DEADLINE.
          </div>
        </section>
      </div>
    </div>
  );
}
