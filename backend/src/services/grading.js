/**
 * Deterministic server-side grading engine for ASTRODETECTIVE.
 * Never expose GradingRule or privateGradingTrace to participant endpoints.
 */

const UNIT_CONVERSIONS = {
  // Time units -> days
  d: { canonical: 'd', factor: 1 },
  day: { canonical: 'd', factor: 1 },
  days: { canonical: 'd', factor: 1 },
  h: { canonical: 'd', factor: 1 / 24 },
  hr: { canonical: 'd', factor: 1 / 24 },
  hrs: { canonical: 'd', factor: 1 / 24 },
  hour: { canonical: 'd', factor: 1 / 24 },
  hours: { canonical: 'd', factor: 1 / 24 },
  min: { canonical: 'd', factor: 1 / 1440 },
  mins: { canonical: 'd', factor: 1 / 1440 },
  minute: { canonical: 'd', factor: 1 / 1440 },
  minutes: { canonical: 'd', factor: 1 / 1440 },
  s: { canonical: 'd', factor: 1 / 86400 },
  sec: { canonical: 'd', factor: 1 / 86400 },
  seconds: { canonical: 'd', factor: 1 / 86400 },
  // Depth units -> ppm
  ppm: { canonical: 'ppm', factor: 1 },
  fraction: { canonical: 'ppm', factor: 1e6 },
  frac: { canonical: 'ppm', factor: 1e6 },
  '%': { canonical: 'ppm', factor: 1e4 },
  percent: { canonical: 'ppm', factor: 1e4 },
  // Temperature -> K
  k: { canonical: 'K', factor: 1 },
  kelvin: { canonical: 'K', factor: 1 },
  // Angle -> arcsec
  arcsec: { canonical: 'arcsec', factor: 1 },
  // Time coordinate -> BKJD
  bkjd: { canonical: 'BKJD', factor: 1 },
  // Dimensionless
  count: { canonical: 'count', factor: 1 },
  rows: { canonical: 'count', factor: 1 },
  cadences: { canonical: 'count', factor: 1 },
  pixels: { canonical: 'count', factor: 1 },
  none: { canonical: 'none', factor: 1 },
};

export function normalizeNumericString(raw) {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().replace(/,/g, '.').replace(/\s+/g, '');
  if (!cleaned) return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

export function convertToCanonicalUnit(value, unit, allowedUnits = null) {
  const num = normalizeNumericString(value);
  if (num === null) return { ok: false, reason: 'invalid_number' };
  const rawUnit = typeof unit === 'string' ? unit.trim().toLowerCase() : 'none';
  const spec = UNIT_CONVERSIONS[rawUnit];
  if (!spec) return { ok: false, reason: `unsupported_unit:${rawUnit}` };
  if (Array.isArray(allowedUnits) && allowedUnits.length > 0) {
    const normalizedAllowed = allowedUnits.map((u) => u.toLowerCase());
    if (!normalizedAllowed.includes(rawUnit) && !normalizedAllowed.includes(spec.canonical.toLowerCase())) {
      return { ok: false, reason: `disallowed_unit:${rawUnit}` };
    }
  }
  return { ok: true, value: num * spec.factor, canonicalUnit: spec.canonical, rawValue: num, rawUnit };
}

function roundPoints(val) {
  return Math.round(val * 1000) / 1000;
}

export function gradeQuestion(question, gradingRule, rawResponse) {
  const maxPoints = Number(question.maxPoints) || 0;
  const rule = typeof gradingRule.privateRuleJson === 'string'
    ? JSON.parse(gradingRule.privateRuleJson)
    : gradingRule.privateRuleJson;

  const response = rawResponse ?? {};
  const ruleType = gradingRule.ruleType;

  if (ruleType === 'free_note') {
    return {
      awardedPoints: 0,
      maxPoints: 0,
      normalizedResponse: { note: typeof response.note === 'string' ? response.note.trim() : '' },
      trace: { ruleType, noteRecorded: Boolean(response.note?.trim()) },
    };
  }

  if (ruleType === 'single_choice') {
    const selected = typeof response.optionKey === 'string' ? response.optionKey.trim() : '';
    const accepted = rule.acceptedOptions ?? [rule.acceptedOption];
    const correct = accepted.includes(selected);
    return {
      awardedPoints: correct ? maxPoints : 0,
      maxPoints,
      normalizedResponse: { optionKey: selected },
      trace: { ruleType, selected, accepted, correct },
    };
  }

  if (ruleType === 'short_text') {
    const rawText = typeof response.text === 'string' ? response.text.trim() : '';
    const norm = rawText.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const acceptedNorms = (rule.acceptedNormalized ?? []).map((s) => String(s).toUpperCase().replace(/[^A-Z0-9]/g, ''));
    const correct = norm.length > 0 && acceptedNorms.includes(norm);
    return {
      awardedPoints: correct ? maxPoints : 0,
      maxPoints,
      normalizedResponse: { text: rawText, normalized: norm },
      trace: { ruleType, normalized: norm, correct },
    };
  }

  if (ruleType === 'multi_select' || ruleType === 'evidence_selection') {
    const rawArr = Array.isArray(response.optionKeys) ? response.optionKeys : [];
    const selectedSet = [...new Set(rawArr.map((x) => String(x).trim()).filter(Boolean))];
    const acceptedSet = new Set(rule.acceptedSet ?? []);
    const hits = selectedSet.filter((k) => acceptedSet.has(k)).length;
    const extras = selectedSet.filter((k) => !acceptedSet.has(k)).length;

    let awarded = 0;
    if (rule.mode === 'exact') {
      awarded = (hits === acceptedSet.size && extras === 0) ? maxPoints : 0;
    } else {
      // Partial credit with penalty for extra selections
      const perHit = acceptedSet.size > 0 ? maxPoints / acceptedSet.size : 0;
      const penaltyPerExtra = rule.extraPenaltyFactor ? perHit * rule.extraPenaltyFactor : perHit * 0.5;
      awarded = Math.max(0, Math.min(maxPoints, hits * perHit - extras * penaltyPerExtra));
    }
    return {
      awardedPoints: roundPoints(awarded),
      maxPoints,
      normalizedResponse: { optionKeys: selectedSet.sort() },
      trace: { ruleType, selectedCount: selectedSet.length, hits, extras, expectedCount: acceptedSet.size, awarded: roundPoints(awarded) },
    };
  }

  if (ruleType === 'numeric') {
    const conv = convertToCanonicalUnit(response.value, response.unit ?? rule.defaultUnit ?? 'none', rule.allowedUnits);
    if (!conv.ok) {
      return {
        awardedPoints: 0,
        maxPoints,
        normalizedResponse: { value: response.value ?? null, unit: response.unit ?? null, error: conv.reason },
        trace: { ruleType, error: conv.reason },
      };
    }
    const target = Number(rule.target);
    const absTol = Number(rule.absTolerance ?? 0);
    const relTol = Number(rule.relTolerance ?? 0);
    const tol = Math.max(absTol, Math.abs(target) * relTol);
    const diff = Math.abs(conv.value - target);
    const correct = diff <= tol;
    return {
      awardedPoints: correct ? maxPoints : 0,
      maxPoints,
      normalizedResponse: { canonicalValue: conv.value, canonicalUnit: conv.canonicalUnit },
      trace: { ruleType, canonicalValue: conv.value, target, diff, tol, correct },
    };
  }

  if (ruleType === 'numeric_uncertainty') {
    const valConv = convertToCanonicalUnit(response.value, response.unit ?? rule.defaultUnit ?? 'none', rule.allowedUnits);
    const uncConv = convertToCanonicalUnit(response.uncertainty, response.unit ?? rule.defaultUnit ?? 'none', rule.allowedUnits);
    if (!valConv.ok || !uncConv.ok) {
      return {
        awardedPoints: 0,
        maxPoints,
        normalizedResponse: { value: response.value ?? null, uncertainty: response.uncertainty ?? null, unit: response.unit ?? null },
        trace: { ruleType, valError: valConv.reason ?? null, uncError: uncConv.reason ?? null },
      };
    }
    const valOk = Math.abs(valConv.value - Number(rule.target)) <= Number(rule.valueTolerance);
    const uncOk = Math.abs(uncConv.value - Number(rule.targetUncertainty)) <= Number(rule.uncertaintyTolerance);
    let awarded = 0;
    if (valOk && uncOk) awarded = maxPoints;
    else if (valOk) awarded = roundPoints(maxPoints * 0.7);
    return {
      awardedPoints: awarded,
      maxPoints,
      normalizedResponse: { value: valConv.value, uncertainty: uncConv.value, unit: valConv.canonicalUnit },
      trace: { ruleType, valOk, uncOk, val: valConv.value, unc: uncConv.value, awarded },
    };
  }

  if (ruleType === 'matching') {
    const pairs = typeof response.pairs === 'object' && response.pairs !== null ? response.pairs : {};
    const expected = rule.acceptedPairs ?? {};
    const keys = Object.keys(expected);
    let hits = 0;
    const normalizedPairs = {};
    for (const k of keys) {
      const got = typeof pairs[k] === 'string' ? pairs[k].trim() : '';
      normalizedPairs[k] = got;
      const allowedForK = Array.isArray(expected[k]) ? expected[k] : [expected[k]];
      if (allowedForK.includes(got)) hits += 1;
    }
    const awarded = keys.length > 0 ? roundPoints((hits / keys.length) * maxPoints) : 0;
    return {
      awardedPoints: awarded,
      maxPoints,
      normalizedResponse: { pairs: normalizedPairs },
      trace: { ruleType, hits, total: keys.length, awarded },
    };
  }

  if (ruleType === 'ordering') {
    const order = Array.isArray(response.order) ? response.order.map((x) => String(x).trim()) : [];
    const expected = rule.acceptedOrder ?? [];
    let hits = 0;
    for (let i = 0; i < expected.length; i += 1) {
      if (order[i] === expected[i]) hits += 1;
    }
    const awarded = expected.length > 0 ? roundPoints((hits / expected.length) * maxPoints) : 0;
    return {
      awardedPoints: awarded,
      maxPoints,
      normalizedResponse: { order },
      trace: { ruleType, hits, total: expected.length, awarded },
    };
  }

  if (ruleType === 'structured_verdict') {
    const status = typeof response.verdictStatus === 'string' ? response.verdictStatus.trim() : '';
    const evidenceIds = Array.isArray(response.evidenceIds) ? [...new Set(response.evidenceIds.map((x) => String(x).trim()))] : [];
    const limitationCodes = Array.isArray(response.limitationCodes) ? [...new Set(response.limitationCodes.map((x) => String(x).trim()))] : [];

    const acceptedStatuses = rule.acceptedStatuses ?? [];
    const requiredEvMin = Number(rule.minEvidenceCount ?? 2);
    const validEvPool = new Set(rule.validEvidenceIds ?? []);
    const validLimPool = new Set(rule.validLimitationCodes ?? []);
    const requiredLimMin = Number(rule.minLimitationCount ?? 2);

    const statusOk = acceptedStatuses.includes(status);
    const validEvHits = evidenceIds.filter((id) => validEvPool.has(id)).length;
    const validLimHits = limitationCodes.filter((c) => validLimPool.has(c)).length;

    let awarded = 0;
    if (statusOk) awarded += maxPoints * 0.4;
    if (validEvHits >= requiredEvMin) awarded += maxPoints * 0.3;
    else if (validEvHits > 0) awarded += maxPoints * 0.15;
    if (validLimHits >= requiredLimMin) awarded += maxPoints * 0.3;
    else if (validLimHits > 0) awarded += maxPoints * 0.15;

    return {
      awardedPoints: roundPoints(Math.min(maxPoints, awarded)),
      maxPoints,
      normalizedResponse: { verdictStatus: status, evidenceIds: evidenceIds.sort(), limitationCodes: limitationCodes.sort() },
      trace: { ruleType, statusOk, validEvHits, validLimHits, awarded: roundPoints(Math.min(maxPoints, awarded)) },
    };
  }

  return {
    awardedPoints: 0,
    maxPoints,
    normalizedResponse: response,
    trace: { ruleType, error: 'unknown_rule_type' },
  };
}
