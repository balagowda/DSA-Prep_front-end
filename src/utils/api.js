const API_BASE = 'http://localhost:8080/api';

export function setToken(token) {
  localStorage.setItem('dsa-prep-token', token);
}

export function getToken() {
  return localStorage.getItem('dsa-prep-token');
}

export function removeToken() {
  localStorage.removeItem('dsa-prep-token');
}

async function apiRequest(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorMsg = 'An error occurred';
    try {
      const errorData = await response.json();
      errorMsg = errorData.message || errorData.error || response.statusText;
    } catch {
      errorMsg = response.statusText;
    }
    throw new Error(errorMsg);
  }

  // Handle empty responses (like 204 No Content)
  if (response.status === 204 || response.headers.get('content-length') === '0') {
    return null;
  }

  return response.json();
}

// --- Auth ---
export function signup(data) {
  return apiRequest('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function login(data) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// --- Profile ---
export function getProfile() {
  return apiRequest('/profile');
}

export function updateProfile(data) {
  return apiRequest('/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export function updatePassword(data) {
  return apiRequest('/profile/password', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

// --- Topics ---
export function getTopics() {
  return apiRequest('/topics');
}

export function createTopic(data) {
  return apiRequest('/topics', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function renameTopic(oldName, newName) {
  return apiRequest(`/topics/${encodeURIComponent(oldName)}?newName=${encodeURIComponent(newName)}`, {
    method: 'PUT',
  });
}

export function deleteTopic(name) {
  return apiRequest(`/topics/${encodeURIComponent(name)}`, {
    method: 'DELETE',
  });
}

// --- Problems ---
export function getProblems() {
  return apiRequest('/problems');
}

export function createProblem(data) {
  return apiRequest('/problems', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateProblem(id, data) {
  return apiRequest(`/problems/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export function deleteProblem(id) {
  return apiRequest(`/problems/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

// --- Notes ---
export function getNotes() {
  return apiRequest('/notes');
}

export function createNote(data) {
  return apiRequest('/notes', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateNote(id, data) {
  return apiRequest(`/notes/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export function deleteNote(id) {
  return apiRequest(`/notes/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
