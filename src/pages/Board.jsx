// src/pages/Board.jsx
import React, { useEffect, useState } from 'react';
import { list, movePriority } from '../services/tasks';
import { Link } from 'react-router-dom';

const columns = [
  { key: 'low', title: 'Low Priority', color: 'bg-green-50', border: 'border-green-300' },
  { key: 'medium', title: 'Medium Priority', color: 'bg-yellow-50', border: 'border-yellow-300' },
  { key: 'high', title: 'High Priority', color: 'bg-red-50', border: 'border-red-300' },
];

export default function Board() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    try {
      // Load many tasks (server caps pageSize at 100)
      const res = await list({ page: 1, pageSize: 100 });
      setTasks(res.items);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refresh(); }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Priority Board</h2>
        <button className="px-3 py-1 rounded bg-gray-200" onClick={refresh}>Refresh</button>
      </div>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {columns.map(col => (
            <div key={col.key} className={`${col.color} border ${col.border} rounded p-3 min-h-[200px]`}>
              <h3 className="font-semibold mb-2">{col.title}</h3>
              <div className="space-y-2">
                {tasks.filter(t => t.priority === col.key).map(t => (
                  <div key={t.id} className="bg-white border rounded p-2">
                    <div className="font-medium">
                      <Link to={`/tasks/${t.id}`} className="text-blue-700">{t.title}</Link>
                    </div>
                    <div className="text-sm text-gray-600">Due: {t.dueDate} | Status: {t.status}</div>
                    <div className="mt-2 text-sm">
                      <span className="mr-2">Move:</span>
                      {columns.filter(c => c.key !== col.key).map(other => (
                        <button key={other.key} className="px-2 py-0.5 border rounded mr-2" onClick={async ()=>{await movePriority(t.id, other.key); refresh();}}>
                          {other.title.split(' ')[0]}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
                {tasks.filter(t => t.priority === col.key).length === 0 && (
                  <div className="text-sm text-gray-500">No tasks</div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
