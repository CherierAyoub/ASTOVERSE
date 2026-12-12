export const MAX_ACCESS_CODE_LENGTH = 128;

export class AccessError extends Error {
  constructor(kind) {
    super(kind);
    this.name = 'AccessError';
    this.kind = kind;
  }
}

export function validateAccessCode(input) {
  const code = typeof input === 'string' ? input.trim() : '';
  if (!code) return { code, issue: 'Enter your team access code.' };
  if (code.length > MAX_ACCESS_CODE_LENGTH) {
    return { code, issue: `Use a code of ${MAX_ACCESS_CODE_LENGTH} characters or fewer.` };
  }
  return { code, issue: '' };
}

function getTransport(location) {
  if (location?.protocol === 'https:') return 'https';
  if (location?.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) return 'loopback';
  return 'blocked';
}

function safePath(raw) {
  const path = typeof raw === 'string' ? raw.trim() : '';
  return /^\/[A-Za-z0-9._~-]+(?:\/[A-Za-z0-9._~-]+)*\/?$/.test(path)
    && !path.split('/').some((segment) => segment === '.' || segment === '..') ? path : '';
}

function statusKind(status) {
  if (status === 401 || status === 403) return 'invalid-code';
  if (status === 429) return 'rate-limited';
  if (status === 404 || status === 405 || status === 501) return 'unavailable';
  return 'service-error';
}

function readVerifiedTeam(payload) {
  const team = payload?.team;
  const nonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0 && value.length <= 160;
  if (payload?.verified !== true || !nonEmptyString(team?.id) || !nonEmptyString(team?.name)
    || !Array.isArray(team?.investigators) || team.investigators.length > 3 || !team.investigators.every(nonEmptyString)) {
    throw new AccessError('unexpected-response');
  }
  return { id: team.id.trim(), name: team.name.trim(), investigators: team.investigators.map((name) => name.trim()) };
}

export function createAccessClient({ endpoint, fetchImpl = globalThis.fetch, location = globalThis.location, timeoutMs = 12_000 } = {}) {
  const path = safePath(endpoint);
  const transport = getTransport(location);

  return {
    configured: Boolean(path),
    transport,
    async verify(input) {
      if (!path) throw new AccessError('unconfigured');
      if (transport === 'blocked') throw new AccessError('https-required');

      const { code, issue } = validateAccessCode(input);
      if (issue) throw new AccessError('invalid-code');

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const response = await fetchImpl(path, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ access_code: code }),
          mode: 'same-origin',
          credentials: 'same-origin',
          cache: 'no-store',
          redirect: 'error',
          signal: controller.signal,
        });

        if (!response.ok) throw new AccessError(statusKind(response.status));

        let payload;
        try {
          payload = await response.json();
        } catch {
          throw new AccessError(controller.signal.aborted ? 'timeout' : 'unexpected-response');
        }
        return readVerifiedTeam(payload);
      } catch (error) {
        if (error instanceof AccessError) throw error;
        throw new AccessError(controller.signal.aborted ? 'timeout' : 'network');
      } finally {
        clearTimeout(timeout);
      }
    },
  };
}
