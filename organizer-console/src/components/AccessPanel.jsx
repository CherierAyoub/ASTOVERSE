import { useEffect, useRef, useState } from 'react';
import { AccessError, validateAccessCode } from '../lib/access-api.js';
import { Icon } from './Icons.jsx';

const accessMessages = {
  'invalid-code': 'That access code was not accepted. Check it and try again.',
  'rate-limited': 'Too many attempts. Wait a moment before trying again.',
  unconfigured: 'Verification is not configured on this terminal. Contact your organizer.',
  unavailable: 'The verification service is not available on this terminal.',
  'https-required': 'Open the terminal over HTTPS before entering a real access code.',
  'service-error': 'Verification is temporarily unavailable. Try again or contact your organizer.',
  'unexpected-response': 'The service did not return a verified team. Contact your organizer.',
  timeout: 'Verification timed out. Try again when the connection is available.',
  network: 'Could not reach the verification service. Check your connection and try again.',
};

const slots = ['01', '02', '03'];

function TeamReadout({ team, identityRef }) {
  return (
    <div className="team-readout" data-verified={Boolean(team)}>
      <div className="team-identity" ref={identityRef} tabIndex={team ? -1 : undefined}>
        <div className="team-identity__icon"><Icon name="team" /></div>
        <dl>
          <dt className="technical">Team identity</dt>
          <dd>{team?.name ?? 'Awaiting verification'}</dd>
        </dl>
        {team && <span className="team-identity__verified" title="Verified"><Icon name="check" /></span>}
      </div>
      <div className="roster-heading technical" id="roster-title">
        <span>Investigator roster</span>
        <span>{team ? `${team.investigators.length} / 3` : '03 slots'}</span>
      </div>
      <ol className="roster-list" role="list" aria-labelledby="roster-title">
        {slots.map((slot, index) => {
          const name = team?.investigators[index];
          return (
            <li className="roster-entry" key={slot} data-assigned={Boolean(name)}>
              <span className="roster-entry__index technical" aria-hidden="true">{slot}</span>
              <span className="roster-entry__label">Investigator {slot}</span>
              <span className="roster-entry__name">{name || (team ? 'Unassigned' : <><span aria-hidden="true">—</span><span className="sr-only">Awaiting verification</span></>)}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function AccessPanel({ client, team, onVerified }) {
  const [code, setCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [pending, setPending] = useState(false);
  const [fieldError, setFieldError] = useState('');
  const [serviceError, setServiceError] = useState('');
  const inputRef = useRef(null);
  const identityRef = useRef(null);
  const requestInFlight = useRef(false);
  const verified = Boolean(team);

  useEffect(() => {
    if (verified) identityRef.current?.focus();
  }, [verified]);

  function changeCode(event) {
    setCode(event.target.value);
    setFieldError('');
    setServiceError('');
  }

  async function submitAccess(event) {
    event.preventDefault();
    if (requestInFlight.current || verified) return;

    setServiceError('');
    const { code: preparedCode, issue } = validateAccessCode(code);
    if (issue) {
      setFieldError(issue);
      inputRef.current?.focus();
      return;
    }

    setFieldError('');
    setShowCode(false);
    requestInFlight.current = true;
    setPending(true);
    try {
      onVerified(await client.verify(preparedCode));
      setCode('');
    } catch (error) {
      const kind = error instanceof AccessError ? error.kind : 'service-error';
      const message = accessMessages[kind] ?? accessMessages['service-error'];
      if (kind === 'invalid-code') {
        setFieldError(message);
        inputRef.current?.focus();
      } else {
        setServiceError(message);
      }
    } finally {
      requestInFlight.current = false;
      setPending(false);
    }
  }

  const idleNote = !client.configured ? 'Verification service not configured.'
    : client.transport === 'blocked' ? 'HTTPS is required for verification.'
      : 'Need an access code? Contact your organizer.';
  const connectionNote = serviceError || (verified ? 'Registered team verified.' : pending ? 'Checking your team access code…' : idleNote);
  const noteKind = serviceError ? 'error' : verified ? 'success' : 'neutral';

  return (
    <section className="access-panel" aria-labelledby="access-title" data-verified={verified}>
      <div className="access-panel__bar technical">
        <span className="access-panel__classification"><Icon name="lock" /> Classified access</span>
        <span className="access-panel__bar-id">Crew verification</span>
      </div>
      <div className="access-panel__body">
        <header className="access-intro">
          <h2 id="access-title">Access terminal</h2>
          <p>Enter the private access code issued to your team by your organizer.</p>
        </header>
        <form onSubmit={submitAccess} noValidate>
          <div className="code-field">
            <label className="technical" htmlFor="team-access-code">Team access code</label>
            <div className="code-field__control" data-invalid={Boolean(fieldError)}>
              <Icon name="key" />
              <input ref={inputRef} id="team-access-code" name="access_code" type={showCode ? 'text' : 'password'}
                autoComplete="off" autoCapitalize="none" spellCheck={false} required
                placeholder={verified ? 'Code cleared after verification' : 'Enter assigned code'} value={code}
                readOnly={pending || verified} aria-invalid={Boolean(fieldError)}
                aria-describedby={fieldError ? 'code-error' : undefined} onChange={changeCode} />
              {!verified && (
                <button className="code-visibility technical" type="button" disabled={pending} aria-controls="team-access-code"
                  aria-label={showCode ? 'Hide access code' : 'Show access code'} onClick={() => setShowCode((visible) => !visible)}>
                  {showCode ? 'Hide' : 'Show'}
                </button>
              )}
            </div>
            <p id="code-error" className="field-error" aria-live="polite">{fieldError}</p>
          </div>

          <TeamReadout team={team} identityRef={identityRef} />

          <button className="connect-button technical" type="submit" disabled={pending || verified} aria-busy={pending}>
            <span className="connect-button__icon">
              {pending ? <span className="connection-spinner" aria-hidden="true" /> : <Icon name={verified ? 'check' : 'lock'} />}
            </span>
            <span>{verified ? 'Connection established' : pending ? 'Verifying access' : 'Establish connection'}</span>
            {!verified && !pending && <Icon className="connect-button__arrow" name="arrow" />}
          </button>
        </form>
        <div className="connection-note" data-kind={noteKind} role="status" aria-atomic="true">
          <Icon name={verified ? 'check' : 'info'} /> <span>{connectionNote}</span>
        </div>
      </div>
    </section>
  );
}
