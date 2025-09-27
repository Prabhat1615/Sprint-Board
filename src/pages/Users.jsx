// src/pages/Users.jsx
import React, { useEffect, useState } from 'react';
import { addUser, listUsers, removeUser, requireAdmin } from '../services/auth';
import { useAuth } from '../context/AuthContext';

export default function Users() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [error, setError] = useState('');

  useEffect(() => {
    try { requireAdmin(user); } catch { /* handled by ProtectedRoute */ }
    refresh();
  }, []);

  const refresh = async () => {
    const list = await listUsers();
    setUsers(list);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await addUser({ username, password, role });
      setUsername('');
      setPassword('');
      setRole('user');
      refresh();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRemove = async (id) => {
    await removeUser(id);
    refresh();
  };

  return (
    <div className="bg-white p-4 rounded shadow">
      <h2 className="text-xl font-semibold mb-4">Users</h2>
      <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-4 gap-2 mb-4">
        <input placeholder="Username" className="border rounded p-2" value={username} onChange={e=>setUsername(e.target.value)} />
        <input type="password" placeholder="Password" className="border rounded p-2" value={password} onChange={e=>setPassword(e.target.value)} />
        <select className="border rounded p-2" value={role} onChange={e=>setRole(e.target.value)}>
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>
        <button className="bg-green-600 text-white rounded px-3">Add</button>
      </form>
      {error && <div className="text-red-600 mb-2">{error}</div>}
      <table className="w-full text-left border">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-2 border">Username</th>
            <th className="p-2 border">Role</th>
            <th className="p-2 border">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id}>
              <td className="p-2 border">{u.username}</td>
              <td className="p-2 border">{u.role}</td>
              <td className="p-2 border">
                <button className="px-2 py-1 bg-red-600 text-white rounded" onClick={()=>handleRemove(u.id)} disabled={u.username==='admin'}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
