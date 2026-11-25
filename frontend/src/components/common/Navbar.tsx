import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Zap, Menu, X, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const navLinks = [
    { to: '/', label: 'Overview' },
    { to: '/features', label: 'Features' },
    { to: '/how-it-works', label: 'How It Works' },
    { to: '/about', label: 'About' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        {/* Brand */}
        <NavLink to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-navy-900 to-navy-800 flex items-center justify-center text-brand-green font-extrabold shadow-soft">
            <Zap className="w-5 h-5 fill-current text-brand-green" />
          </div>
          <div>
            <span className="text-xl font-extrabold text-navy-900 tracking-tight">GridMitra</span>
            <span className="text-[10px] block text-brand-green font-semibold uppercase -mt-1 tracking-wider">
              Smart Energy
            </span>
          </div>
        </NavLink>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `text-sm font-semibold transition-colors ${
                  isActive ? 'text-navy-900 font-bold' : 'text-slate-600 hover:text-navy-900'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Auth & CTA Buttons */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <NavLink
              to={user.role === 'RESIDENT' ? '/resident/dashboard' : '/admin/dashboard'}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 text-white text-xs font-bold hover:bg-navy-800 transition-all shadow-soft"
            >
              Go to Dashboard <ArrowRight className="w-4 h-4" />
            </NavLink>
          ) : (
            <>
              <NavLink
                to="/login"
                className="text-xs font-bold text-navy-900 hover:text-slate-600 px-4 py-2.5 rounded-xl transition-colors"
              >
                Sign In
              </NavLink>
              <NavLink
                to="/register"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-brand-green hover:bg-brand-greenHover text-navy-900 text-xs font-bold transition-all shadow-glow"
              >
                Get Started
              </NavLink>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl text-slate-700 hover:bg-slate-100 md:hidden"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-200 bg-white px-4 pt-2 pb-6 space-y-3">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-semibold text-slate-700 py-2 hover:text-navy-900"
            >
              {link.label}
            </NavLink>
          ))}
          <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
            {user ? (
              <NavLink
                to={user.role === 'RESIDENT' ? '/resident/dashboard' : '/admin/dashboard'}
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 rounded-xl bg-navy-900 text-white text-xs font-bold"
              >
                Dashboard
              </NavLink>
            ) : (
              <>
                <NavLink
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-navy-900"
                >
                  Sign In
                </NavLink>
                <NavLink
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl bg-brand-green text-navy-900 text-xs font-bold"
                >
                  Get Started
                </NavLink>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
