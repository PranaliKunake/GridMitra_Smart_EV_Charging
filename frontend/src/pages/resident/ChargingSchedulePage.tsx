import React, { useEffect, useState } from 'react';
import { Calendar, Clock, Zap, AlertCircle, RefreshCw } from 'lucide-react';
import api from '../../services/api';
import { ChargingSchedule, ApiResponse } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const ChargingSchedulePage: React.FC = () => {
  const [schedules, setSchedules] = useState<ChargingSchedule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSchedules();
  }, []);

  const fetchSchedules = async () => {
    try {
      const res = await api.get<ApiResponse<ChargingSchedule[]>>('/fairshare/schedule');
      setSchedules(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading schedules..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-navy-900">Charging Schedule Timeline</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            FairShare AI scheduled charging windows synchronized with building load capacity
          </p>
        </div>
        <button
          onClick={fetchSchedules}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-soft"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {schedules.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
          <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-navy-900">No scheduled sessions at this moment</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Submit a charging request to receive an automated slot from FairShare AI.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-100">
                <tr>
                  <th className="pb-3 font-semibold">Charger Bay</th>
                  <th className="pb-3 font-semibold">Resident / Vehicle</th>
                  <th className="pb-3 font-semibold">Scheduled Start</th>
                  <th className="pb-3 font-semibold">Scheduled End</th>
                  <th className="pb-3 font-semibold">Allocated Rate</th>
                  <th className="pb-3 font-semibold">Priority Score</th>
                  <th className="pb-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {schedules.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 font-bold text-navy-900">{s.charger_name || `Bay ${s.charger_id}`}</td>
                    <td className="py-3">
                      <span className="font-semibold text-navy-900 block">{s.resident_name || 'Resident'}</span>
                      <span className="text-[11px] text-slate-500">{s.vehicle_name}</span>
                    </td>
                    <td className="py-3 text-slate-600 font-medium">
                      {new Date(s.scheduled_start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-3 text-slate-600 font-medium">
                      {new Date(s.scheduled_end).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-3 font-bold text-brand-green">{s.allocated_power} kW</td>
                    <td className="py-3 font-mono font-semibold text-navy-900">{s.priority_score}</td>
                    <td className="py-3"><StatusBadge status={s.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
