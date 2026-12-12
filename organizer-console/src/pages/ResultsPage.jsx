import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../lib/api.js';

export function ResultsPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/api/results')
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return (
      <div className="page-stack">
        <div className="page-register technical">
          <span className="page-register__title"><span className="register-index">RS</span> Final results</span>
          <span className="page-register__rule" aria-hidden="true" />
          <span className="page-register__id">SEALED</span>
        </div>
        <div className="rule-notice" role="status">{error}</div>
        <Link to="/mission-control" className="btn-outline technical">Return to Mission Control</Link>
      </div>
    );
  }

  if (!data) return <p className="muted-copy">Loading final results…</p>;

  return (
    <div className="page-stack">
      <div className="page-register technical">
        <span className="page-register__title"><span className="register-index">RS</span> Official results</span>
        <span className="page-register__rule" aria-hidden="true" />
        <span className="page-register__id">REVEALED {new Date(data.event.finalRevealAt).toLocaleTimeString()}</span>
      </div>

      <section>
        <h1>ASTRODETECTIVE — Final Standings</h1>
        <p className="mc-lead">Official server-graded totals across all five phases (15 + 25 + 20 + 25 + 15 = 100 points).</p>

        <div className="table-scroll" style={{ marginTop: '1.5rem' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Team</th>
                <th>P1 (15)</th>
                <th>P2 (25)</th>
                <th>P3 (20)</th>
                <th>P4 (25)</th>
                <th>P5 (15)</th>
                <th>Total (100)</th>
              </tr>
            </thead>
            <tbody>
              {data.leaderboard.map((row) => {
                const byP = Object.fromEntries(row.phases.map((p) => [p.phaseNumber, p.score]));
                return (
                  <tr key={row.teamId} className={row.isSelf ? 'is-self-row' : ''}>
                    <td className="mono">#{row.rank}{row.tied ? ' (TIE)' : ''}</td>
                    <td><strong>{row.teamName}</strong> {row.isSelf && <span className="technical muted-copy">(YOUR TEAM)</span>}</td>
                    <td className="mono">{byP[1] ?? 0}</td>
                    <td className="mono">{byP[2] ?? 0}</td>
                    <td className="mono">{byP[3] ?? 0}</td>
                    <td className="mono">{byP[4] ?? 0}</td>
                    <td className="mono">{byP[5] ?? 0}</td>
                    <td className="mono"><strong>{row.totalScore}</strong></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
