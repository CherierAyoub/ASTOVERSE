export class ApiError extends Error {
  constructor(status, message, data = null) {
    super(message || 'Request failed');
    this.status = status;
    this.data = data;
  }
}

export async function apiFetch(path, options = {}) {
  const { method = 'GET', body, headers = {} } = options;
  const init = {
    method,
    credentials: 'same-origin',
    cache: 'no-store',
    headers: {
      Accept: 'application/json',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  };

  const res = await fetch(path, init);
  const contentType = res.headers.get('content-type') || '';
  if (!res.ok) {
    let payload = null;
    if (contentType.includes('application/json')) {
      payload = await res.json().catch(() => null);
    }
    throw new ApiError(res.status, payload?.error || `HTTP ${res.status}`, payload);
  }
  if (contentType.includes('text/csv')) {
    return res.text();
  }
  return res.json();
}

export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
