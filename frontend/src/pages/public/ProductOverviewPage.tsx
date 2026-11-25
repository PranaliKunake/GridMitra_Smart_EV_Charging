import React from 'react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { ShieldCheck, Zap, Sun, BarChart2, Cpu, ArrowRight } from 'lucide-react';
import { NavLink } from 'react-router-dom';

export const ProductOverviewPage: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-3xl mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-green">Product Overview</span>
          <h1 className="text-4xl font-extrabold text-navy-900 mt-2 mb-4">
            A Smarter EV Management Platform Built for Residential Complexes
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            GridMitra bridges the gap between resident charging demand and building electrical infrastructure constraints. Designed specifically for Indian apartment societies with shared parking, transformer safety thresholds, and variable rooftop solar generation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <div className="p-8 rounded-3xl bg-slate-50 border border-slate-200">
            <h3 className="text-lg font-bold text-navy-900 mb-3 flex items-center gap-2">
              <Zap className="w-5 h-5 text-brand-green" /> Grid-First Coordination
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Standard operations do not require solar panels or battery storage. GridMitra dynamically coordinates charging speeds to fit within your society&apos;s contracted sanctioned load from DISCOM (e.g., Tata Power, Adani Electricity, MSEDCL, or BEST).
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-slate-50 border border-slate-200">
            <h3 className="text-lg font-bold text-navy-900 mb-3 flex items-center gap-2">
              <Sun className="w-5 h-5 text-amber-500" /> Solar-Optional Mode
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              When societies install rooftop solar PV, GridMitra monitors real-time solar surplus and prioritizes daytime charging, awarding SolarCredits and transparently tracking carbon emissions avoided.
            </p>
          </div>
        </div>

        <div className="text-center p-10 rounded-3xl bg-navy-900 text-white">
          <h3 className="text-xl font-bold mb-3">Experience GridMitra Firsthand</h3>
          <p className="text-xs text-slate-300 max-w-xl mx-auto mb-6">
            Log in with demo credentials to explore the Resident Dashboard, Admin Capacity Monitoring, and the interactive Simulation Center.
          </p>
          <NavLink
            to="/login"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-brand-green text-navy-900 font-bold text-xs shadow-glow"
          >
            Launch Demo <ArrowRight className="w-4 h-4" />
          </NavLink>
        </div>
      </div>
      <Footer />
    </div>
  );
};
