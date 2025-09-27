import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import Board from './pages/Board';
import Tasks from './pages/Tasks';
import TaskDetails from './pages/TaskDetails';
import Users from './pages/Users';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-50">
        <Header />
        <main className="max-w-6xl mx-auto p-4">
          <Routes>
            <Route path="/" element={
              <ProtectedRoute>
                <Board />
              </ProtectedRoute>
            } />
            <Route path="/tasks" element={
              <ProtectedRoute>
                <Tasks />
              </ProtectedRoute>
            } />
            <Route path="/tasks/:id" element={
              <ProtectedRoute>
                <TaskDetails />
              </ProtectedRoute>
            } />
            <Route path="/users" element={
              <ProtectedRoute requireAdmin>
                <Users />
              </ProtectedRoute>
            } />
            <Route path="/login" element={<AuthGate when="loggedOut"><Login /></AuthGate>} />
            <Route path="/register" element={<AuthGate when="loggedOut"><Register /></AuthGate>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

function Header() {
  const { user, logout } = useAuth();
  return (
    <header className="bg-white border-b">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center text-white font-bold">SB</div>
          <span className="font-semibold">Sprint Board</span>
        </Link>
        <nav className="flex items-center gap-3 text-sm">
          {user && (
            <>
              <Link className="px-3 py-1 rounded hover:bg-slate-100" to="/">Board</Link>
              <Link className="px-3 py-1 rounded hover:bg-slate-100" to="/tasks">Tasks</Link>
              {user.role === 'admin' && (
                <Link className="px-3 py-1 rounded hover:bg-slate-100" to="/users">Users</Link>
              )}
              <div className="hidden sm:block w-px h-5 bg-slate-200" />
              <span className="text-slate-600">{user.username} ({user.role})</span>
              <button className="px-3 py-1 rounded bg-slate-200 hover:bg-slate-300" onClick={logout}>Logout</button>
            </>
          )}
          {!user && (
            <>
              <Link className="px-3 py-1 rounded bg-blue-600 text-white" to="/login">Login</Link>
              <Link className="px-3 py-1 rounded bg-slate-200" to="/register">Register</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

function AuthGate({ when = 'loggedOut', children }) {
  const { user } = useAuth();
  if (when === 'loggedOut' && user) return <Navigate to="/" replace />;
  if (when === 'loggedIn' && !user) return <Navigate to="/login" replace />;
  return children;
}

export default App;