import React, { useEffect, useState } from 'react';
import { ListOrdered, RefreshCw, Info, CheckCircle2, AlertCircle, Zap } from 'lucide-react';
import api from '../../services/api';
import { ChargingRequest, ApiResponse } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const FairShareQueuePage: React.FC = () => {
  const [queue, setQueue] = useState<ChargingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [recalculating, setRecalculating] = useState(false);
  const [selectedExplanation, setSelectedExplanation] = useState<any | null>(null);

  useEffect(() => {
    fetchQueue();
  }, []);

  const fetchQueue = async () => {
    try {
      const res = await api.get<ApiResponse<ChargingRequest[]>>('/fairshare/queue');
      setQueue(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRecalculate = async () => {
    setRecalculating(true);
    try {
      await api.post('/fairshare/recalculate');
      await fetchQueue();
    } catch (err) {
      console.error(err);
    } finally {
      setRecalculating(false);
    }
  };

  const fetchExplanation = async (id: number) => {
    try {
      const res = await api.get<ApiResponse>(`/fairshare/explanation/${id}`);
      setSelectedExplanation(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <LoadingSpinner text="Loading FairShare queue..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-navy-900">Live FairShare AI Queue</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Transparent deterministic priority ranking based on urgency, departure time, and anti-monopoly fairness
          </p>
        </div>
        <button
          onClick={handleRecalculate}
          disabled={recalculating}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 text-white hover:bg-navy-800 text-xs font-bold transition-all shadow-soft disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${recalculating ? 'animate-spin' : ''}`} />
          {recalculating ? 'Recalculating...' : 'Recalculate Queue'}
        </button>
      </div>

      {queue.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
          <ListOrdered className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-navy-900">FairShare queue is currently empty</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            All submitted requests have either completed or there are no active sessions.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-100">
                <tr>
                  <th className="pb-3 font-semibold">Rank</th>
                  <th className="pb-3 font-semibold">Resident</th>
                  <th className="pb-3 font-semibold">Vehicle</th>
                  <th className="pb-3 font-semibold">Energy Deficit</th>
                  <th className="pb-3 font-semibold">Departure</th>
                  <th className="pb-3 font-semibold">Urgency</th>
                  <th className="pb-3 font-semibold">Priority Score</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold text-right">Transparency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {queue.map((req, idx) => (
                  <tr key={req.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 font-extrabold text-navy-900 font-mono text-sm">#{idx + 1}</td>
                    <td className="py-3">
                      <span className="font-semibold text-navy-900 block">{req.resident_name || 'Resident'}</span>
                      <span className="text-[11px] text-slate-500">Flat {req.flat_number}</span>
                    </td>
                    <td className="py-3 font-medium text-navy-900">{req.vehicle_name}</td>
                    <td className="py-3 font-bold text-slate-700">{req.requested_energy} kWh</td>
                    <td className="py-3 text-slate-600 font-medium">
                      {new Date(req.departure_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-3">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        req.urgency === 'Emergency' ? 'bg-rose-100 text-rose-800' :
                        req.urgency === 'High' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {req.urgency}
                      </span>
                    </td>
                    <td className="py-3 font-bold font-mono text-brand-green text-sm">{req.priority_score}</td>
                    <td className="py-3"><StatusBadge status={req.status} /></td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => fetchExplanation(req.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-navy-900 hover:text-brand-green underline"
                      >
                        <Info className="w-3.5 h-3.5" /> Explain
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Explanation Modal */}
      {selectedExplanation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-card border border-slate-200">
            <div className="flex items-start justify-between gap-2 mb-4">
              <div>
                <h3 className="text-base font-extrabold text-navy-900">
                  FairShare Decision Breakdown
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedExplanation.resident_name} • {selectedExplanation.vehicle_name}
                </p>
              </div>
              <span className="text-sm font-extrabold font-mono text-brand-green bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
                Score: {selectedExplanation.priority_score}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-mono text-navy-900 mb-4">
              &quot;{selectedExplanation.allocation_reason}&quot;
            </div>

            <div className="space-y-2.5 text-xs">
              {Object.entries(selectedExplanation.component_scores || {}).map(([key, item]: [string, any]) => (
                <div key={key} className="flex justify-between items-center p-2 rounded-xl bg-slate-50">
                  <span className="capitalize text-slate-600 font-medium">{key.replace('_', ' ')}:</span>
                  <div className="text-right">
                    <span className="font-bold text-navy-900">{item.score}/100</span>
                    <span className="text-[10px] text-slate-400 ml-1.5">(Weight: {Math.round(item.weight * 100)}%)</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedExplanation(null)}
                className="px-5 py-2 rounded-xl bg-navy-900 text-white font-bold text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
