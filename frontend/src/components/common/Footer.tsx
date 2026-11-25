import React from 'react';
import { NavLink } from 'react-router-dom';
import { Zap, ShieldCheck, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-navy-900 text-slate-400 border-t border-navy-800 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Brand Column */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-xl bg-brand-green flex items-center justify-center text-navy-900 font-extrabold">
                <Zap className="w-4 h-4 fill-current" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">GridMitra</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Smarter Charging. Balanced Power. Connected Communities. Tailored for residential societies across Mumbai.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-navy-800 text-[11px] text-slate-300 border border-navy-700">
              <ShieldCheck className="w-3.5 h-3.5 text-brand-green" /> Grid-First • Solar-Optional
            </div>
          </div>

          {/* Core Modules */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Platform</h4>
            <ul className="space-y-2.5 text-xs">
              <li><NavLink to="/features" className="hover:text-white transition-colors">FairShare AI Scheduling</NavLink></li>
              <li><NavLink to="/features" className="hover:text-white transition-colors">EmergencyBoost Protocol</NavLink></li>
              <li><NavLink to="/features" className="hover:text-white transition-colors">ChargePredict Forecasting</NavLink></li>
              <li><NavLink to="/features" className="hover:text-white transition-colors">SolarCredit Integration</NavLink></li>
              <li><NavLink to="/features" className="hover:text-white transition-colors">Transformer Capacity Guard</NavLink></li>
            </ul>
          </div>

          {/* Societies & Cities */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Mumbai Coverage</h4>
            <ul className="space-y-2.5 text-xs">
              <li><span className="text-slate-400">Prabhadevi & Dadar CHS</span></li>
              <li><span className="text-slate-400">Powai & Hiranandani Towers</span></li>
              <li><span className="text-slate-400">Andheri & Lokhandwala Complexes</span></li>
              <li><span className="text-slate-400">Bandra & Khar Residential</span></li>
              <li><span className="text-slate-400">Thane & Navi Mumbai Highrises</span></li>
            </ul>
          </div>

          {/* Quick Demo Credentials */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Hackathon Demo</h4>
            <div className="p-3.5 rounded-2xl bg-navy-800/80 border border-navy-700 space-y-2 text-xs">
              <p className="text-[11px] text-slate-300 font-semibold">Demo Accounts Ready:</p>
              <p className="text-[11px] text-slate-400">Admin: <span className="text-white">admin@gridmitra.in</span></p>
              <p className="text-[11px] text-slate-400">Resident: <span className="text-white">resident@gridmitra.in</span></p>
              <p className="text-[11px] text-slate-400">Password: <span className="text-brand-green font-mono">Password@123</span></p>
              <NavLink to="/login" className="inline-block mt-1 text-[11px] text-brand-green hover:underline font-bold">
                Launch One-Click Demo →
              </NavLink>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-navy-800 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} GridMitra Technologies. Built for Mumbai Residential Societies.</p>
          <p className="flex items-center gap-1">
            Engineered with <Heart className="w-3.5 h-3.5 text-rose-500 fill-current inline" /> for balanced sustainable energy.
          </p>
        </div>
      </div>
    </footer>
  );
};
