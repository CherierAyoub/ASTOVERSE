import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, useParams } from 'react-router-dom';
import { apiFetch, formatClock } from '../../lib/api.js';
import { TerminalMark } from '../../components/Icons.jsx';

function displayFieldName(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/^./, (letter) => letter.toUpperCase());
}

function ReadableValue({ value }) {
  if (value === null || value === undefined || value === '') {
    return <span className="submission-empty-value">No response provided</span>;
  }
  if (Array.isArray(value)) {
    return value.length ? (
      <ul className="submission-value-list">
        {value.map((item, index) => <li key={`${index}-${String(item)}`}><ReadableValue value={item} /></li>)}
      </ul>
    ) : <span className="submission-empty-value">None selected</span>;
  }
  if (typeof value === 'object') {
    const entries = Object.entries(value);
    return entries.length ? (
      <dl className="submission-value-fields">
        {entries.map(([key, fieldValue]) => (
          <div key={key}>
            <dt>{displayFieldName(key)}</dt>
            <dd><ReadableValue value={fieldValue} /></dd>
          </div>
        ))}
      </dl>
    ) : <span className="submission-empty-value">No response provided</span>;
  }
  if (typeof value === 'boolean') return <span>{value ? 'Yes' : 'No'}</span>;
  return <span className="submission-readable-text">{String(value)}</span>;
}

function mapChoice(items, key) {
  return items?.find((item) => item.key === key || item.optionKey === key)?.label || key;
}

function ReadableSubmissionResponse({ item, value }) {
  const response = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const prompt = item.prompt || {};
  const choices = item.options || [];

  if (item.type === 'single_choice') {
    const choice = choices.find((option) => option.optionKey === response.optionKey);
    return choice ? <p className="submission-answer-text">{choice.label}</p> : <ReadableValue value={value} />;
  }

  if (item.type === 'evidence_selection' || item.type === 'multi_select') {
    const selected = response.optionKeys || (response.optionKey ? [response.optionKey] : []);
    const labels = selected.map((key) => choices.find((option) => option.optionKey === key)?.label || key);
    return <ReadableValue value={labels} />;
  }

  if (item.type === 'matching') {
    const pairs = response.pairs || {};
    const matches = (prompt.leftItems || []).map((left) => ({
      label: left.label,
      value: mapChoice(prompt.rightOptions, pairs[left.key]) || 'No match selected',
    }));
    return matches.length ? (
      <dl className="submission-value-fields">
        {matches.map((match) => <div key={match.label}><dt>{match.label}</dt><dd>{match.value}</dd></div>)}
      </dl>
    ) : <ReadableValue value={value} />;
  }

  if (item.type === 'structured_verdict') {
    const evidence = (response.evidenceIds || []).map((key) => mapChoice(prompt.evidencePool, key));
    const limitations = (response.limitationCodes || []).map((key) => mapChoice(prompt.limitationPool, key));
    const verdict = mapChoice(prompt.verdictOptions, response.verdictStatus);
    return (
      <dl className="submission-value-fields">
        <div><dt>Scientific conclusion</dt><dd>{verdict || 'Not provided'}</dd></div>
        <div><dt>Supporting evidence</dt><dd><ReadableValue value={evidence} /></dd></div>
        <div><dt>Limitations</dt><dd><ReadableValue value={limitations} /></dd></div>
      </dl>
    );
  }

  if (item.type === 'free_note') {
    return <p className="submission-answer-text">{response.note || (typeof value === 'string' ? value : '') || 'No synthesis note provided.'}</p>;
  }

  return <ReadableValue value={value} />;
}

export function AdminLoginPage({ onAdminLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setPending(true);
    setError('');
    try {
      const res = await apiFetch('/api/admin/login', {
        method: 'POST',
        body: { username, password },
      });
      onAdminLogin(res.admin);
      navigate('/admin/overview');
    } catch (err) {
      setError(err.message || 'Invalid credentials.');
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="archive-shell">
      <div className="atmosphere" aria-hidden="true" />
      <main className="admin-login-wrap shell-width">
        <section className="access-panel" style={{ maxWidth: '28rem', width: '100%' }}>
          <div className="access-panel__bar technical">
            <span>OBSERVATORY 07 // ORGANIZER CONSOLE</span>
            <span>ADMIN AUTH</span>
          </div>
          <div className="access-panel__body">
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', marginBottom: '.5rem' }}>Organizer Sign-In</h1>
            <p className="muted-copy" style={{ marginBottom: '1.25rem' }}>
              Restricted to authorized ASTRODETECTIVE event administrators.
            </p>
            <form onSubmit={handleSubmit} className="page-stack" style={{ gap: '1rem' }}>
              <label className="field-stack">
                <span className="technical">Username</span>
                <input type="text" className="text-input" value={username} onChange={(e) => setUsername(e.target.value)} required autoComplete="username" />
              </label>
              <label className="field-stack">
                <span className="technical">Password</span>
                <input type="password" className="text-input" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
              </label>
              {error && <div className="error-banner" role="alert">{error}</div>}
              <button type="submit" className="submit-button" disabled={pending}>
                <span>{pending ? 'Authenticating…' : 'Enter Organizer Console'}</span>
              </button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}

export function AdminLayout({ admin, eventState, secondsRemaining, onAdminLogout }) {
  const navigate = useNavigate();

  async function logout() {
    await apiFetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
    onAdminLogout(null);
    navigate('/admin/login');
  }

  return (
    <div className="archive-shell">
      <div className="atmosphere" aria-hidden="true" />
      <header className="archive-header">
        <div className="archive-header__inner shell-width">
          <Link to="/admin/overview" className="brand" style={{ textDecoration: 'none' }}>
            <TerminalMark />
            <span>ASTRO<span className="brand__suffix">ADMIN</span></span>
          </Link>

          <nav className="archive-nav technical" aria-label="Organizer navigation">
            <NavLink to="/admin/overview" className={({ isActive }) => `archive-nav__link ${isActive ? 'is-active' : ''}`}>Overview</NavLink>
            <NavLink to="/admin/competition" className={({ isActive }) => `archive-nav__link ${isActive ? 'is-active' : ''}`}>Event Control</NavLink>
            <NavLink to="/admin/teams" className={({ isActive }) => `archive-nav__link ${isActive ? 'is-active' : ''}`}>Teams</NavLink>
            <NavLink to="/admin/submissions" className={({ isActive }) => `archive-nav__link ${isActive ? 'is-active' : ''}`}>Submissions</NavLink>
            <NavLink to="/admin/scores" className={({ isActive }) => `archive-nav__link ${isActive ? 'is-active' : ''}`}>Scores & Reveal</NavLink>
            <NavLink to="/admin/audit-log" className={({ isActive }) => `archive-nav__link ${isActive ? 'is-active' : ''}`}>Audit Log</NavLink>
          </nav>

          <div className="archive-header__meta">
            <div className="global-clock" data-status={eventState?.status ?? 'NOT_STARTED'}>
              <span className="global-clock__label technical">EVENT CLOCK</span>
              <span className="global-clock__value">{formatClock(secondsRemaining)}</span>
              <span className="global-clock__state technical">{eventState?.status ?? '—'}</span>
            </div>
            <div className="team-badge">
              <div className="team-badge__info">
                <span className="team-badge__name">{admin?.username}</span>
                <span className="team-badge__mask technical">{admin?.role}</span>
              </div>
              <button type="button" className="btn-ghost technical" onClick={logout}>Logout</button>
            </div>
          </div>
        </div>
      </header>
      <main className="archive-main shell-width">
        <Outlet />
      </main>
    </div>
  );
}

export function AdminOverviewPage({ refreshClock }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [resetMessage, setResetMessage] = useState('');

  const load = useCallback(() => {
    apiFetch('/api/admin/overview')
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 10_000);
    return () => clearInterval(timer);
  }, [load]);

  async function startCompetition() {
    if (!window.confirm('Start the 180-minute global competition clock for ALL teams? This action is one-time and audited.')) return;
    try {
      await apiFetch('/api/admin/competition/start', { method: 'POST' });
      await refreshClock();
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function endCompetition() {
    if (!window.confirm('Close the competition early and lock all submissions?')) return;
    try {
      await apiFetch('/api/admin/competition/end', { method: 'POST', body: { reason: 'Manual organizer close' } });
      await refreshClock();
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function resetEventData() {
    const confirmation = window.prompt(
      'This permanently clears submissions, scores, drafts, vault attempts, and participant sessions. Teams, team members, admin accounts, challenge content, and audit history stay. Type RESET EVENT DATA to continue.',
    );
    if (confirmation !== 'RESET EVENT DATA') return;
    try {
      const result = await apiFetch('/api/admin/competition/reset', {
        method: 'POST',
        body: { confirmation },
      });
      setError('');
      setResetMessage(result.message);
      await refreshClock();
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (error) return <div className="error-banner" role="alert">{error}</div>;
  if (!data) return <p className="muted-copy">Loading organizer overview…</p>;

  const startTime = data.event.startsAt ? new Date(data.event.startsAt).toLocaleString() : 'Not started';
  const endTime = data.event.endsAt ? new Date(data.event.endsAt).toLocaleString() : 'Set automatically when the event starts';
  const durationMinutes = Math.round((data.event.durationSeconds || 10800) / 60);

  return (
    <div className="page-stack">
      <div className="page-register technical">
        <span className="page-register__title"><span className="register-index">AD</span> Organizer overview</span>
        <span className="page-register__rule" aria-hidden="true" />
        <span className="page-register__id">{data.event.status}</span>
      </div>

      <div className="admin-stats-grid">
        <div className="admin-stat"><span className="technical muted-copy">Teams</span><strong>{data.stats.totalTeams}</strong></div>
        <div className="admin-stat"><span className="technical muted-copy">Active Teams</span><strong>{data.stats.activeTeams}</strong></div>
        <div className="admin-stat"><span className="technical muted-copy">Active Submissions</span><strong>{data.stats.activeSubmissions}</strong></div>
        <div className="admin-stat"><span className="technical muted-copy">Vaults Sealed</span><strong>{data.stats.vaultSealedCount}</strong></div>
      </div>

      <section className="admin-control-bar">
        <div>
          <h2 className="technical">GLOBAL COMPETITION CONTROL</h2>
          <p className="muted-copy">
            Status: <strong>{data.event.status}</strong> · Duration: {durationMinutes} min · Results Revealed: <strong>{data.event.resultsRevealed ? 'YES' : 'NO'}</strong><br />
            Start time: <strong>{startTime}</strong> · End time: <strong>{endTime}</strong>
          </p>
        </div>
        <div className="mc-actions">
          {data.event.status === 'NOT_STARTED' && (
            <button type="button" className="submit-button" style={{ width: 'auto' }} onClick={startCompetition}>
              <span>Start 180-Minute Event</span>
            </button>
          )}
          {data.event.status === 'RUNNING' && (
            <button type="button" className="btn-outline technical" onClick={endCompetition}>Close Event Early</button>
          )}
          <button type="button" className="btn-outline technical reset-event-button" onClick={resetEventData}>Reset event data</button>
        </div>
      </section>
      {resetMessage && <div className="rule-notice technical" role="status">{resetMessage}</div>}

      <section>
        <h2 className="technical" style={{ marginBottom: '.75rem' }}>LIVE PROGRESS MATRIX (TEAMS × PHASES)</h2>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Team</th>
                <th>Members</th>
                {data.phases.map((p) => <th key={p.number}>P0{p.number} ({p.maxPoints})</th>)}
                <th>Private Total</th>
              </tr>
            </thead>
            <tbody>
              {data.progressMatrix.map((row) => (
                <tr key={row.teamId}>
                  <td><Link to={`/admin/teams/${row.teamId}`}>{row.teamName}</Link></td>
                  <td className="mono">{row.memberCount}/3</td>
                  {row.phases.map((ph) => (
                    <td key={ph.phaseNumber} className="mono">
                      <span className={`status-pill status-pill--${ph.status.toLowerCase()}`}>{ph.status}</span>
                    </td>
                  ))}
                  <td className="mono"><strong>{row.totalScore} / 100</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export function AdminTeamsPage() {
  const { teamId } = useParams();
  const [teams, setTeams] = useState([]);
  const [detail, setDetail] = useState(null);
  const [teamName, setTeamName] = useState('');
  const [m1, setM1] = useState('');
  const [m2, setM2] = useState('');
  const [m3, setM3] = useState('');
  const [issuedCode, setIssuedCode] = useState('');
  const [error, setError] = useState('');

  const loadTeams = useCallback(() => {
    apiFetch('/api/admin/teams').then((d) => setTeams(d.teams || [])).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    loadTeams();
    if (teamId) {
      apiFetch(`/api/admin/teams/${teamId}`).then((d) => setDetail(d.team)).catch((e) => setError(e.message));
    } else {
      setDetail(null);
    }
  }, [teamId, loadTeams]);

  async function createTeam(e) {
    e.preventDefault();
    setError('');
    setIssuedCode('');
    try {
      const res = await apiFetch('/api/admin/teams', {
        method: 'POST',
        body: { teamName, members: [m1, m2, m3] },
      });
      setIssuedCode(`Team "${res.team.teamName}" created. One-time Access Code: ${res.issuedAccessCodeOnce}`);
      setTeamName(''); setM1(''); setM2(''); setM3('');
      loadTeams();
    } catch (err) {
      setError(err.message);
    }
  }

  async function resetCode(id) {
    try {
      const res = await apiFetch(`/api/admin/teams/${id}/reset-code`, { method: 'POST' });
      setIssuedCode(`New one-time Access Code issued: ${res.issuedAccessCodeOnce}`);
      loadTeams();
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleStatus(id, current) {
    const next = current === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    await apiFetch(`/api/admin/teams/${id}/status`, { method: 'PATCH', body: { status: next } });
    loadTeams();
  }

  if (detail) {
    return (
      <div className="page-stack">
        <div className="page-register technical">
          <span className="page-register__title"><span className="register-index">TM</span> {detail.teamName}</span>
          <span className="page-register__rule" aria-hidden="true" />
          <Link to="/admin/teams" className="btn-outline technical">All Teams</Link>
        </div>
        <div className="mc-roster-box">
          <h3 className="technical">EXACT 3-MEMBER ROSTER</h3>
          <ol className="mc-roster-list">
            {detail.members.map((m) => <li key={m.id}><span className="technical">0{m.orderIndex}</span><span>{m.fullName}</span></li>)}
          </ol>
        </div>
        <h3 className="technical">SUBMISSIONS & PRIVATE SCORES</h3>
        <div className="table-scroll">
          <table className="data-table">
            <thead><tr><th>Receipt</th><th>Phase</th><th>Version</th><th>Status</th><th>Score</th><th>Inspect</th></tr></thead>
            <tbody>
              {detail.submissions.map((s) => (
                <tr key={s.id}>
                  <td className="mono">{s.receiptCode}</td>
                  <td>P0{s.phase.number} — {s.phase.title}</td>
                  <td className="mono">v{s.version}</td>
                  <td className="mono">{s.status}</td>
                  <td className="mono">{s.phaseScore?.score ?? 0}</td>
                  <td><Link to={`/admin/submissions/${s.id}`}>Inspect</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <div className="page-register technical">
        <span className="page-register__title"><span className="register-index">TM</span> Team & Roster Management</span>
        <span className="page-register__rule" aria-hidden="true" />
        <span className="page-register__id">{teams.length} REGISTERED TEAMS</span>
      </div>

      {error && <div className="error-banner" role="alert">{error}</div>}
      {issuedCode && <div className="rule-notice technical" role="status">{issuedCode}</div>}

      <form onSubmit={createTeam} className="admin-form-box">
        <h2 className="technical">REGISTER NEW TEAM (EXACTLY 3 MEMBERS)</h2>
        <div className="admin-form-grid">
          <input type="text" className="text-input" placeholder="Team Name" value={teamName} onChange={(e) => setTeamName(e.target.value)} required />
          <input type="text" className="text-input" placeholder="Investigator 01" value={m1} onChange={(e) => setM1(e.target.value)} required />
          <input type="text" className="text-input" placeholder="Investigator 02" value={m2} onChange={(e) => setM2(e.target.value)} required />
          <input type="text" className="text-input" placeholder="Investigator 03" value={m3} onChange={(e) => setM3(e.target.value)} required />
        </div>
        <button type="submit" className="submit-button" style={{ width: 'auto', marginTop: '.75rem' }}>
          <span>Create Team & Generate Access Code</span>
        </button>
      </form>

      <div className="table-scroll">
        <table className="data-table">
          <thead><tr><th>Team</th><th>Code Mask</th><th>Members (3)</th><th>Submitted</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {teams.map((t) => (
              <tr key={t.id}>
                <td><Link to={`/admin/teams/${t.id}`}><strong>{t.teamName}</strong></Link></td>
                <td className="mono">{t.codeMask}</td>
                <td>{t.members.map((m) => m.fullName).join(', ')}</td>
                <td className="mono">{t.submittedCount}/5</td>
                <td className="mono">{t.status}</td>
                <td className="mc-actions">
                  <button type="button" className="btn-ghost technical" onClick={() => resetCode(t.id)}>Reset Code</button>
                  <button type="button" className="btn-ghost technical" onClick={() => toggleStatus(t.id, t.status)}>
                    {t.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminSubmissionsPage() {
  const { submissionId } = useParams();
  const [subs, setSubs] = useState([]);
  const [detail, setDetail] = useState(null);
  const [reopenReason, setReopenReason] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    setMsg('');
    if (submissionId) {
      setDetail(null);
      setSubs([]);
      apiFetch(`/api/admin/submissions/${submissionId}`)
        .then((d) => setDetail(d.submission))
        .catch((e) => setError(e.message));
    } else {
      setDetail(null);
      setSubs([]);
      apiFetch('/api/admin/submissions')
        .then((d) => setSubs(d.submissions || []))
        .catch((e) => setError(e.message));
    }
  }, [submissionId]);

  async function handleReopen() {
    if (!detail || !reopenReason.trim()) return;
    try {
      await apiFetch(`/api/admin/phases/${detail.phase.slug}/reopen`, {
        method: 'POST',
        body: { teamId: detail.team.id, reason: reopenReason },
      });
      setMsg(`Phase 0${detail.phase.number} reopened for ${detail.team.teamName}.`);
      setReopenReason('');
    } catch (err) {
      setError(err.message);
    }
  }

  if (detail) {
    return (
      <div className="page-stack">
        <div className="page-register technical">
          <span className="page-register__title"><span className="register-index">SB</span> {detail.receiptCode}</span>
          <span className="page-register__rule" aria-hidden="true" />
          <Link to="/admin/submissions" className="btn-outline technical">All Submissions</Link>
        </div>
        {msg && <div className="rule-notice technical">{msg}</div>}
        {error && <div className="error-banner">{error}</div>}
        <div className="admin-control-bar">
          <div>
            <h2>{detail.team.teamName} — Phase 0{detail.phase.number} ({detail.phase.title})</h2>
            <p className="mono">Private Score: {detail.score} / {detail.maxPoints} · Status: {detail.status} · v{detail.version}</p>
          </div>
          {detail.status === 'ACTIVE' && (
            <div style={{ display: 'flex', gap: '.5rem', alignItems: 'center' }}>
              <input type="text" className="text-input" placeholder="Reopen reason (audited)…" value={reopenReason} onChange={(e) => setReopenReason(e.target.value)} />
              <button type="button" className="btn-outline technical" onClick={handleReopen}>Reopen Phase</button>
            </div>
          )}
        </div>

        <section className="admin-submission-answers" aria-label="Submitted answers">
          {detail.items.map((it) => (
            <article className="submission-answer-card" key={it.questionKey}>
              <header className="submission-answer-card__head">
                <div>
                  <span className="technical question-key">{it.questionKey}</span>
                  <h3>{it.prompt?.title || 'Submitted answer'}</h3>
                  {it.prompt?.prompt && <p>{it.prompt.prompt}</p>}
                </div>
                <span className="submission-answer-score technical">{it.awardedPoints} / {it.maxPoints} pts</span>
              </header>
              <div className="submission-answer-card__body">
                <h4 className="technical">TEAM DELIVERABLE</h4>
                <div className="submission-answer-content">
                  <ReadableSubmissionResponse item={it} value={it.rawResponse} />
                </div>
                <details className="submission-answer-details">
                  <summary>Normalized answer used for scoring</summary>
                  <div className="submission-answer-content">
                    <ReadableSubmissionResponse item={it} value={it.normalizedResponse} />
                  </div>
                </details>
                {it.gradingTracePrivate && (
                  <details className="submission-answer-details">
                    <summary>Private scoring trace</summary>
                    <pre>{JSON.stringify(it.gradingTracePrivate, null, 2)}</pre>
                  </details>
                )}
              </div>
            </article>
          ))}
        </section>
      </div>
    );
  }

  if (submissionId) {
    return (
      <div className="page-stack">
        <div className="page-register technical">
          <span className="page-register__title"><span className="register-index">SB</span> Submission Detail</span>
          <span className="page-register__rule" aria-hidden="true" />
          <Link to="/admin/submissions" className="btn-outline technical">All Submissions</Link>
        </div>
        {error ? <div className="error-banner">{error}</div> : <p className="mono">Loading submission…</p>}
      </div>
    );
  }

  return (
    <div className="page-stack">
      <div className="page-register technical">
        <span className="page-register__title"><span className="register-index">SB</span> Submission Inspector</span>
        <span className="page-register__rule" aria-hidden="true" />
        <span className="page-register__id">{subs.length} RECORDS</span>
      </div>
      {error && <div className="error-banner">{error}</div>}
      <div className="table-scroll">
        <table className="data-table">
          <thead><tr><th>Receipt</th><th>Team</th><th>Phase</th><th>Version</th><th>Status</th><th>Private Score</th><th>Submitted</th></tr></thead>
          <tbody>
            {subs.map((s) => (
              <tr key={s.id}>
                <td className="mono"><Link to={`/admin/submissions/${s.id}`}>{s.receiptCode}</Link></td>
                <td>{s.team.teamName}</td>
                <td>P0{s.phase.number} — {s.phase.title}</td>
                <td className="mono">v{s.version}</td>
                <td className="mono">{s.status}</td>
                <td className="mono">{s.phaseScore?.score ?? 0} / {s.phase.maxPoints}</td>
                <td className="mono">{new Date(s.submittedAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminScoresPage({ refreshClock }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    apiFetch('/api/admin/scores').then(setData).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 10_000);
    return () => clearInterval(timer);
  }, [load]);

  async function revealResults() {
    if (!window.confirm('REVEAL RESULTS to all participants? Ensure all submissions have been audited.')) return;
    try {
      await apiFetch('/api/admin/results/reveal', { method: 'POST', body: { reason: 'Organizer audit complete' } });
      await refreshClock();
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (error) return <div className="error-banner">{error}</div>;
  if (!data) return <p className="muted-copy">Loading organizer leaderboard…</p>;

  return (
    <div className="page-stack">
      <div className="page-register technical">
        <span className="page-register__title"><span className="register-index">SC</span> Private Scores & Final Reveal</span>
        <span className="page-register__rule" aria-hidden="true" />
        <span className="page-register__id">{data.event.resultsRevealed ? 'REVEALED' : 'ORGANIZER-ONLY'}</span>
      </div>

      <div className="admin-control-bar">
        <div className="mc-actions">
          <a href="/api/admin/export/results.csv" className="btn-outline technical">Export results.csv</a>
          <a href="/api/admin/export/submissions.csv" className="btn-outline technical">Export submissions.csv</a>
        </div>
        <div>
          {!data.event.resultsRevealed ? (
            <button type="button" className="submit-button" style={{ width: 'auto' }} onClick={revealResults}>
              <span>REVEAL RESULTS TO PARTICIPANTS</span>
            </button>
          ) : (
            <span className="technical" style={{ color: 'var(--success)' }}>
              RESULTS REVEALED AT {new Date(data.event.finalRevealAt).toLocaleString()}
            </span>
          )}
        </div>
      </div>

      <div className="table-scroll">
        <table className="data-table">
          <thead><tr><th>Rank</th><th>Team</th><th>P1</th><th>P2</th><th>P3</th><th>P4</th><th>P5</th><th>Total (100)</th><th>Vault</th></tr></thead>
          <tbody>
            {data.leaderboard.map((row) => {
              const byP = Object.fromEntries(row.phases.map((p) => [p.phaseNumber, p.score]));
              return (
                <tr key={row.teamId}>
                  <td className="mono">#{row.rank}{row.tied ? ' (TIE)' : ''}</td>
                  <td><strong>{row.teamName}</strong></td>
                  <td className="mono">{byP[1] ?? 0}</td>
                  <td className="mono">{byP[2] ?? 0}</td>
                  <td className="mono">{byP[3] ?? 0}</td>
                  <td className="mono">{byP[4] ?? 0}</td>
                  <td className="mono">{byP[5] ?? 0}</td>
                  <td className="mono"><strong>{row.totalScore}</strong></td>
                  <td className="mono">{row.vaultSealed ? 'SEALED' : '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminAuditPage() {
  const [logs, setLogs] = useState([]);
  useEffect(() => {
    apiFetch('/api/admin/audit-log').then((d) => setLogs(d.logs || [])).catch(() => {});
  }, []);

  return (
    <div className="page-stack">
      <div className="page-register technical">
        <span className="page-register__title"><span className="register-index">AU</span> Audit Log</span>
        <span className="page-register__rule" aria-hidden="true" />
        <span className="page-register__id">{logs.length} ENTRIES</span>
      </div>
      <div className="table-scroll">
        <table className="data-table">
          <thead><tr><th>Timestamp</th><th>Actor</th><th>Action</th><th>Target</th><th>Reason / Metadata</th></tr></thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="mono">{new Date(l.createdAt).toLocaleString()}</td>
                <td className="mono">{l.actorRole} ({l.actorId.slice(0, 8)})</td>
                <td className="mono">{l.action}</td>
                <td className="mono">{l.targetType}:{l.targetId}</td>
                <td className="mono">{l.reason || l.metadataJson || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
