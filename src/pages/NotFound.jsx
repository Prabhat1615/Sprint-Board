import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 text-blue-700 text-2xl font-bold mb-4">404</div>
        <h2 className="text-2xl font-bold mb-2">Page not found</h2>
        <p className="mb-6 text-slate-600">The page you are looking for does not exist or has been moved.</p>
        <Link className="inline-block px-4 py-2 rounded bg-blue-600 text-white" to="/">Go to Dashboard</Link>
      </div>
    </div>
  );
}
