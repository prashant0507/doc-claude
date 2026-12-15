// The only module that talks to the server. The UI calls these functions and
// never uses fetch directly, so the backend can change without touching app.js.

const BASE = '/api/users';

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function request(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
  });
  if (res.status === 204) return null;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(body.error || `Request failed (${res.status})`, res.status, body.details);
  return body;
}

export function listUsers(params) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== '' && value !== undefined && value !== null) query.set(key, value);
  }
  return request(`${BASE}?${query}`);
}

export function createUser(data) {
  return request(BASE, { method: 'POST', body: JSON.stringify(data) });
}

export function updateUser(id, data) {
  return request(`${BASE}/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) });
}

export function deleteUser(id) {
  return request(`${BASE}/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
