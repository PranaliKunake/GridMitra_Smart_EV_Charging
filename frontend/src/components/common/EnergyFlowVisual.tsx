import React from 'react';
import { Zap, Sun, Building2, Car, ShieldCheck } from 'lucide-react';
import { CapacityMetrics, SolarStatus } from '../../types';

interface EnergyFlowVisualProps {
  capacity?: CapacityMetrics | null;
  solar?: SolarStatus | null;
  compact?: boolean;
}

export const EnergyFlowVisual: React.FC<EnergyFlowVisualProps> = ({
  capacity,
  solar,
  compact = false,
}) => {
  const buildingLoad = capacity?.current_building_load ?? 28.0;
  const activeEvLoad = capacity?.active_ev_load ?? 14.8;
  const totalLoad = capacity?.current_total_load ?? 42.8;
  const configuredCap = capacity?.configured_capacity ?? 65.0;
  const safetyReserve = capacity?.safety_reserve ?? 12.0;
  const solarGen = solar?.current_generation ?? 0.0;
  const solarEnabled = solar?.solar_enabled ?? false;

  return (
    <div className={`w-full bg-navy-900 rounded-3xl ${compact ? 'p-4' : 'p-6 lg:p-8'} text-white shadow-card relative overflow-hidden border border-navy-700/50`}>
      {/* Background ambient glow */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-brand-green/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 relative z-10">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-green animate-ping" />
            <h3 className="text-base font-bold text-white tracking-wide">
              Intelligent Energy Flow Telemetry
            </h3>
            <span className="text-xs px-2 py-0.5 rounded-full bg-navy-800 text-slate-300 border border-navy-700">
              Live Architecture
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Grid-First Foundation • Retrofit-Ready • {solarEnabled ? 'Solar-Assisted Active' : 'Pure Grid Mode'}
          </p>
        </div>

        {/* Load Status Dial */}
        <div className="flex items-center gap-3 bg-navy-800/80 px-4 py-2 rounded-2xl border border-navy-700">
          <div className="text-right">
            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Total Active Load</p>
            <p className="text-lg font-extrabold text-white">
              {totalLoad} <span className="text-xs font-normal text-slate-400">/ {configuredCap} kW</span>
            </p>
          </div>
          <div className="w-10 h-10 rounded-full border-2 border-brand-green flex items-center justify-center font-bold text-xs text-brand-green">
            {capacity?.capacity_utilization_pct ? `${Math.round(capacity.capacity_utilization_pct)}%` : '65%'}
          </div>
        </div>
      </div>

      {/* Interactive Flow Nodes Canvas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative z-10">
        {/* Node 1: Grid Incomer */}
        <div className="bg-navy-800/90 rounded-2xl p-4 border border-navy-700 flex flex-col justify-between hover:border-slate-500 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-400">
              <Zap className="w-5 h-5" />
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-semibold uppercase">
              Main Grid
            </span>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">DISCOM Incomer</h4>
            <p className="text-xs text-slate-400">Sanctioned: {capacity?.sanctioned_load ?? 80.0} kW</p>
            <div className="mt-3 pt-3 border-t border-navy-700/60 flex items-center justify-between text-xs">
              <span className="text-slate-400">Grid Draw:</span>
              <span className="font-bold text-white">{Math.max(0, Math.round((totalLoad - (solarEnabled ? solarGen * 0.4 : 0)) * 10) / 10)} kW</span>
            </div>
          </div>
        </div>

        {/* Node 2: Optional Rooftop Solar or Retrofit Port */}
        <div className={`rounded-2xl p-4 border flex flex-col justify-between transition-all ${
          solarEnabled
            ? 'bg-gradient-to-b from-amber-500/10 to-navy-800/90 border-amber-500/30'
            : 'bg-navy-800/40 border-dashed border-navy-700 opacity-80'
        }`}>
          <div className="flex items-center justify-between mb-3">
            <div className={`p-2.5 rounded-xl ${solarEnabled ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-700 text-slate-400'}`}>
              <Sun className="w-5 h-5" />
            </div>
            <span className={`text-[10px] px-2 py-0.5 rounded font-semibold uppercase ${
              solarEnabled ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-700 text-slate-400'
            }`}>
              {solarEnabled ? 'Solar Active' : 'Solar Optional'}
            </span>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">Rooftop Solar PV</h4>
            <p className="text-xs text-slate-400">
              {solarEnabled ? `Array: ${solar?.solar_capacity ?? 45.0} kW` : 'Retrofit-Ready Port'}
            </p>
            <div className="mt-3 pt-3 border-t border-navy-700/60 flex items-center justify-between text-xs">
              <span className="text-slate-400">{solarEnabled ? 'Generation:' : 'Status:'}</span>
              <span className={`font-bold ${solarEnabled ? 'text-amber-400' : 'text-slate-400'}`}>
                {solarEnabled ? `${solarGen} kW` : 'Zero Solar Installed'}
              </span>
            </div>
          </div>
        </div>

        {/* Node 3: Society Transformer & Capacity Manager */}
        <div className="bg-navy-800/90 rounded-2xl p-4 border border-navy-700 flex flex-col justify-between hover:border-slate-500 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400">
              <Building2 className="w-5 h-5" />
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-semibold uppercase flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> Safety Protected
            </span>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">Building & Buffer</h4>
            <p className="text-xs text-slate-400">Reserve: {safetyReserve} kW</p>
            <div className="mt-3 pt-3 border-t border-navy-700/60 space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Non-EV Load:</span>
                <span className="font-bold text-white">{buildingLoad} kW</span>
              </div>
              <div className="flex justify-between text-brand-green">
                <span>Free EV Cap:</span>
                <span className="font-bold">{capacity?.remaining_ev_capacity ?? 22.2} kW</span>
              </div>
            </div>
          </div>
        </div>

        {/* Node 4: EV Charging Bays & Connected EVs */}
        <div className="bg-gradient-to-br from-navy-800 to-navy-900 rounded-2xl p-4 border border-brand-green/30 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2.5 rounded-xl bg-brand-green/20 text-brand-green">
              <Car className="w-5 h-5" />
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded bg-brand-green/20 text-brand-green font-semibold uppercase">
              EV Hub Active
            </span>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">Smart EV Bays</h4>
            <p className="text-xs text-slate-400">Active Draw: {activeEvLoad} kW</p>
            <div className="mt-3 pt-3 border-t border-navy-700/60 flex items-center justify-between text-xs">
              <span className="text-slate-400">FairShare AI:</span>
              <span className="font-bold text-brand-green">Optimal Allocation</span>
            </div>
          </div>
        </div>
      </div>

      {/* Safety Reserve Protection Bar */}
      <div className="mt-6 pt-4 border-t border-navy-800 relative z-10">
        <div className="flex justify-between items-center text-xs mb-2">
          <span className="text-slate-400">Transformer Safety Threshold & Load Allocation:</span>
          <span className="font-semibold text-slate-300">
            {buildingLoad} kW Building + {activeEvLoad} kW EVs + {safetyReserve} kW Safety Reserve = {configuredCap} kW Configured Limit
          </span>
        </div>
        <div className="h-3 w-full bg-navy-800 rounded-full overflow-hidden flex">
          {/* Building load slice */}
          <div
            style={{ width: `${Math.min(100, (buildingLoad / configuredCap) * 100)}%` }}
            className="bg-sky-500 h-full transition-all duration-500"
            title="Building Load"
          />
          {/* EV load slice */}
          <div
            style={{ width: `${Math.min(100, (activeEvLoad / configuredCap) * 100)}%` }}
            className="bg-brand-green h-full transition-all duration-500"
            title="Active EV Charging Load"
          />
          {/* Free headroom */}
          <div
            style={{ width: `${Math.max(0, 100 - ((buildingLoad + activeEvLoad + safetyReserve) / configuredCap) * 100)}%` }}
            className="bg-navy-700 h-full transition-all duration-500"
            title="Available Headroom"
          />
          {/* Safety reserve buffer */}
          <div
            style={{ width: `${Math.min(100, (safetyReserve / configuredCap) * 100)}%` }}
            className="bg-amber-500/80 h-full transition-all duration-500 border-l border-amber-300"
            title="Untouchable Safety Reserve"
          />
        </div>
        <div className="flex flex-wrap gap-4 items-center justify-between text-[11px] text-slate-400 mt-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-sky-500" /> Building Load
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-brand-green" /> Active EV Load
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-navy-700" /> Available Room
          </div>
          <div className="flex items-center gap-1.5 text-amber-400">
            <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" /> Safety Reserve Buffer (Strict)
          </div>
        </div>
      </div>
    </div>
  );
};
