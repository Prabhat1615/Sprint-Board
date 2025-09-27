// src/services/auth.js
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:4000/api';

function getToken() {
  return localStorage.getItem('sb_token');
}

function setSession(token, user) {
  if (token) localStorage.setItem('sb_token', token);
  if (user) localStorage.setItem('sb_user', JSON.stringify(user));
}

export function getCurrentUser() {
  try {
    const raw = localStorage.getItem('sb_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function logout() {
  localStorage.removeItem('sb_token');
  localStorage.removeItem('sb_user');
}

async function api(path, { method = 'GET', body, headers = {} } = {}) {
  const token = getToken();
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'include',
  });
  if (res.status === 401) {
    // auto-logout on unauthorized
    logout();
    throw new Error('Unauthorized');
  }
  if (!res.ok) {
    let msg = 'Request failed';
    try {
      const data = await res.json();
      msg = data.error || JSON.stringify(data);
    } catch {}
    throw new Error(msg);
  }
  if (res.status === 204) return null;
  return res.json();
}

export async function login(username, password) {
  const data = await api('/auth/login', { method: 'POST', body: { username, password } });
  setSession(data.token, data.user);
  return data.user;
}

export async function register(username, password) {
  return api('/auth/register', { method: 'POST', body: { username, password } });
}

export function requireAdmin(user) {
  if (!user || user.role !== 'admin') throw new Error('Admin only');
}

// Admin user management
export async function listUsers() {
  return api('/users');
}

export async function addUser({ username, password, role = 'user' }) {
  return api('/users', { method: 'POST', body: { username, password, role } });
}

export async function removeUser(id) {
  return api(`/users/${id}`, { method: 'DELETE' });
}
