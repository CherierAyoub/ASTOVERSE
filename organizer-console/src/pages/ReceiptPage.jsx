import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../lib/api.js';

export function ReceiptPage() {
  const { receiptCode } = useParams();
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch(`/api/receipts/${receiptCode}`)
      .then(setReceipt)
      .catch((err) => setError(err.message));
  }, [receiptCode]);

  if (error) {
    return (
      <div className="page-stack">
        <div className="error-banner" role="alert">{error}</div>
        <Link to="/mission-control" className="btn-outline technical">Return to Mission Control</Link>
      </div>
    );
  }

  if (!receipt) return <p className="muted-copy">Loading submission receipt…</p>;

  return (
    <div className="page-stack">
      <div className="page-register technical">
        <span className="page-register__title"><span className="register-index">RC</span> Neutral receipt</span>
        <span className="page-register__rule" aria-hidden="true" />
        <span className="page-register__id">{receipt.receiptCode}</span>
      </div>

      <section className="receipt-card" aria-labelledby="receipt-heading">
        <span className="technical kicker-label">OBSERVATORY 07 // IMMUTABLE ARCHIVE RECEIPT</span>
        <h1 id="receipt-heading">SUBMISSION RECEIVED</h1>
        <p className="receipt-copy">
          Your team’s responses for <strong>Phase 0{receipt.phaseNumber} — {receipt.phaseTitle}</strong> have been recorded and locked. In accordance with competition rules, correctness and scores remain sealed until the organizer-triggered final reveal.
        </p>

        <dl className="receipt-meta">
          <div><dt className="technical">Receipt ID</dt><dd className="mono">{receipt.receiptCode}</dd></div>
          <div><dt className="technical">Team</dt><dd>{receipt.teamName}</dd></div>
          <div><dt className="technical">Phase</dt><dd>Phase 0{receipt.phaseNumber} — {receipt.phaseTitle}</dd></div>
          <div><dt className="technical">Server Timestamp (UTC)</dt><dd className="mono">{new Date(receipt.submittedAt).toISOString()}</dd></div>
        </dl>

        <div className="receipt-actions">
          {receipt.nextPhaseSlug ? (
            <Link to={`/mission/${receipt.nextPhaseSlug}`} className="submit-button" style={{ textDecoration: 'none', display: 'inline-flex', width: 'auto' }}>
              <span>Proceed to Next Phase</span>
            </Link>
          ) : (
            <Link to="/cosmic-vault" className="submit-button" style={{ textDecoration: 'none', display: 'inline-flex', width: 'auto' }}>
              <span>Proceed to Cosmic Vault</span>
            </Link>
          )}
          <Link to="/mission-control" className="btn-outline technical">Mission Control</Link>
        </div>
      </section>
    </div>
  );
}
