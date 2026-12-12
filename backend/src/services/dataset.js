import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'csv-parse/sync';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BACKEND_ROOT = path.resolve(__dirname, '..', '..');
const PARTICIPANT_CSV_PATH = path.join(BACKEND_ROOT, 'data', 'participant', 'ASTRODETECTIVE_Participant_Data_Q03_Q07_Q11_Q15.csv');
const TPF_JSON_PATH = path.join(BACKEND_ROOT, 'data', 'participant', 'tpf_stamps.json');

let cachedRows = null;
let cachedTpf = null;

function toNum(val) {
  if (val === undefined || val === null) return null;
  const s = String(val).trim();
  if (!s || s.toLowerCase() === 'nan' || s.toLowerCase() === 'none') return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export function loadParticipantRows() {
  if (cachedRows) return cachedRows;
  const raw = fs.readFileSync(PARTICIPANT_CSV_PATH, 'utf-8');
  const records = parse(raw, { columns: true, skip_empty_lines: true });

  cachedRows = records.map((r, idx) => ({
    rowIndex: idx + 1,
    source_filename: r.source_filename,
    quarter: Number(r.quarter),
    kepler_id: Number(r.kepler_id),
    filever: r.filever,
    timesys: r.timesys,
    timeunit: r.timeunit,
    time: toNum(r.time),
    bjd_full: toNum(r.bjd_full),
    cadenceno: toNum(r.cadenceno),
    sap_flux: toNum(r.sap_flux),
    sap_flux_err: toNum(r.sap_flux_err),
    pdcsap_flux: toNum(r.pdcsap_flux),
    pdcsap_flux_err: toNum(r.pdcsap_flux_err),
    sap_quality: toNum(r.sap_quality) ?? 0,
    sap_bkg: toNum(r.sap_bkg),
    sap_bkg_err: toNum(r.sap_bkg_err),
    pos_corr1: toNum(r.pos_corr1),
    pos_corr2: toNum(r.pos_corr2),
  }));
  return cachedRows;
}

export function loadTpfStamps() {
  if (cachedTpf) return cachedTpf;
  if (!fs.existsSync(TPF_JSON_PATH)) return {};
  cachedTpf = JSON.parse(fs.readFileSync(TPF_JSON_PATH, 'utf-8'));
  return cachedTpf;
}

function filterRows(rows, { quarter, timeMin, timeMax, qualityFilter }) {
  let result = rows;
  if (quarter && quarter !== 'ALL') {
    const qNum = Number(quarter);
    result = result.filter((r) => r.quarter === qNum);
  }
  if (timeMin !== undefined && timeMin !== null && !Number.isNaN(Number(timeMin))) {
    const tMin = Number(timeMin);
    result = result.filter((r) => r.time !== null && r.time >= tMin);
  }
  if (timeMax !== undefined && timeMax !== null && !Number.isNaN(Number(timeMax))) {
    const tMax = Number(timeMax);
    result = result.filter((r) => r.time !== null && r.time <= tMax);
  }
  if (qualityFilter === 'ZERO_ONLY') {
    result = result.filter((r) => r.sap_quality === 0);
  } else if (qualityFilter === 'NONZERO_ONLY') {
    result = result.filter((r) => r.sap_quality !== 0);
  }
  return result;
}

function computeStats(rows, fluxColumn = 'pdcsap_flux') {
  const values = [];
  let missingTime = 0;
  let missingFlux = 0;
  let flaggedCount = 0;

  for (const r of rows) {
    if (r.time === null) missingTime += 1;
    if (r.sap_quality !== 0) flaggedCount += 1;
    const v = r[fluxColumn];
    if (v === null || v === undefined) {
      missingFlux += 1;
    } else {
      values.push(v);
    }
  }

  if (values.length === 0) {
    return {
      totalRows: rows.length,
      validFluxCount: 0,
      missingTime,
      missingFlux,
      flaggedCount,
      median: null,
      mean: null,
      min: null,
      max: null,
    };
  }

  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
  const sum = values.reduce((a, b) => a + b, 0);

  return {
    totalRows: rows.length,
    validFluxCount: values.length,
    missingTime,
    missingFlux,
    flaggedCount,
    median: Number(median.toFixed(4)),
    mean: Number((sum / values.length).toFixed(4)),
    min: Number(sorted[0].toFixed(4)),
    max: Number(sorted[sorted.length - 1].toFixed(4)),
  };
}

export function queryDatasetRows({ quarter = 'ALL', timeMin, timeMax, qualityFilter = 'ALL', page = 1, pageSize = 50 }) {
  const all = loadParticipantRows();
  const filtered = filterRows(all, { quarter, timeMin, timeMax, qualityFilter });
  const safePageSize = Math.min(200, Math.max(10, Number(pageSize) || 50));
  const totalPages = Math.max(1, Math.ceil(filtered.length / safePageSize));
  const safePage = Math.min(totalPages, Math.max(1, Number(page) || 1));
  const start = (safePage - 1) * safePageSize;
  const rows = filtered.slice(start, start + safePageSize);

  return {
    totalUnfiltered: all.length,
    totalFiltered: filtered.length,
    hiddenCount: all.length - filtered.length,
    page: safePage,
    pageSize: safePageSize,
    totalPages,
    rows,
  };
}

export function queryDatasetChart({
  quarter = 'ALL',
  timeMin,
  timeMax,
  qualityFilter = 'ALL',
  fluxColumn = 'pdcsap_flux',
  maxPoints = 1800,
}) {
  const all = loadParticipantRows();
  const filtered = filterRows(all, { quarter, timeMin, timeMax, qualityFilter });
  const validCol = ['pdcsap_flux', 'sap_flux', 'sap_bkg'].includes(fluxColumn) ? fluxColumn : 'pdcsap_flux';
  const errCol = validCol === 'sap_flux' ? 'sap_flux_err' : validCol === 'pdcsap_flux' ? 'pdcsap_flux_err' : 'sap_bkg_err';

  const stats = computeStats(filtered, validCol);

  // Only rows with valid time can be plotted on the time axis
  const plottable = filtered.filter((r) => r.time !== null);
  const limit = Math.min(3600, Math.max(200, Number(maxPoints) || 1800));

  let points = [];
  let downsampled = false;

  if (plottable.length <= limit) {
    points = plottable.map((r) => ({
      rowIndex: r.rowIndex,
      quarter: r.quarter,
      time: r.time,
      cadenceno: r.cadenceno,
      flux: r[validCol],
      fluxErr: r[errCol],
      sapFlux: r.sap_flux,
      pdcsapFlux: r.pdcsap_flux,
      sapQuality: r.sap_quality,
    }));
  } else {
    downsampled = true;
    const buckets = Math.floor(limit / 2);
    const bucketSize = plottable.length / buckets;
    for (let i = 0; i < buckets; i += 1) {
      const startIdx = Math.floor(i * bucketSize);
      const endIdx = Math.min(plottable.length, Math.floor((i + 1) * bucketSize));
      let minRow = null;
      let maxRow = null;
      for (let j = startIdx; j < endIdx; j += 1) {
        const row = plottable[j];
        const v = row[validCol];
        if (v === null) continue;
        if (!minRow || v < minRow[validCol]) minRow = row;
        if (!maxRow || v > maxRow[validCol]) maxRow = row;
      }
      const chosen = [];
      if (minRow) chosen.push(minRow);
      if (maxRow && maxRow !== minRow) chosen.push(maxRow);
      chosen.sort((a, b) => a.time - b.time);
      for (const r of chosen) {
        points.push({
          rowIndex: r.rowIndex,
          quarter: r.quarter,
          time: r.time,
          cadenceno: r.cadenceno,
          flux: r[validCol],
          fluxErr: r[errCol],
          sapFlux: r.sap_flux,
          pdcsapFlux: r.pdcsap_flux,
          sapQuality: r.sap_quality,
        });
      }
    }
  }

  return {
    totalUnfiltered: all.length,
    totalFiltered: filtered.length,
    hiddenCount: all.length - filtered.length,
    plottableCount: plottable.length,
    returnedPoints: points.length,
    downsampled,
    fluxColumn: validCol,
    stats,
    points,
  };
}
