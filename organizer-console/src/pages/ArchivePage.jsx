import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../lib/api.js';
import { TpfStampViewer } from '../components/TpfStampViewer.jsx';

export function EvidencePayloadView({ evidence }) {
  const payload = evidence?.payload;
  if (!payload) return null;

  if (payload.kind === 'header_excerpt') {
    return (
      <table className="data-table">
        <thead><tr><th>Header Key</th><th>Value</th><th>Meaning</th></tr></thead>
        <tbody>
          {payload.fields.map((f) => (
            <tr key={f.key}><td className="mono">{f.key}</td><td className="mono">{f.value}</td><td>{f.note}</td></tr>
          ))}
        </tbody>
      </table>
    );
  }

  if (payload.kind === 'catalogue_table') {
    return (
      <div>
        <p className="muted-copy" style={{ marginBottom: '.75rem' }}>{payload.note}</p>
        <div className="table-scroll">
          <table className="data-table">
            <thead><tr><th>ID</th><th>Designation</th><th>Class</th><th>Teff</th><th>log g</th><th>Radius</th><th>Coverage</th><th>Origin</th></tr></thead>
            <tbody>
              {payload.rows.map((r) => (
                <tr key={r.candidateId}>
                  <td className="mono">{r.candidateId}</td>
                  <td className="mono">{r.designation}</td>
                  <td className="mono">{r.spectralClass}</td>
                  <td className="mono">{r.teff}</td>
                  <td className="mono">{r.logg}</td>
                  <td className="mono">{r.radius}</td>
                  <td className="mono">{r.quarters}</td>
                  <td>{r.origin}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (payload.kind === 'data_dictionary') {
    return (
      <div>
        <p style={{ marginBottom: '.75rem' }}>{payload.notes}</p>
        <table className="data-table">
          <thead><tr><th>Bit</th><th>Value</th><th>Kepler Quality Meaning</th></tr></thead>
          <tbody>
            {payload.qualityBits.map((b) => (
              <tr key={b.bit}><td className="mono">{b.bit}</td><td className="mono">{b.value}</td><td>{b.meaning}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (payload.kind === 'cross_reference') {
    return (
      <dl className="inspector-stats">
        <div><dt>KIC Identifier</dt><dd className="mono">{payload.kicId}</dd></div>
        <div><dt>KOI Identifier</dt><dd className="mono">{payload.koiId}</dd></div>
        <div><dt>Named Target</dt><dd className="mono">{payload.keplerName}</dd></div>
        <div><dt>Provenance</dt><dd>{payload.provenance}</dd></div>
        <div><dt>Caution</dt><dd>{payload.caution}</dd></div>
      </dl>
    );
  }

  if (payload.kind === 'event_fragments') {
    return (
      <div>
        <p style={{ marginBottom: '.75rem' }}>{payload.workingEphemerisNote}</p>
        <table className="data-table">
          <thead><tr><th>Fragment ID</th><th>Quarter</th><th>Midpoint (BKJD)</th><th>Uncertainty (d)</th><th>Cadences in Window</th></tr></thead>
          <tbody>
            {payload.fragments.map((f) => (
              <tr key={f.id}>
                <td className="mono">{f.id}</td>
                <td className="mono">{f.quarter}</td>
                <td className="mono">{f.tMidBkjd.toFixed(6)}</td>
                <td className="mono">± {f.uncertaintyDays}</td>
                <td className="mono">{f.cadences}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (payload.kind === 'dr25_metrics') {
    return (
      <div className="table-scroll">
        <table className="data-table">
          <thead><tr><th>DR25 Metric</th><th>Reported Value</th><th>Context & Caveat</th></tr></thead>
          <tbody>
            {payload.metrics.map((m) => (
              <tr key={m.metric}><td>{m.metric}</td><td className="mono">{m.value}</td><td>{m.context}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (payload.kind === 'tpf_stamps') {
    return (
      <div className="page-stack">
        <TpfStampViewer stamps={payload.quarters} />
        <div className="table-scroll">
          <table className="data-table">
            <thead><tr><th>Quarter</th><th>Matched Cadences</th><th>Median |TPF − SAP| (e⁻/s)</th><th>Correlation</th><th>Optimal Pixels</th></tr></thead>
            <tbody>
              {payload.sapReconstruction.map((r) => (
                <tr key={r.quarter}>
                  <td className="mono">{r.quarter}</td>
                  <td className="mono">{r.matchedCadences.toLocaleString()}</td>
                  <td className="mono">{r.medianAbsDiff}</td>
                  <td className="mono">{r.correlation}</td>
                  <td className="mono">{r.optPixels}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (payload.kind === 'literature_summary') {
    return (
      <div className="lit-grid">
        {payload.items.map((it) => (
          <article key={it.source} className="lit-item">
            <div className="technical muted-copy">{it.source}</div>
            <h4>{it.status}</h4>
            <p>{it.summary}</p>
          </article>
        ))}
      </div>
    );
  }

  return null;
}

export function ArchivePage() {
  const { evidenceKey } = useParams();
  const [assets, setAssets] = useState([]);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [phaseFilter, setPhaseFilter] = useState('ALL');
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/api/archive')
      .then((d) => setAssets(d.assets || []))
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    if (!evidenceKey) {
      setSelected(null);
      return;
    }
    apiFetch(`/api/archive/${evidenceKey}`)
      .then(setSelected)
      .catch((err) => setError(err.message));
  }, [evidenceKey]);

  const filtered = assets.filter((a) => {
    if (phaseFilter !== 'ALL' && String(a.phase.number) !== phaseFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return a.evidenceKey.toLowerCase().includes(q) || a.title.toLowerCase().includes(q) || a.category.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="page-stack">
      <div className="page-register technical">
        <span className="page-register__title"><span className="register-index">AR</span> Case archive</span>
        <span className="page-register__rule" aria-hidden="true" />
        <span className="page-register__id">{assets.length} AUTHORIZED RECORDS</span>
      </div>

      {error && <div className="error-banner" role="alert">{error}</div>}

      <div className="archive-layout">
        <aside className="archive-sidebar">
          <div className="archive-filters">
            <label className="field-stack">
              <span className="technical">Search Archive</span>
              <input type="text" className="text-input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ID or title…" />
            </label>
            <label className="field-stack">
              <span className="technical">Phase Filter</span>
              <select className="select-input" value={phaseFilter} onChange={(e) => setPhaseFilter(e.target.value)}>
                <option value="ALL">All Unlocked Phases</option>
                <option value="1">Phase 01</option>
                <option value="2">Phase 02</option>
                <option value="3">Phase 03</option>
                <option value="4">Phase 04</option>
                <option value="5">Phase 05</option>
              </select>
            </label>
          </div>

          <ul className="archive-list">
            {filtered.map((a) => (
              <li key={a.evidenceKey}>
                <Link to={`/archive/${a.evidenceKey}`} className={`archive-item ${evidenceKey === a.evidenceKey ? 'is-active' : ''}`}>
                  <span className="technical archive-item__id">{a.evidenceKey} · P0{a.phase.number}</span>
                  <strong>{a.title}</strong>
                  <span className="technical muted-copy">{a.category}</span>
                </Link>
              </li>
            ))}
            {filtered.length === 0 && <li className="muted-copy">No authorized records match your filter.</li>}
          </ul>
        </aside>

        <section className="archive-viewer">
          {selected ? (
            <div className="evidence-detail">
              <div className="evidence-detail__head">
                <span className="technical kicker-label">{selected.evidenceKey} · {selected.category}</span>
                <h2>{selected.title}</h2>
                <p>{selected.description}</p>
                <div className="evidence-provenance technical">
                  <span>SOURCE: {selected.provenance?.source}</span>
                  <span>CHECKSUM: {selected.checksum}</span>
                </div>
              </div>

              {selected.evidenceKey === 'EV-02-LC' && (
                <div style={{ marginBottom: '1rem' }}>
                  <Link to="/mission/the-crime-scene/data-lab" className="submit-button" style={{ textDecoration: 'none', display: 'inline-flex', width: 'auto' }}>
                    <span>Open in Visual Data Lab</span>
                  </Link>
                </div>
              )}

              <EvidencePayloadView evidence={selected} />
            </div>
          ) : (
            <div className="empty-viewer">
              <span className="technical muted-copy">SELECT AN EVIDENCE RECORD FROM THE INDEX</span>
              <p>Only evidence belonging to your team’s unlocked phases is accessible here.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
