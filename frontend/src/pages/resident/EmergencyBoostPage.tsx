import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Zap, ShieldCheck, Clock, ArrowRight, BatteryCharging, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';
import { EV, ApiResponse } from '../../types';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const EmergencyBoostPage: React.FC = () => {
  const [evs, setEvs] = useState<EV[]>([]);
  const [selectedEvId, setSelectedEvId] = useState<number | ''>('');
  const [currentBattery, setCurrentBattery] = useState(15);
  const [targetBattery, setTargetBattery] = useState(75);
  const [departureTime, setDepartureTime] = useState('');
  const [reason, setReason] = useState('Medical Emergency / Lilavati Hospital');
  const [evaluation, setEvaluation] = useState<any | null>(null);

  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();

  useEffect(() => {
    // Default departure in 1.5 hours
    const d = new Date(Date.now() + 1.5 * 3600 * 1000);
    const localIso = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    setDepartureTime(localIso);

    fetchEVs();
  }, []);

  const fetchEVs = async () => {
    try {
      const res = await api.get<ApiResponse<EV[]>>('/evs');
      setEvs(res.data.data);
      if (res.data.data.length > 0) {
        setSelectedEvId(res.data.data[0].id);
        setCurrentBattery(res.data.data[0].current_battery_percentage || 15);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const selectedEV = evs.find((e) => e.id === Number(selectedEvId));

  const handleEvaluate = async () => {
    if (!departureTime || !selectedEV) return;
    setEvaluating(true);
    setError(null);
    try {
      const res = await api.post<ApiResponse>('/emergency/evaluate', {
        departure_time: new Date(departureTime).toISOString(),
        current_battery: currentBattery,
        target_battery: targetBattery,
        battery_capacity: selectedEV.battery_capacity,
      });
      setEvaluation(res.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setEvaluating(false);
    }
  };

  const handleConfirmEmergency = async () => {
    if (!selectedEvId || !departureTime) return;
    setSubmitting(true);
    setError(null);
    try {
      await api.post('/emergency/request', {
        ev_id: Number(selectedEvId),
        departure_time: new Date(departureTime).toISOString(),
        current_battery: currentBattery,
        target_battery: targetBattery,
        reason,
      });
      navigate('/resident/queue');
    } catch (err: any) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading EmergencyBoost..." />;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Alert Header */}
      <div className="bg-gradient-to-r from-rose-600 to-red-700 rounded-3xl p-6 sm:p-8 text-white shadow-soft">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-xl bg-white/20">
            <AlertCircle className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
              Priority Override Protocol
            </span>
            <h2 className="text-xl sm:text-2xl font-black mt-1">EmergencyBoost Dispatch</h2>
          </div>
        </div>
        <p className="text-xs text-white/90 max-w-2xl leading-relaxed mt-2">
          For urgent essential trips, hospital visits, or critical low-battery departures. Evaluates the maximum deliverable energy before your deadline without violating electrical transformer safety limits.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Inputs */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-soft space-y-4">
          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-navy-900 uppercase tracking-wider mb-1.5">
              Select Vehicle
            </label>
            <select
              value={selectedEvId}
              onChange={(e) => setSelectedEvId(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-navy-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
            >
              {evs.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.vehicle_name} ({e.battery_capacity} kWh)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div>
              <label className="block text-xs font-bold text-navy-900 mb-1">Current Battery</label>
              <input
                type="number"
                min="1"
                max="90"
                value={currentBattery}
                onChange={(e) => setCurrentBattery(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-navy-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-navy-900 mb-1">Target Battery</label>
              <input
                type="number"
                min="20"
                max="100"
                value={targetBattery}
                onChange={(e) => setTargetBattery(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-navy-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-navy-900 uppercase tracking-wider mb-1.5">
              Urgent Departure Time
            </label>
            <input
              type="datetime-local"
              required
              value={departureTime}
              onChange={(e) => setDepartureTime(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-navy-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-navy-900 uppercase tracking-wider mb-1.5">
              Emergency Reason
            </label>
            <input
              type="text"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Hospital trip, airport departure"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-navy-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div className="flex gap-3 pt-3">
            <button
              type="button"
              onClick={handleEvaluate}
              disabled={evaluating}
              className="flex-1 py-3 px-4 rounded-xl border border-slate-300 text-xs font-bold text-navy-900 hover:bg-slate-50 transition-colors"
            >
              {evaluating ? 'Evaluating...' : '1. Run Feasibility Evaluation'}
            </button>
            <button
              type="button"
              onClick={handleConfirmEmergency}
              disabled={submitting}
              className="flex-1 py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-soft transition-colors flex items-center justify-center gap-1.5"
            >
              <Zap className="w-4 h-4" /> {submitting ? 'Dispatching...' : '2. Dispatch EmergencyBoost'}
            </button>
          </div>
        </div>

        {/* Feasibility Assessment Display */}
        <div className="space-y-4">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-soft">
            <h3 className="text-sm font-bold text-navy-900 mb-3 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> Engineering Evaluation
            </h3>

            {!evaluation ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                Click &quot;Run Feasibility Evaluation&quot; to calculate achievable charge before departure.
              </p>
            ) : (
              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>Feasible Delivery: {evaluation.deliverable_energy_kwh} kWh ({evaluation.achievable_battery_pct}% Battery)</span>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Available Time:</span>
                    <span className="font-bold text-navy-900">{evaluation.hours_available} Hours</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Fast Bay Rating:</span>
                    <span className="font-bold text-navy-900">{evaluation.assigned_power_kw} kW</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Recommended Bay:</span>
                    <span className="font-semibold text-navy-900">{evaluation.recommended_charger}</span>
                  </div>
                </div>

                <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600">
                  <strong>Impact on neighbors:</strong> {evaluation.impact_message}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
