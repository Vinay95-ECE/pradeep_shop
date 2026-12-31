import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export const UnauthorizedPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 text-center">
      <div className="max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl">
        <ShieldAlert className="w-16 h-16 text-rose-500 mx-auto mb-4 animate-pulse" />
        <h2 className="text-2xl font-extrabold text-slate-100 mb-2">Access Denied (403)</h2>
        <p className="text-xs text-slate-400 mb-6">
          You do not have the required role permissions to access this administrative resource.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-sm"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Homepage
        </Link>
      </div>
    </div>
  );
};
