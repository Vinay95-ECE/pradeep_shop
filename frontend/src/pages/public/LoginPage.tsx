import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { Button } from '../../components/ui/Button';
import { axiosClient } from '../../api/axiosClient';
import { ShieldCheck, Lock, Mail, User, KeyRound } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();
  const { checkAuth } = useAuthStore();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);
    try {
      const res = await axiosClient.post('/auth/login', { email, password });
      await checkAuth();
      const role = res.data.data.user?.role;
      if (['SUPER_ADMIN', 'ADMIN', 'PHARMACIST', 'PATHOLOGIST', 'STAFF'].includes(role)) {
        navigate('/admin/dashboard');
      } else {
        navigate('/patient/dashboard');
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error?.message || 'Invalid login credentials');
    } finally {
      setIsLoading(false);
    }
  };

  const autofillDemo = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-600 to-indigo-600 flex items-center justify-center text-white font-extrabold text-2xl mx-auto mb-3 shadow-lg shadow-cyan-600/30">
            PK
          </div>
          <h2 className="text-2xl font-extrabold text-slate-100">Sign In to PK Platform</h2>
          <p className="text-xs text-slate-400 mt-1">Access Pharmacy & Diagnostic Services</p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold mb-6">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="email"
                placeholder="pk95@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Password</label>
            <div className="relative">
              <KeyRound className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm"
                required
              />
            </div>
          </div>

          <Button variant="primary" size="lg" className="w-full" isLoading={isLoading} type="submit">
            Sign In
          </Button>
        </form>

        {/* Demo Quick Fills */}
        <div className="mt-8 pt-6 border-t border-slate-800">
          <p className="text-[11px] font-bold text-slate-400 mb-2 uppercase tracking-wider text-center">
            Quick Auto-Fill Roles for Testing:
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => autofillDemo('pk95@gmail.com', 'AdminSecurePassword123!')}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-cyan-400 border border-cyan-500/20 text-center"
            >
              Super Admin
            </button>
            <button
              onClick={() => autofillDemo('patient@pk.com', 'PatientPassword123!')}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-emerald-400 border border-emerald-500/20 text-center"
            >
              Patient Demo
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="font-bold text-cyan-400 hover:underline">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
};
