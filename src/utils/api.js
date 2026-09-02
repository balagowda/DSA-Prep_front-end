// Vite proxies /api to the local Node server (see vite.config.js), so the
// client stays on one origin and no host/port is hardcoded here.
const API_BASE = '/api';
const TOKEN_KEY = 'dsa-prep-token';

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function removeToken() {
  localStorage.removeItem(TOKEN_KEY);
}

/** Thrown for any non-2xx response, carrying the status so callers can react
 *  to an expired session specifically. */
export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function request(endpoint, options = {}) {
  const token = getToken();
  let response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers
      }
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the local server. Is it running? (npm run dev)');
  }

  if (!response.ok) {
    let message = response.statusText;
    try {
      const data = await response.json();
      message = data.message || data.error || message;
    } catch { /* non-JSON error body */ }
    throw new ApiError(response.status, message);
  }

  if (response.status === 204 || response.headers.get('content-length') === '0') {
    return null;
  }
  return response.json();
}

const body = (method) => (data) => ({ method, body: JSON.stringify(data) });
const POST = body('POST');
const PUT = body('PUT');

/** Builds the four CRUD calls for a collection endpoint. */
function resource(path) {
  return {
    list: () => request(path),
    create: (data) => request(path, POST(data)),
    update: (id, data) => request(`${path}/${encodeURIComponent(id)}`, PUT(data)),
    remove: (id) => request(`${path}/${encodeURIComponent(id)}`, { method: 'DELETE' })
  };
}

/* ── Auth & profile ── */
export const login = (data) => request('/auth/login', POST(data));
export const getMeta = () => request('/meta');
export const getProfile = () => request('/profile');
export const updateProfile = (data) => request('/profile', PUT(data));
export const updatePassword = (data) => request('/profile/password', PUT(data));

/* ── DSA ── */
export const problems = resource('/problems');
export const notes = resource('/notes');

export const getTopics = () => request('/topics');
export const createTopic = (name) => request('/topics', POST({ name }));
export const renameTopic = (from, to) =>
  request(`/topics/${encodeURIComponent(from)}?newName=${encodeURIComponent(to)}`, { method: 'PUT' });
export const deleteTopic = (name) =>
  request(`/topics/${encodeURIComponent(name)}`, { method: 'DELETE' });

/* ── System Design ── */
export const sdTopics = resource('/sd/topics');
export const sdCases = resource('/sd/cases');
export const sdNotes = resource('/sd/notes');
