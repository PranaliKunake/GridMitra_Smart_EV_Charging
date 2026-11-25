import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Zap, Lock, Mail, AlertCircle, ArrowRight, CheckCircle2, User, ShieldCheck, PlaySquare } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, isLoading, error } = useAuthStore();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    const ok = await login(email, password);
    if (ok) {
      const user = useAuthStore.getState().user;
      if (user?.role === 'SOCIETY_ADMIN') {
        navigate('/admin/dashboard');
      } else if (user?.role === 'SIMULATION_OPERATOR') {
        navigate('/simulation');
      } else {
        navigate('/resident/dashboard');
      }
    }
  };

  const setDemoCredentials = (e: string, p: string) => {
    setEmail(e);
    setPassword(p);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <NavLink to="/" className="flex items-center justify-center gap-2.5 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-navy-900 flex items-center justify-center text-brand-green font-extrabold shadow-soft">
            <Zap className="w-5 h-5 fill-current text-brand-green" />
          </div>
          <span className="text-2xl font-black text-navy-900 tracking-tight">GridMitra</span>
        </NavLink>
        <h2 className="text-center text-2xl font-extrabold text-navy-900">
          Sign In to Your Workspace
        </h2>
        <p className="mt-1 text-center text-xs text-slate-500">
          Access your resident charging dashboard or society management center
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        {/* Quick 1-Click Demo Buttons */}
        <div className="mb-6 p-4 rounded-2xl bg-white border border-slate-200 shadow-soft">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2.5">
            ⚡ 1-Click Autofill Demo Credentials
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setDemoCredentials('resident@gridmitra.in', 'Password@123')}
              className="p-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-left transition-colors"
            >
              <span className="block text-xs font-bold text-emerald-800">Resident</span>
              <span className="block text-[10px] text-emerald-600 truncate">Aarav (4W EV)</span>
            </button>

            <button
              type="button"
              onClick={() => setDemoCredentials('admin@gridmitra.in', 'Password@123')}
              className="p-2 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 text-left transition-colors"
            >
              <span className="block text-xs font-bold text-sky-800">Admin</span>
              <span className="block text-[10px] text-sky-600 truncate">Secretary</span>
            </button>

            <button
              type="button"
              onClick={() => setDemoCredentials('operator@gridmitra.in', 'Password@123')}
              className="p-2 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-left transition-colors"
            >
              <span className="block text-xs font-bold text-amber-800">Operator</span>
              <span className="block text-[10px] text-amber-600 truncate">Simulation</span>
            </button>
          </div>
        </div>

        {/* Login Form */}
        <div className="bg-white py-8 px-6 shadow-soft rounded-3xl border border-slate-200 sm:px-8">
          {error && (
            <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-navy-900 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="resident@gridmitra.in"
                  className="block w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-navy-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-green focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-navy-900 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="block w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-navy-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-green focus:border-transparent transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-4 flex items-center justify-center gap-2 py-3 px-4 rounded-xl shadow-glow text-xs font-bold text-navy-900 bg-brand-green hover:bg-brand-greenHover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-green disabled:opacity-50 transition-all"
            >
              {isLoading ? 'Signing in...' : 'Sign In to Workspace'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-500">
              Need to register your society or flat?{' '}
              <NavLink to="/register" className="font-bold text-navy-900 hover:text-brand-green transition-colors">
                Register here
              </NavLink>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
