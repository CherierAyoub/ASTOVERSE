import { useEffect, useMemo, useRef, useState } from 'react';
import Plotly from 'plotly.js-dist-min';
import { apiFetch } from '../lib/api.js';

const PRESET_WINDOWS = [
  { id: 'full', label: 'Full 4-Quarter Baseline', quarter: 'ALL', timeMin: '', timeMax: '' },
  { id: 'win-q3', label: 'WIN-Q3 (314.97 ± 1.5 d)', quarter: '3', timeMin: '313.47', timeMax: '316.47' },
  { id: 'win-q7', label: 'WIN-Q7 (699.82 ± 1.5 d)', quarter: '7', timeMin: '698.32', timeMax: '701.32' },
  { id: 'win-q11', label: 'WIN-Q11 (1084.67 ± 1.5 d)', quarter: '11', timeMin: '1083.17', timeMax: '1086.17' },
  { id: 'win-q15', label: 'WIN-Q15 (1469.51 ± 1.5 d)', quarter: '15', timeMin: '1468.01', timeMax: '1471.01' },
  { id: 'ctrl-q3', label: 'CTRL-Q3-A (300.21 ± 1.5 d)', quarter: '3', timeMin: '298.71', timeMax: '301.71' },
  { id: 'ctrl-q11', label: 'CTRL-Q11-B (1065.21 ± 1.5 d)', quarter: '11', timeMin: '1063.71', timeMax: '1066.71' },
];

function decodeQualityBits(q) {
  if (!q || q === 0) return '0 (Nominal)';
  const bits = [];
  if (q & 32) bits.push('32:RW-Desat');
  if (q & 128) bits.push('128:CR-Aperture');
  if (q & 8192) bits.push('8192:CR-Collateral');
  if (q & 32768) bits.push('32768:NotFinePoint');
  return bits.length > 0 ? `${q} [${bits.join(' + ')}]` : `${q} [Other bit]`;
}

export function VisualDataLab({ datasetKey = 'kepler452-q3-q7-q11-q15' }) {
  const [meta, setMeta] = useState(null);
  const [quarter, setQuarter] = useState('ALL');
  const [qualityFilter, setQualityFilter] = useState('ALL');
  const [fluxColumn, setFluxColumn] = useState('pdcsap_flux');
  const [timeMin, setTimeMin] = useState('');
  const [timeMax, setTimeMax] = useState('');
  const [activePreset, setActivePreset] = useState('full');
  const [page, setPage] = useState(1);

  const [chartData, setChartData] = useState(null);
  const [tableData, setTableData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Formula Bench state
  const [fBaseline, setFBaseline] = useState('');
  const [fEvent, setFEvent] = useState('');
  const [tStartBench, setTStartBench] = useState('314.970000');
  const [tEndBench, setTEndBench] = useState('1469.512668');
  const [epochsBench, setEpochsBench] = useState('3');

  const plotRef = useRef(null);

  useEffect(() => {
    apiFetch(`/api/datasets/${datasetKey}/meta`)
      .then(setMeta)
      .catch((err) => setError(err.message));
  }, [datasetKey]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const params = new URLSearchParams({
      quarter,
      qualityFilter,
      fluxColumn,
      ...(timeMin !== '' ? { timeMin } : {}),
      ...(timeMax !== '' ? { timeMax } : {}),
    });

    Promise.all([
      apiFetch(`/api/datasets/${datasetKey}/chart?${params.toString()}`),
      apiFetch(`/api/datasets/${datasetKey}/rows?${params.toString()}&page=${page}&pageSize=25`),
    ])
      .then(([c, t]) => {
        if (cancelled) return;
        setChartData(c);
        setTableData(t);
        setError('');
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [datasetKey, quarter, qualityFilter, fluxColumn, timeMin, timeMax, page]);

  // Render Plotly chart with bespoke Observatory 07 scientific styling
  useEffect(() => {
    if (!plotRef.current || !chartData) return;

    const q0 = chartData.points.filter((p) => p.sapQuality === 0 && p.flux !== null);
    const qFlag = chartData.points.filter((p) => p.sapQuality !== 0 && p.flux !== null);

    const colLabel = fluxColumn === 'sap_flux'
      ? 'SAP Flux (e⁻/s)'
      : fluxColumn === 'sap_bkg'
        ? 'Background Flux (e⁻/s)'
        : 'PDCSAP Flux (e⁻/s)';

    const traces = [
      {
        name: 'QUALITY = 0',
        type: 'scattergl',
        mode: 'markers',
        x: q0.map((p) => p.time),
        y: q0.map((p) => p.flux),
        text: q0.map((p) => `Q${p.quarter} | Cadence ${p.cadenceno} | Row ${p.rowIndex}`),
        marker: { color: '#1d4ed8', size: 4.5, opacity: 0.85 },
        hovertemplate: '<b>BKJD %{x:.5f} d</b><br>' + colLabel + ': %{y:.2f}<br>%{text}<extra></extra>',
      },
      {
        name: 'QUALITY != 0 (Flagged)',
        type: 'scattergl',
        mode: 'markers',
        x: qFlag.map((p) => p.time),
        y: qFlag.map((p) => p.flux),
        text: qFlag.map((p) => `Q${p.quarter} | Flag ${decodeQualityBits(p.sapQuality)} | Row ${p.rowIndex}`),
        marker: { color: '#d97706', symbol: 'x', size: 7, line: { width: 1.5, color: '#d97706' } },
        hovertemplate: '<b>BKJD %{x:.5f} d</b><br>' + colLabel + ': %{y:.2f}<br>%{text}<extra></extra>',
      },
    ];

    const layout = {
      paper_bgcolor: '#ffffff',
      plot_bgcolor: '#f8fafc',
      margin: { l: 74, r: 24, t: 54, b: 54 },
      font: { family: 'IBM Plex Mono, monospace', size: 11, color: '#334155' },
      title: {
        text: `${colLabel} vs Time (BKJD, TDB) — ${chartData.returnedPoints.toLocaleString()} plotted pts${chartData.downsampled ? ' (min-max envelope)' : ''}`,
        font: { family: 'Space Grotesk Variable, sans-serif', size: 13, color: '#0f172a' },
        x: 0.01,
        xanchor: 'left',
      },
      xaxis: {
        title: { text: 'Time [BKJD = BJD_TDB − 2,454,833 d]', font: { size: 11, color: '#475569' } },
        gridcolor: '#e2e8f0',
        zerolinecolor: '#cbd5e1',
        tickcolor: '#cbd5e1',
      },
      yaxis: {
        title: { text: colLabel, font: { size: 11, color: '#475569' } },
        gridcolor: '#e2e8f0',
        zerolinecolor: '#cbd5e1',
        tickcolor: '#cbd5e1',
        tickformat: '.1f',
      },
      legend: {
        orientation: 'h',
        x: 1,
        xanchor: 'right',
        y: 1.13,
        bgcolor: 'rgba(255,255,255,0.9)',
        font: { size: 11, color: '#0f172a' },
      },
      hovermode: 'closest',
    };

    const config = {
      responsive: true,
      displaylogo: false,
      modeBarButtonsToRemove: ['lasso2d', 'select2d', 'autoScale2d'],
    };

    Plotly.newPlot(plotRef.current, traces, layout, config);
  }, [chartData, fluxColumn]);

  function applyPreset(preset) {
    setActivePreset(preset.id);
    setQuarter(preset.quarter);
    setTimeMin(preset.timeMin);
    setTimeMax(preset.timeMax);
    setPage(1);
  }

  const depthResult = useMemo(() => {
    const b = Number(fBaseline);
    const e = Number(fEvent);
    if (!Number.isFinite(b) || !Number.isFinite(e) || b <= 0) return null;
    const frac = (b - e) / b;
    return {
      fraction: frac.toFixed(6),
      percent: (frac * 100).toFixed(4),
      ppm: (frac * 1e6).toFixed(1),
    };
  }, [fBaseline, fEvent]);

  const periodResult = useMemo(() => {
    const t0 = Number(tStartBench);
    const tE = Number(tEndBench);
    const n = Number(epochsBench);
    if (!Number.isFinite(t0) || !Number.isFinite(tE) || !Number.isFinite(n) || n === 0) return null;
    return ((tE - t0) / n).toFixed(6);
  }, [tStartBench, tEndBench, epochsBench]);

  return (
    <section className="datalab-shell" aria-label="Visual Data Lab">
      <div className="datalab-rail">
        <div>
          <span className="technical kicker-label">INSTRUMENT // VISUAL DATA LAB</span>
          <h3 className="datalab-title">{meta?.title ?? 'Kepler Photometric Subset (Q3, Q7, Q11, Q15)'}</h3>
          <p className="datalab-provenance technical">
            PROVENANCE: NASA MAST DR25 · {meta?.manifest?.rows?.toLocaleString() ?? '18,279'} ROWS × 22 COLS · SHA256: {meta?.checksum?.slice(0, 14) ?? 'df99805d260b80'}…
          </p>
        </div>
        <div className="datalab-presets" role="group" aria-label="Window presets">
          {PRESET_WINDOWS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`preset-btn technical ${activePreset === p.id ? 'is-active' : ''}`}
              onClick={() => applyPreset(p)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="datalab-controls">
        <label className="control-field">
          <span className="technical">Quarter</span>
          <select value={quarter} onChange={(e) => { setQuarter(e.target.value); setActivePreset('custom'); setPage(1); }}>
            <option value="ALL">All (Q3, Q7, Q11, Q15)</option>
            <option value="3">Q3</option>
            <option value="7">Q7</option>
            <option value="11">Q11</option>
            <option value="15">Q15</option>
          </select>
        </label>

        <label className="control-field">
          <span className="technical">Flux Series</span>
          <select value={fluxColumn} onChange={(e) => setFluxColumn(e.target.value)}>
            <option value="pdcsap_flux">PDCSAP_FLUX (PDC Corrected)</option>
            <option value="sap_flux">SAP_FLUX (Aperture Sum)</option>
            <option value="sap_bkg">SAP_BKG (Sky Background)</option>
          </select>
        </label>

        <label className="control-field">
          <span className="technical">Quality Policy</span>
          <select value={qualityFilter} onChange={(e) => { setQualityFilter(e.target.value); setPage(1); }}>
            <option value="ALL">Preserve All (Raw + Flagged)</option>
            <option value="ZERO_ONLY">QUALITY = 0 Sensitivity Mask</option>
            <option value="NONZERO_ONLY">Flagged Only (QUALITY != 0)</option>
          </select>
        </label>

        <label className="control-field">
          <span className="technical">Time Min (BKJD)</span>
          <input type="text" value={timeMin} placeholder="e.g. 313.5" onChange={(e) => { setTimeMin(e.target.value); setActivePreset('custom'); setPage(1); }} />
        </label>

        <label className="control-field">
          <span className="technical">Time Max (BKJD)</span>
          <input type="text" value={timeMax} placeholder="e.g. 316.5" onChange={(e) => { setTimeMax(e.target.value); setActivePreset('custom'); setPage(1); }} />
        </label>
      </div>

      {chartData && chartData.hiddenCount > 0 && (
        <div className="filter-banner technical" role="status">
          ACTIVE FILTER NOTICE: Showing {chartData.totalFiltered.toLocaleString()} of {chartData.totalUnfiltered.toLocaleString()} raw rows ({chartData.hiddenCount.toLocaleString()} hidden by current filter; raw archive remains unmodified).
        </div>
      )}

      {error && <div className="error-banner" role="alert">{error}</div>}

      <div className="datalab-grid">
        <div className="datalab-plot-wrap">
          {loading && <div className="plot-loading technical">Loading Kepler observations…</div>}
          <div ref={plotRef} className="plotly-canvas" />
        </div>

        <aside className="datalab-inspector">
          <div className="inspector-block">
            <h4 className="technical">Window Inspector</h4>
            {chartData?.stats ? (
              <dl className="inspector-stats">
                <div><dt>Rows in selection</dt><dd>{chartData.stats.totalRows.toLocaleString()}</dd></div>
                <div><dt>Valid flux pts</dt><dd>{chartData.stats.validFluxCount.toLocaleString()}</dd></div>
                <div><dt>Missing time</dt><dd>{chartData.stats.missingTime.toLocaleString()}</dd></div>
                <div><dt>Missing flux</dt><dd>{chartData.stats.missingFlux.toLocaleString()}</dd></div>
                <div><dt>Flagged (Q != 0)</dt><dd>{chartData.stats.flaggedCount.toLocaleString()}</dd></div>
                <div><dt>Median flux</dt><dd>{chartData.stats.median ?? '—'}</dd></div>
                <div><dt>Mean flux</dt><dd>{chartData.stats.mean ?? '—'}</dd></div>
                <div><dt>Min / Max</dt><dd>{chartData.stats.min ?? '—'} / {chartData.stats.max ?? '—'}</dd></div>
              </dl>
            ) : <p className="muted-copy">No statistics available.</p>}
          </div>

          <div className="inspector-block">
            <h4 className="technical">Formula Bench — Depth</h4>
            <div className="bench-inputs">
              <label>
                <span className="technical">F_baseline (e⁻/s)</span>
                <input type="number" step="any" value={fBaseline} onChange={(e) => setFBaseline(e.target.value)} placeholder="e.g. 54210.0" />
              </label>
              <label>
                <span className="technical">F_in_event (e⁻/s)</span>
                <input type="number" step="any" value={fEvent} onChange={(e) => setFEvent(e.target.value)} placeholder="e.g. 54200.1" />
              </label>
            </div>
            {depthResult && (
              <div className="bench-output technical">
                <span>Depth: <strong>{depthResult.ppm} ppm</strong></span>
                <span>Frac: {depthResult.fraction} ({depthResult.percent}%)</span>
              </div>
            )}
          </div>

          <div className="inspector-block">
            <h4 className="technical">Formula Bench — Period</h4>
            <div className="bench-inputs">
              <label>
                <span className="technical">t_0 (BKJD)</span>
                <input type="number" step="any" value={tStartBench} onChange={(e) => setTStartBench(e.target.value)} />
              </label>
              <label>
                <span className="technical">t_E (BKJD)</span>
                <input type="number" step="any" value={tEndBench} onChange={(e) => setTEndBench(e.target.value)} />
              </label>
              <label>
                <span className="technical">ΔEpoch (E)</span>
                <input type="number" step="1" value={epochsBench} onChange={(e) => setEpochsBench(e.target.value)} />
              </label>
            </div>
            {periodResult && (
              <div className="bench-output technical">
                <span>P = <strong>{periodResult} d</strong></span>
              </div>
            )}
          </div>
        </aside>
      </div>

      <div className="datalab-table-section">
        <div className="table-header-row">
          <h4 className="technical">Observation Table (Source Rows)</h4>
          {tableData && (
            <div className="pagination-controls technical">
              <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
              <span>Page {tableData.page} / {tableData.totalPages} ({tableData.totalFiltered.toLocaleString()} rows)</span>
              <button type="button" disabled={page >= tableData.totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
            </div>
          )}
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Row</th>
                <th>Q</th>
                <th>Time (BKJD)</th>
                <th>Cadence</th>
                <th>SAP Flux (e⁻/s)</th>
                <th>PDCSAP Flux (e⁻/s)</th>
                <th>SAP Quality</th>
              </tr>
            </thead>
            <tbody>
              {(tableData?.rows ?? []).map((r) => (
                <tr key={r.rowIndex} className={r.sap_quality !== 0 ? 'is-flagged-row' : ''}>
                  <td className="mono">{r.rowIndex}</td>
                  <td className="mono">Q{r.quarter}</td>
                  <td className="mono">{r.time !== null ? r.time.toFixed(6) : <span className="missing-tag">NaN</span>}</td>
                  <td className="mono">{r.cadenceno ?? '—'}</td>
                  <td className="mono">{r.sap_flux !== null ? r.sap_flux.toFixed(2) : <span className="missing-tag">NaN</span>}</td>
                  <td className="mono">{r.pdcsap_flux !== null ? r.pdcsap_flux.toFixed(2) : <span className="missing-tag">NaN</span>}</td>
                  <td className="mono">{decodeQualityBits(r.sap_quality)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
