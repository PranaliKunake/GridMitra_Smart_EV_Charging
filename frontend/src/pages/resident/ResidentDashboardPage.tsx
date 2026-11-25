import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Car, Zap, Clock, Calendar, AlertCircle, Sun, ArrowRight,
  BatteryCharging, CheckCircle2, ShieldCheck, Play
} from 'lucide-react';
import { MetricCard } from '../../components/common/MetricCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EnergyFlowVisual } from '../../components/common/EnergyFlowVisual';
import api from '../../services/api';
import { ApiResponse } from '../../types';

export const ResidentDashboardPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await api.get<ApiResponse>('/resident/dashboard');
      setData(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading resident telemetry..." />;
  }

  const primaryEv = data?.primary_ev;
  const activeSession = data?.active_session;
  const pendingRequest = data?.pending_request;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-soft flex flex-wrap items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold mb-2">
            <span className="w-2 h-2 rounded-full bg-brand-green animate-ping" /> Flat {data?.resident?.flat_number} • {data?.resident?.parking_slot || 'P-12'}
          </div>
          <h2 className="text-2xl font-extrabold text-navy-900">{data?.greeting}</h2>
          <p className="text-xs text-slate-500 mt-1">
            Society: <span className="font-semibold text-navy-900">{data?.resident?.society_name || 'Sea Breeze CHS, Mumbai'}</span>
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap items-center gap-3">
          <NavLink
            to="/resident/request"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-green hover:bg-brand-greenHover text-navy-900 text-xs font-bold transition-all shadow-glow"
          >
            <Zap className="w-4 h-4" /> Request Charging
          </NavLink>
          <NavLink
            to="/resident/emergency"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold border border-rose-200 transition-all"
          >
            <AlertCircle className="w-4 h-4" /> EmergencyBoost
          </NavLink>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Registered EV"
          value={primaryEv ? primaryEv.vehicle_name : 'No EV added'}
          subtitle={primaryEv ? `${primaryEv.battery_capacity} kWh Battery (${primaryEv.vehicle_type})` : 'Register in My EVs'}
          icon={Car}
          variant="blue"
        />

        <MetricCard
          title="Current Battery"
          value={primaryEv ? `${primaryEv.current_battery_percentage}%` : 'N/A'}
          subtitle={activeSession ? 'Actively Charging' : 'Plugged out'}
          icon={BatteryCharging}
          variant="green"
        />

        <MetricCard
          title="SolarCredit Balance"
          value={data?.solar_credit_balance ?? 0}
          unit="Credits"
          subtitle="Earned from off-peak & solar charging"
          icon={Sun}
          variant="amber"
        />

        <MetricCard
          title="Charger Availability"
          value={data?.chargers_available ?? 0}
          unit={`/ ${data?.chargers_total ?? 3} Bays`}
          subtitle="Available for reservation"
          icon={Clock}
          variant="default"
        />
      </div>

      {/* Active Session Alert if running */}
      {activeSession && (
        <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-3xl p-6 text-white shadow-soft flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-xs">
              <Zap className="w-6 h-6 animate-bounce" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
                Active Live Session
              </span>
              <h3 className="text-lg font-extrabold mt-1">Charging on {activeSession.charger_name}</h3>
              <p className="text-xs text-white/90">
                Delivered {activeSession.energy_delivered} kWh • Rate {activeSession.current_power} kW • Cost INR {activeSession.cost}
              </p>
            </div>
          </div>
          <NavLink
            to="/resident/sessions"
            className="px-4 py-2 rounded-xl bg-white text-navy-900 font-bold text-xs hover:bg-slate-50 transition-colors shadow-soft"
          >
            Live Controls & Details →
          </NavLink>
        </div>
      )}

      {/* Pending Queue Status */}
      {pendingRequest && !activeSession && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-soft flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-brand-mint text-emerald-700 rounded-2xl">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-navy-900">Request #{pendingRequest.id}</span>
                <StatusBadge status={pendingRequest.status} />
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {pendingRequest.allocation_reason || 'Scheduled based on departure and available capacity.'}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs font-bold text-navy-900">{pendingRequest.requested_energy} kWh Requested</p>
            <p className="text-[11px] text-slate-400">Est. Cost: INR {pendingRequest.estimated_cost}</p>
          </div>
        </div>
      )}

      {/* Live Energy Flow Canvas */}
      <EnergyFlowVisual compact />

      {/* Recent Sessions Table */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-soft">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-navy-900">Recent Charging History</h3>
          <NavLink to="/resident/history" className="text-xs font-bold text-brand-green hover:underline">
            View All →
          </NavLink>
        </div>

        {(!data?.recent_sessions || data.recent_sessions.length === 0) ? (
          <p className="text-xs text-slate-400 py-6 text-center">No charging sessions recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-100">
                <tr>
                  <th className="pb-3 font-semibold">Date & Time</th>
                  <th className="pb-3 font-semibold">Vehicle</th>
                  <th className="pb-3 font-semibold">Bay / Charger</th>
                  <th className="pb-3 font-semibold">Energy (kWh)</th>
                  <th className="pb-3 font-semibold">Cost (INR)</th>
                  <th className="pb-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recent_sessions.map((s: any) => (
                  <tr key={s.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 text-slate-600 font-medium">{new Date(s.start_time).toLocaleString()}</td>
                    <td className="py-3 font-semibold text-navy-900">{s.vehicle_name}</td>
                    <td className="py-3 text-slate-600">{s.charger_name}</td>
                    <td className="py-3 font-bold text-navy-900">{s.energy_delivered}</td>
                    <td className="py-3 text-slate-700">₹{s.cost}</td>
                    <td className="py-3"><StatusBadge status={s.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
