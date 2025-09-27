// src/services/tasks.js
import { getCurrentUser, logout } from './auth';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:4000/api';

// Shared enums for client UI
export const PRIORITIES = ['low', 'medium', 'high'];
export const STATUSES = ['pending', 'in_progress', 'completed'];

// Convert server Mongo docs to client-friendly objects
function toClientTask(doc) {
  if (!doc) return doc;
  const { _id, ...rest } = doc;
  // Prefer explicit _id from server; fallback to existing id if present
  return { id: _id ?? doc.id, ...rest };
}

function getToken() {
  return localStorage.getItem('sb_token');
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

export async function list({ page = 1, pageSize = 10, assignedTo, search } = {}) {
  const params = new URLSearchParams();
  params.set('page', page);
  params.set('pageSize', pageSize);
  if (assignedTo) params.set('assignedTo', assignedTo);
  if (search) params.set('search', search);
  const res = await api(`/tasks?${params.toString()}`);
  return { ...res, items: Array.isArray(res.items) ? res.items.map(toClientTask) : [] };
}

export async function getById(id) {
  const res = await api(`/tasks/${id}`);
  return toClientTask(res);
}

export async function create(payload) {
  const res = await api('/tasks', { method: 'POST', body: payload });
  return toClientTask(res);
}

export async function update(id, payload) {
  const res = await api(`/tasks/${id}`, { method: 'PUT', body: payload });
  return toClientTask(res);
}

export async function remove(id) {
  return api(`/tasks/${id}`, { method: 'DELETE' });
}

export async function setStatus(id, status) {
  const res = await api(`/tasks/${id}/status`, { method: 'PATCH', body: { status } });
  return toClientTask(res);
}

export async function movePriority(id, priority) {
  const res = await api(`/tasks/${id}/priority`, { method: 'PATCH', body: { priority } });
  return toClientTask(res);
}

export async function assignTo(id, assignedTo) {
  // allow null/'' to unassign
  const res = await api(`/tasks/${id}/assign`, { method: 'PATCH', body: { assignedTo } });
  return toClientTask(res);
}
