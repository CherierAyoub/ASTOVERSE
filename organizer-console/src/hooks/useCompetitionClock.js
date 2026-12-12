import { useCallback, useEffect, useRef, useState } from 'react';
import { apiFetch } from '../lib/api.js';

export function useCompetitionClock(pollIntervalMs = 15000) {
  const [eventState, setEventState] = useState(null);
  const [secondsRemaining, setSecondsRemaining] = useState(10800);
  const [error, setError] = useState(null);
  const offsetMsRef = useRef(0);

  const sync = useCallback(async () => {
    try {
      const data = await apiFetch('/api/competition/state');
      const serverMs = new Date(data.serverNow).getTime();
      offsetMsRef.current = serverMs - Date.now();
      setEventState(data);
      setSecondsRemaining(data.secondsRemaining);
      setError(null);
    } catch (err) {
      setError(err.message || 'Clock sync unavailable');
    }
  }, []);

  useEffect(() => {
    sync();
    const poll = setInterval(sync, pollIntervalMs);
    return () => clearInterval(poll);
  }, [sync, pollIntervalMs]);

  useEffect(() => {
    const tick = setInterval(() => {
      if (!eventState) return;
      if (eventState.status !== 'RUNNING' || !eventState.endsAt) {
        setSecondsRemaining(eventState.status === 'ENDED' ? 0 : eventState.durationSeconds);
        return;
      }
      const estimatedServerNow = Date.now() + offsetMsRef.current;
      const endsAtMs = new Date(eventState.endsAt).getTime();
      const rem = Math.max(0, Math.floor((endsAtMs - estimatedServerNow) / 1000));
      setSecondsRemaining(rem);
    }, 1000);
    return () => clearInterval(tick);
  }, [eventState]);

  return { eventState, secondsRemaining, error, refreshClock: sync };
}
