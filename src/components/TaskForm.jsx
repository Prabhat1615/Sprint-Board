// src/components/TaskForm.jsx
import React, { useEffect, useState } from 'react';
import { PRIORITIES, STATUSES } from '../services/tasks';
import { listUsers } from '../services/auth';

export default function TaskForm({ initial = null, onSubmit, onCancel }) {
  const [title, setTitle] = useState(initial?.title || '');
  const [description, setDescription] = useState(initial?.description || '');
  // default due date to today if not provided
  const today = new Date().toISOString().slice(0, 10);
  const [dueDate, setDueDate] = useState(initial?.dueDate || today);
  const [priority, setPriority] = useState(initial?.priority || 'medium');
  const [status, setStatus] = useState(initial?.status || 'pending');
  const [assignedTo, setAssignedTo] = useState(initial?.assignedTo || '');
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    listUsers().then(setUsers).catch(() => setUsers([]));
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) { setError('Title is required'); return; }
    if (!dueDate) { setError('Due date is required'); return; }
    setError('');
    // Build payload and OMIT assignedTo when not selected to satisfy server validator
    const payload = { title, description, dueDate, priority, status };
    if (assignedTo) payload.assignedTo = assignedTo;
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {error && <div className="text-red-600 text-sm">{error}</div>}
      <div>
        <label className="block text-sm font-medium">Title</label>
        <input className="w-full border rounded p-2" value={title} onChange={e => setTitle(e.target.value)} required />
      </div>
      <div>
        <label className="block text-sm font-medium">Description</label>
        <textarea className="w-full border rounded p-2" value={description} onChange={e => setDescription(e.target.value)} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-sm font-medium">Due Date</label>
          <input type="date" className="w-full border rounded p-2" value={dueDate} onChange={e => setDueDate(e.target.value)} required />
        </div>
        <div>
          <label className="block text-sm font-medium">Priority</label>
          <select className="w-full border rounded p-2" value={priority} onChange={e => setPriority(e.target.value)}>
            {PRIORITIES.map(p => (<option key={p} value={p}>{p}</option>))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium">Status</label>
          <select className="w-full border rounded p-2" value={status} onChange={e => setStatus(e.target.value)}>
            {STATUSES.map(s => (<option key={s} value={s}>{s}</option>))}
          </select>
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium">Assign To</label>
        <select className="w-full border rounded p-2" value={assignedTo} onChange={e => setAssignedTo(e.target.value)}>
          <option value="">Unassigned</option>
          {users.map(u => (<option key={u.id} value={u.id}>{u.username} ({u.role})</option>))}
        </select>
      </div>
      <div className="flex gap-2 justify-end">
        {onCancel && <button type="button" className="px-3 py-1 rounded bg-gray-200" onClick={onCancel}>Cancel</button>}
        <button type="submit" className="px-3 py-1 rounded bg-blue-600 text-white">{initial ? 'Update' : 'Create'} Task</button>
      </div>
    </form>
  );
}
