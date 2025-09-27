// src/pages/Tasks.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { assignTo, create, list, movePriority, remove, setStatus, update } from '../services/tasks';
import TaskForm from '../components/TaskForm';
import ConfirmDialog from '../components/ConfirmDialog';
import { useAuth } from '../context/AuthContext';

export default function Tasks() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [search, setSearch] = useState('');
  const [onlyMine, setOnlyMine] = useState(false);
  const [loading, setLoading] = useState(false);

  const [editTask, setEditTask] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const pages = useMemo(() => Math.max(1, Math.ceil(total / pageSize)), [total, pageSize]);

  const refresh = async () => {
    setLoading(true);
    try {
      const res = await list({ page, pageSize, assignedTo: onlyMine ? user?.id : undefined, search });
      setItems(res.items);
      setTotal(res.total);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refresh(); }, [page, pageSize, search, onlyMine]);

  const handleCreate = async (payload) => {
    await create(payload);
    setShowForm(false);
    refresh();
  };
  const handleUpdate = async (payload) => {
    await update(editTask.id, payload);
    setEditTask(null);
    setShowForm(false);
    refresh();
  };
  const handleDelete = async () => {
    await remove(deleteId);
    setDeleteId(null);
    refresh();
  };

  return (
    <div className="bg-white p-4 rounded shadow">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <h2 className="text-xl font-semibold">Tasks</h2>
        <div className="flex flex-wrap gap-2">
          <input placeholder="Search..." className="border rounded p-2" value={search} onChange={e=>{setSearch(e.target.value); setPage(1);}} />
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={onlyMine} onChange={(e)=>{setOnlyMine(e.target.checked); setPage(1);}} /> Only my tasks
          </label>
          <select className="border rounded p-2" value={pageSize} onChange={e=>{setPageSize(Number(e.target.value)); setPage(1);}}>
            {[5,10,20].map(n => <option key={n} value={n}>{n}/page</option>)}
          </select>
          <button className="bg-blue-600 text-white rounded px-3" onClick={()=>{setEditTask(null); setShowForm(true);}}>+ New Task</button>
        </div>
      </div>

      {showForm && (
        <div className="mb-4">
          <TaskForm initial={editTask} onSubmit={editTask ? handleUpdate : handleCreate} onCancel={()=>{setShowForm(false); setEditTask(null);}} />
        </div>
      )}

      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-2 border">Title</th>
                <th className="p-2 border">Due</th>
                <th className="p-2 border">Priority</th>
                <th className="p-2 border">Status</th>
                <th className="p-2 border">Assignee</th>
                <th className="p-2 border">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map(t => (
                <tr key={t.id}>
                  <td className="p-2 border">
                    <Link className="text-blue-700" to={`/tasks/${t.id}`}>{t.title}</Link>
                  </td>
                  <td className="p-2 border">{t.dueDate}</td>
                  <td className="p-2 border">
                    <select className="border rounded p-1" value={t.priority} onChange={(e)=>movePriority(t.id, e.target.value).then(refresh)}>
                      <option value="low">low</option>
                      <option value="medium">medium</option>
                      <option value="high">high</option>
                    </select>
                  </td>
                  <td className="p-2 border">
                    <select className="border rounded p-1" value={t.status} onChange={(e)=>setStatus(t.id, e.target.value).then(refresh)}>
                      <option value="pending">pending</option>
                      <option value="in_progress">in_progress</option>
                      <option value="completed">completed</option>
                    </select>
                  </td>
                  <td className="p-2 border">
                    <select className="border rounded p-1" value={t.assignedTo || ''} onChange={(e)=>assignTo(t.id, e.target.value || null).then(refresh)}>
                      <option value="">Unassigned</option>
                      {/* options are loaded inside TaskForm for create/edit; for quick actions we allow typing id or leave unassigned */}
                    </select>
                  </td>
                  <td className="p-2 border flex gap-2">
                    <button className="px-2 py-1 rounded bg-amber-500 text-white" onClick={()=>{setEditTask(t); setShowForm(true);}}>Edit</button>
                    <button className="px-2 py-1 rounded bg-red-600 text-white" onClick={()=>setDeleteId(t.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center justify-between mt-3">
        <div>Page {page} of {pages}</div>
        <div className="flex gap-2">
          <button className="px-3 py-1 rounded bg-gray-200" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Prev</button>
          <button className="px-3 py-1 rounded bg-gray-200" disabled={page>=pages} onClick={()=>setPage(p=>p+1)}>Next</button>
        </div>
      </div>

      <ConfirmDialog open={!!deleteId} title="Delete Task" message="Are you sure you want to delete this task?" onCancel={()=>setDeleteId(null)} onConfirm={handleDelete} />
    </div>
  );
}
