import React, { useState } from 'react';
import { Charger } from '../../types';
import { StatusBadge } from './StatusBadge';
import { Zap, AlertTriangle, CheckCircle2, Clock, Wrench } from 'lucide-react';

interface ParkingMapProps {
  chargers: Charger[];
  onSelectCharger?: (charger: Charger) => void;
}

export const ParkingMap: React.FC<ParkingMapProps> = ({ chargers, onSelectCharger }) => {
  const [selected, setSelected] = useState<Charger | null>(null);

  const getStatusBg = (status: Charger['status']) => {
    switch (status) {
      case 'Available':
        return 'bg-emerald-500/10 border-emerald-500/40 text-emerald-700 hover:bg-emerald-500/20';
      case 'Charging':
        return 'bg-cyan-500/10 border-cyan-500/50 text-cyan-700 hover:bg-cyan-500/20 animate-pulse';
      case 'Occupied':
        return 'bg-amber-500/10 border-amber-500/40 text-amber-700 hover:bg-amber-500/20';
      case 'Reserved':
        return 'bg-blue-500/10 border-blue-500/40 text-blue-700 hover:bg-blue-500/20';
      case 'Offline':
      case 'Maintenance':
        return 'bg-rose-500/10 border-rose-500/40 text-rose-700 hover:bg-rose-500/20';
      default:
        return 'bg-slate-100 border-slate-300 text-slate-700';
    }
  };

  const handleClick = (c: Charger) => {
    setSelected(c);
    if (onSelectCharger) onSelectCharger(c);
  };

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-base font-bold text-navy-900">EV Parking Bays & Charger Layout</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time occupancy, power ratings, and charging station hardware health
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="flex items-center gap-1.5 font-medium text-emerald-700">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Available
          </span>
          <span className="flex items-center gap-1.5 font-medium text-cyan-700">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 animate-ping" /> Charging
          </span>
          <span className="flex items-center gap-1.5 font-medium text-amber-700">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Occupied
          </span>
          <span className="flex items-center gap-1.5 font-medium text-rose-700">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Maintenance
          </span>
        </div>
      </div>

      {/* Grid of Parking Bays */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
        {chargers.map((c) => {
          const isSelected = selected?.id === c.id;
          return (
            <button
              key={c.id}
              onClick={() => handleClick(c)}
              className={`p-3.5 rounded-2xl border text-left transition-all duration-200 relative overflow-hidden flex flex-col justify-between ${getStatusBg(c.status)} ${
                isSelected ? 'ring-2 ring-brand-green scale-[1.02] shadow-md' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-1 mb-2">
                <span className="text-xs font-bold text-navy-900 truncate">{c.charger_name}</span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/80 border border-slate-200 text-slate-700">
                  {c.power_rating} kW
                </span>
              </div>
              <p className="text-[11px] text-slate-600 truncate mb-2">{c.location}</p>
              <div className="flex items-center justify-between mt-auto">
                <StatusBadge status={c.status} size="sm" />
                <span className="text-[10px] text-slate-500 uppercase">{c.charger_type.replace('Type 2 ', '')}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Charger Quick Drawer */}
      {selected && (
        <div className="mt-6 p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white rounded-xl shadow-soft border border-slate-200 text-navy-900">
              <Zap className="w-5 h-5 text-brand-green" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-navy-900">{selected.charger_name}</h4>
              <p className="text-xs text-slate-500">{selected.location} • Type: {selected.charger_type} ({selected.power_rating} kW)</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={selected.status} size="md" />
            <button
              onClick={() => setSelected(null)}
              className="text-xs text-slate-400 hover:text-slate-600 font-medium px-2 py-1"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
