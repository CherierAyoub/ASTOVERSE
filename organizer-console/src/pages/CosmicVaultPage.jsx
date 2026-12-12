import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../lib/api.js';

export function CosmicVaultPage({ eventState }) {
  const [phases, setPhases] = useState([]);
  const [vaultReceipt, setVaultReceipt] = useState(null);
  const [sealing, setSealing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/api/phases')
      .then((d) => setPhases(d.phases || []))
      .catch((err) => setError(err.message));
  }, []);

  const allSubmitted = phases.length === 5 && phases.every((p) => p.status === 'SUBMITTED');

  async function handleSealVault() {
    setSealing(true);
    setError('');
    try {
      const res = await apiFetch('/api/vault/seal', { method: 'POST' });
      setVaultReceipt(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setSealing(false);
    }
  }

  return (
    <div className="page-stack">
      <div className="page-register technical">
        <span className="page-register__title"><span className="register-index">05</span> Cosmic vault</span>
        <span className="page-register__rule" aria-hidden="true" />
        <span className="page-register__id">OBSERVATORY 07 // FINAL SEAL</span>
      </div>

      <section className="vault-panel">
        <span className="technical kicker-label">CROSS-PHASE EVIDENCE SYNTHESIS</span>
        <h1>The Cosmic Vault</h1>
        <p className="mc-lead">
          The Cosmic Vault validates that all five Observatory 07 investigation chapters have been submitted and sealed on the server. No client-side code or answer key is exposed; final scores remain sealed until the organizer triggers the official reveal.
        </p>

        {error && <div className="error-banner" role="alert">{error}</div>}

        <div className="vault-chain">
          {phases.map((p) => (
            <div key={p.slug} className={`vault-node ${p.status === 'SUBMITTED' ? 'is-complete' : ''}`}>
              <span className="technical">PHASE 0{p.number}</span>
              <strong>{p.title}</strong>
              <span className="technical">{p.status === 'SUBMITTED' ? `SEALED · ${p.receiptCode}` : p.status}</span>
            </div>
          ))}
        </div>

        {vaultReceipt ? (
          <div className="receipt-card" style={{ marginTop: '1.5rem' }}>
            <span className="technical kicker-label">VAULT SEALED // SERVER-VERIFIED</span>
            <h2>Case File Sealed</h2>
            <p>{vaultReceipt.message}</p>
            <dl className="receipt-meta">
              <div><dt className="technical">Vault Receipt</dt><dd className="mono">{vaultReceipt.receiptCode}</dd></div>
              <div><dt className="technical">Sealed At (UTC)</dt><dd className="mono">{vaultReceipt.submittedAt}</dd></div>
            </dl>
            {eventState?.resultsRevealed && (
              <Link to="/results" className="submit-button" style={{ textDecoration: 'none', display: 'inline-flex', width: 'auto' }}>
                <span>View Final Results</span>
              </Link>
            )}
          </div>
        ) : (
          <div className="vault-actions">
            {allSubmitted ? (
              <button type="button" className="submit-button" style={{ width: 'auto' }} disabled={sealing} onClick={handleSealVault}>
                <span>{sealing ? 'Validating & Sealing…' : 'Seal Case File in Cosmic Vault'}</span>
              </button>
            ) : (
              <p className="warning-copy">
                Complete and submit all five phases (including Phase 05 — The Cosmic Vault) to unlock the final server-side vault seal.
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
