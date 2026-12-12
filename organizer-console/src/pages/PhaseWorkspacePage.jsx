import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../lib/api.js';
import { QuestionControl } from '../components/QuestionControl.jsx';
import { VisualDataLab } from '../components/VisualDataLab.jsx';
import { EvidencePayloadView } from './ArchivePage.jsx';

function formatReviewAnswer(q, ans) {
  if (!ans) return '—';
  if (ans.optionKey) {
    const opt = q.options?.find((o) => o.optionKey === ans.optionKey);
    return opt ? opt.label : ans.optionKey;
  }
  if (Array.isArray(ans.optionKeys)) {
    return ans.optionKeys.join(', ') || 'None selected';
  }
  if (ans.text !== undefined) return ans.text;
  if (ans.value !== undefined) {
    return ans.uncertainty !== undefined
      ? `${ans.value} ± ${ans.uncertainty} ${ans.unit || ''}`.trim()
      : `${ans.value} ${ans.unit || ''}`.trim();
  }
  if (ans.pairs) return Object.entries(ans.pairs).map(([k, v]) => `${k} → ${v}`).join(' | ');
  if (Array.isArray(ans.order)) return ans.order.join(' → ');
  if (ans.verdictStatus) return `${ans.verdictStatus} (Evidence: ${(ans.evidenceIds || []).join(', ')}; Limits: ${(ans.limitationCodes || []).join(', ')})`;
  if (ans.note !== undefined) return ans.note || '(Empty note)';
  return JSON.stringify(ans);
}

export function PhaseWorkspacePage({ mode = 'workspace', eventState }) {
  const { phaseSlug } = useParams();
  const navigate = useNavigate();

  const [phase, setPhase] = useState(null);
  const [responses, setResponses] = useState({});
  const [saveState, setSaveState] = useState('idle'); // idle | saving | saved | error
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const [activeEvidenceKey, setActiveEvidenceKey] = useState('');
  const [showGuide, setShowGuide] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const idempotencyKeyRef = useRef(`${phaseSlug}-${crypto.randomUUID ? crypto.randomUUID() : Date.now()}`);
  const saveTimerRef = useRef(null);

  useEffect(() => {
    idempotencyKeyRef.current = `${phaseSlug}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    let cancelled = false;
    setLoading(true);
    apiFetch(`/api/phases/${phaseSlug}`)
      .then((data) => {
        if (cancelled) return;
        setPhase(data.phase);
        setResponses(data.phase.drafts || {});
        setLastSavedAt(data.phase.lastSavedAt);
        setActiveEvidenceKey(data.phase.evidence?.[0]?.evidenceKey || '');
        setError('');
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [phaseSlug]);

  const flushDraft = useCallback(async (nextResponses) => {
    if (!phase || phase.status === 'SUBMITTED' || eventState?.status !== 'RUNNING') return;
    setSaveState('saving');
    try {
      const res = await apiFetch(`/api/phases/${phaseSlug}/draft`, {
        method: 'PUT',
        body: { responses: nextResponses },
      });
      setLastSavedAt(res.savedAt);
      setSaveState('saved');
    } catch {
      setSaveState('error');
    }
  }, [phase, phaseSlug, eventState?.status]);

  function updateAnswer(questionId, value) {
    const next = { ...responses, [questionId]: value };
    setResponses(next);
    setSaveState('saving');
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      flushDraft(next);
    }, 650);
  }

  async function handleFinalSubmit() {
    if (submitting) return;
    setSubmitting(true);
    setError('');
    try {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      const receipt = await apiFetch(`/api/phases/${phaseSlug}/submit`, {
        method: 'POST',
        body: {
          idempotencyKey: idempotencyKeyRef.current,
          responses,
        },
      });
      navigate(`/receipt/${receipt.receiptCode}`);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  const activeEvidence = useMemo(
    () => phase?.evidence?.find((e) => e.evidenceKey === activeEvidenceKey) || phase?.evidence?.[0] || null,
    [phase, activeEvidenceKey]
  );

  if (loading) return <p className="muted-copy">Loading Phase workspace…</p>;
  if (error && !phase) {
    return (
      <div className="page-stack">
        <div className="error-banner" role="alert">{error}</div>
        <Link to="/mission-control" className="btn-outline technical">Return to Mission Control</Link>
      </div>
    );
  }
  if (!phase) return null;

  const isSubmitted = phase.status === 'SUBMITTED';
  const readOnly = isSubmitted || eventState?.status !== 'RUNNING';
  const pub = phase.publicContent || {};

  if (mode === 'data-lab') {
    return (
      <div className="page-stack">
        <div className="page-register technical">
          <span className="page-register__title"><span className="register-index">0{phase.number}</span> Visual Data Lab</span>
          <span className="page-register__rule" aria-hidden="true" />
          <Link to={`/mission/${phaseSlug}`} className="btn-outline technical">Back to Phase 0{phase.number} Questions</Link>
        </div>
        <VisualDataLab />
      </div>
    );
  }

  if (mode === 'review') {
    return (
      <div className="page-stack">
        <div className="page-register technical">
          <span className="page-register__title"><span className="register-index">0{phase.number}</span> Review & Submit</span>
          <span className="page-register__rule" aria-hidden="true" />
          <span className="page-register__id">{phase.title}</span>
        </div>

        <section className="review-panel">
          <h1>Review Phase 0{phase.number} Responses</h1>
          <p className="warning-copy">
            <strong>Finality Notice:</strong> Once submitted, Phase 0{phase.number} becomes immutable and cannot be edited. Phase 0{Math.min(5, phase.number + 1)} will unlock immediately after submission regardless of score. No correctness feedback is shown upon submission.
          </p>

          {error && <div className="error-banner" role="alert">{error}</div>}

          <div className="review-list">
            {phase.questions.map((q) => {
              const ans = responses[q.id];
              const hasValue = ans && Object.keys(ans).length > 0;
              return (
                <div key={q.id} className="review-item">
                  <div className="review-item__head" style={{ display: 'flex', gap: '.65rem', alignItems: 'baseline', flexWrap: 'wrap' }}>
                    <span className="technical" style={{ color: 'var(--amber)' }}>{q.questionKey}</span>
                    <strong>{q.prompt?.title}</strong>
                  </div>
                  <div className="review-item__val mono">
                    {hasValue ? formatReviewAnswer(q, ans) : <span className="missing-tag">No response entered</span>}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="review-actions">
            <Link to={`/mission/${phaseSlug}`} className="btn-outline technical">Back to Edit</Link>
            <button
              type="button"
              className="submit-button"
              style={{ width: 'auto' }}
              disabled={readOnly || submitting}
              onClick={handleFinalSubmit}
            >
              <span>{submitting ? 'Committing Submission…' : `Confirm Final Submit — Phase 0${phase.number}`}</span>
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <div className="page-register technical">
        <span className="page-register__title"><span className="register-index">0{phase.number}</span> {phase.title}</span>
        <span className="page-register__rule" aria-hidden="true" />
        <span className="page-register__id">
          {isSubmitted
            ? `SUBMITTED (${phase.receiptCode})`
            : saveState === 'saving'
              ? 'AUTOSAVING…'
              : lastSavedAt
                ? `SAVED ${new Date(lastSavedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`
                : 'DRAFT READY'}
        </span>
      </div>

      {isSubmitted && (
        <div className="rule-notice technical" role="status">
          PHASE SUBMITTED & IMMUTABLE — Receipt: <Link to={`/receipt/${phase.receiptCode}`}>{phase.receiptCode}</Link>. You may inspect the evidence below in read-only mode.
        </div>
      )}

      {error && <div className="error-banner" role="alert">{error}</div>}

      <section className="phase-briefing">
        <div className="phase-briefing__main">
          <span className="technical kicker-label">PHASE 0{phase.number} // {phase.maxPoints} POINTS POSSIBLE</span>
          <h1>{phase.title}</h1>
          <p className="mc-lead">{pub.briefing}</p>
          <p className="phase-objective"><strong>Objective:</strong> {pub.objective}</p>
          {pub.revealNote && <p className="phase-caution technical">{pub.revealNote}</p>}
        </div>
        <div className="phase-briefing__actions">
          <button type="button" className="btn-outline technical" onClick={() => setShowGuide((g) => !g)}>
            {showGuide ? 'Hide Field Guide' : 'Show Field Guide'}
          </button>
          {phase.number === 2 && (
            <Link to={`/mission/${phaseSlug}/data-lab`} className="submit-button" style={{ textDecoration: 'none', display: 'inline-flex', width: 'auto' }}>
              <span>Open Full-Screen Data Lab</span>
            </Link>
          )}
        </div>
      </section>

      {showGuide && pub.fieldGuide && (
        <section className="field-guide" aria-label="Beginner Field Guide">
          <h2 className="technical">{pub.fieldGuide.title}</h2>
          <div className="field-guide__grid">
            {pub.fieldGuide.concepts.map((c) => (
              <article key={c.term} className="guide-card">
                <h3>{c.term}</h3>
                <p>{c.definition}</p>
                <dl className="guide-meta">
                  <div><dt className="technical">Units</dt><dd className="mono">{c.units}</dd></div>
                  <div><dt className="technical">Formula</dt><dd className="mono">{c.formula}</dd></div>
                  <div><dt className="technical">Worked Example</dt><dd>{c.example}</dd></div>
                  <div><dt className="technical">Limitation</dt><dd>{c.limitation}</dd></div>
                </dl>
              </article>
            ))}
          </div>
        </section>
      )}

      {phase.number === 2 && (
        <VisualDataLab />
      )}

      {phase.evidence?.length > 0 && (
        <section className="phase-evidence-panel" aria-label="Phase Evidence">
          <div className="evidence-tabs" role="tablist">
            {phase.evidence.map((ev) => (
              <button
                key={ev.evidenceKey}
                type="button"
                role="tab"
                aria-selected={activeEvidence?.evidenceKey === ev.evidenceKey}
                className={`preset-btn technical ${activeEvidence?.evidenceKey === ev.evidenceKey ? 'is-active' : ''}`}
                onClick={() => setActiveEvidenceKey(ev.evidenceKey)}
              >
                {ev.evidenceKey} — {ev.title}
              </button>
            ))}
          </div>
          {activeEvidence && (
            <div className="evidence-detail" style={{ marginTop: '1rem' }}>
              <p className="muted-copy" style={{ marginBottom: '.75rem' }}>{activeEvidence.description}</p>
              <EvidencePayloadView evidence={activeEvidence} />
            </div>
          )}
        </section>
      )}

      <section className="questions-stack" aria-label="Investigation Tasks">
        <div className="section-head">
          <h2 className="technical">INVESTIGATION TASKS</h2>
          <span className="technical muted-copy">{phase.questions.length} STRUCTURED ITEMS</span>
        </div>
        {phase.questions.map((q) => (
          <QuestionControl
            key={q.id}
            question={q}
            value={responses[q.id]}
            disabled={readOnly}
            onChange={(val) => updateAnswer(q.id, val)}
          />
        ))}
      </section>

      {!isSubmitted && (
        <div className="workspace-footer">
          <span className="technical muted-copy">
            {saveState === 'saving' ? 'Saving draft to server…' : 'All changes autosaved to your team session.'}
          </span>
          <Link to={`/mission/${phaseSlug}/review`} className="submit-button" style={{ textDecoration: 'none', display: 'inline-flex', width: 'auto' }}>
            <span>Review & Submit Phase 0{phase.number}</span>
          </Link>
        </div>
      )}
    </div>
  );
}
