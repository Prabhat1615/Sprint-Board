// src/pages/TaskDetails.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { assignTo, getById, movePriority, remove, setStatus, update } from '../services/tasks';
import TaskForm from '../components/TaskForm';

export default function TaskDetails() {
  const { id } = useParams();
  const nav = useNavigate();
  const [task, setTask] = useState(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = async () => {
    setLoading(true);
    setError('');
    try {
      const t = await getById(id);
      if (!t) { nav('/tasks'); return; }
      setTask(t);
    } catch (e) {
      setError('Failed to load task');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refresh(); }, [id]);

  const onUpdate = async (payload) => {
    await update(id, payload);
    setEditing(false);
    refresh();
  };

  const onDelete = async () => {
    await remove(id);
    nav('/tasks');
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="text-red-600">{error}</div>;
  if (!task) return null;

  return (
    <div className="bg-white p-4 rounded shadow">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Task Details</h2>
        {!editing && (
          <div className="flex gap-2">
            <button className="px-3 py-1 rounded bg-amber-500 text-white" onClick={()=>setEditing(true)}>Edit</button>
            <button className="px-3 py-1 rounded bg-red-600 text-white" onClick={onDelete}>Delete</button>
          </div>
        )}
      </div>

      {editing ? (
        <TaskForm initial={task} onSubmit={onUpdate} onCancel={()=>setEditing(false)} />
      ) : (
        <div className="space-y-2">
          <div><span className="font-medium">Title:</span> {task.title}</div>
          <div><span className="font-medium">Description:</span> {task.description || '-'} </div>
          <div><span className="font-medium">Due Date:</span> {task.dueDate}</div>
          <div className="flex gap-3 items-center">
            <div>
              <span className="font-medium">Priority:</span>{' '}
              <select className="border rounded p-1" value={task.priority} onChange={async (e)=>{await movePriority(task.id, e.target.value); refresh();}}>
                <option value="low">low</option>
                <option value="medium">medium</option>
                <option value="high">high</option>
              </select>
            </div>
            <div>
              <span className="font-medium">Status:</span>{' '}
              <select className="border rounded p-1" value={task.status} onChange={async (e)=>{await setStatus(task.id, e.target.value); refresh();}}>
                <option value="pending">pending</option>
                <option value="in_progress">in_progress</option>
                <option value="completed">completed</option>
              </select>
            </div>
            <div>
              <span className="font-medium">Assignee:</span>{' '}
              <select className="border rounded p-1" value={task.assignedTo || ''} onChange={async (e)=>{await assignTo(task.id, e.target.value || null); refresh();}}>
                <option value="">Unassigned</option>
              </select>
            </div>
          </div>
          <div className="text-sm text-gray-500">Created: {new Date(task.createdAt).toLocaleString()} | Updated: {new Date(task.updatedAt).toLocaleString()}</div>
        </div>
      )}
    </div>
  );
}
