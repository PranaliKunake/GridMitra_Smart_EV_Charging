import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, Clock, BatteryCharging, AlertCircle, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import api from '../../services/api';
import { EV, Charger, ApiResponse } from '../../types';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const RequestChargingPage: React.FC = () => {
  const [evs, setEvs] = useState<EV[]>([]);
  const [chargers, setChargers] = useState<Charger[]>([]);
  const [selectedEvId, setSelectedEvId] = useState<number | ''>('');
  const [currentBattery, setCurrentBattery] = useState(40);
  const [targetBattery, setTargetBattery] = useState(85);
  const [departureTime, setDepartureTime] = useState('');
  const [urgency, setUrgency] = useState<'Low' | 'Normal' | 'High'>('Normal');
  const [preference, setPreference] = useState('Balanced');
  const [notes, setNotes] = useState('');
  const [assignedChargerId, setAssignedChargerId] = useState<number | ''>('');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();

  useEffect(() => {
    // Set default departure to 6 hours from now
    const d = new Date(Date.now() + 6 * 3600 * 1000);
    const localIso = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    setDepartureTime(localIso);

    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [evRes, chgRes] = await Promise.all([
        api.get<ApiResponse<EV[]>>('/evs'),
        api.get<ApiResponse<Charger[]>>('/chargers'),
      ]);
      setEvs(evRes.data.data);
      if (evRes.data.data.length > 0) {
        setSelectedEvId(evRes.data.data[0].id);
        setCurrentBattery(evRes.data.data[0].current_battery_percentage || 40);
      }
      setChargers(chgRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const selectedEV = evs.find((e) => e.id === Number(selectedEvId));

  // Dynamic calculations
  const batteryDeficitPct = Math.max(0, targetBattery - currentBattery);
  const packSize = selectedEV?.battery_capacity || 40.5;
  const energyRequired = Math.round(((batteryDeficitPct / 100.0) * packSize) * 10) / 10;
  const estCost = Math.round(energyRequired * 11.5 * 10) / 10;
  const estDurationHours = Math.round((energyRequired / 7.4) * 1.1 * 10) / 10;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvId || !departureTime) {
      setError('Please select an EV and departure deadline');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await api.post('/charging/requests', {
        ev_id: Number(selectedEvId),
        current_battery: currentBattery,
        target_battery: targetBattery,
        departure_time: new Date(departureTime).toISOString(),
        urgency,
        charging_preference: preference,
        notes: notes || null,
        assigned_charger_id: assignedChargerId ? Number(assignedChargerId) : null,
      });
      navigate('/resident/queue');
    } catch (err: any) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading charging options..." />;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-navy-900">Request EV Charging Slot</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          FairShare AI will schedule your session respecting your departure time and building capacity
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Request Form */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-soft">
          {error && (
            <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* EV Selection */}
            <div>
              <label className="block text-xs font-bold text-navy-900 uppercase tracking-wider mb-1.5">
                Select Electric Vehicle
              </label>
              {evs.length === 0 ? (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
                  No EV registered yet.{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/resident/evs')}
                    className="font-bold underline"
                  >
                    Register your vehicle first
                  </button>
                </div>
              ) : (
                <select
                  value={selectedEvId}
                  onChange={(e) => {
                    const id = Number(e.target.value);
                    setSelectedEvId(id);
                    const found = evs.find((v) => v.id === id);
                    if (found) setCurrentBattery(found.current_battery_percentage || 40);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-navy-900 focus:outline-none focus:ring-2 focus:ring-brand-green"
                >
                  {evs.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.vehicle_name} ({e.vehicle_model} • {e.battery_capacity} kWh)
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Battery Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5 text-navy-900">
                  <span>Current Battery:</span>
                  <span className="text-brand-green">{currentBattery}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="95"
                  step="5"
                  value={currentBattery}
                  onChange={(e) => setCurrentBattery(Number(e.target.value))}
                  className="w-full accent-brand-green"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5 text-navy-900">
                  <span>Target Battery:</span>
                  <span className="text-navy-900">{targetBattery}%</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="100"
                  step="5"
                  value={targetBattery}
                  onChange={(e) => setTargetBattery(Number(e.target.value))}
                  className="w-full accent-navy-900"
                />
              </div>
            </div>

            {/* Departure Time */}
            <div>
              <label className="block text-xs font-bold text-navy-900 uppercase tracking-wider mb-1.5">
                Departure Deadline
              </label>
              <input
                type="datetime-local"
                required
                value={departureTime}
                onChange={(e) => setDepartureTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-navy-900 focus:outline-none focus:ring-2 focus:ring-brand-green"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                FairShare ensures your required battery is delivered before this time.
              </p>
            </div>

            {/* Urgency */}
            <div>
              <label className="block text-xs font-bold text-navy-900 uppercase tracking-wider mb-1.5">
                Request Priority
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['Low', 'Normal', 'High'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setUrgency(lvl)}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                      urgency === lvl
                        ? 'border-brand-green bg-emerald-50 text-navy-900 ring-1 ring-brand-green'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {lvl} Urgency
                  </button>
                ))}
              </div>
            </div>

            {/* Charging Preference */}
            <div>
              <label className="block text-xs font-bold text-navy-900 uppercase tracking-wider mb-1.5">
                Charging Mode
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'Balanced', label: 'Balanced (Recommended)', desc: 'Optimal speed & fairness' },
                  { id: 'Fastest', label: 'Fastest Available', desc: 'Maximum charger speed' },
                  { id: 'Solar-Optimized', label: 'Solar-Optimized', desc: 'Maximize SolarCredits' },
                  { id: 'Economy', label: 'Off-Peak Economy', desc: 'Lowest tariff rates' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPreference(m.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      preference === m.id
                        ? 'border-brand-green bg-emerald-50 text-navy-900 ring-1 ring-brand-green'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span className="block text-xs font-bold">{m.label}</span>
                    <span className="block text-[10px] text-slate-500">{m.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting || evs.length === 0}
              className="w-full mt-4 py-3.5 px-4 rounded-xl shadow-glow text-xs font-bold text-navy-900 bg-brand-green hover:bg-brand-greenHover focus:outline-none focus:ring-2 focus:ring-brand-green disabled:opacity-50 transition-all flex items-center justify-center gap-2"
            >
              {submitting ? 'Submitting to Queue...' : 'Confirm & Schedule Slot'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Live Calculation Summary Card */}
        <div className="space-y-4">
          <div className="bg-navy-900 text-white rounded-3xl p-6 border border-navy-800 shadow-card">
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <Zap className="w-4 h-4 text-brand-green" /> Estimated Session Specs
            </h3>

            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between pb-3 border-b border-navy-800">
                <span className="text-slate-400">Energy Required:</span>
                <span className="font-extrabold text-white">{energyRequired} kWh</span>
              </div>
              <div className="flex justify-between pb-3 border-b border-navy-800">
                <span className="text-slate-400">Estimated Duration:</span>
                <span className="font-extrabold text-white">~{estDurationHours} Hours</span>
              </div>
              <div className="flex justify-between pb-3 border-b border-navy-800">
                <span className="text-slate-400">Estimated Cost:</span>
                <span className="font-extrabold text-brand-green">₹{estCost}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Society Tariff:</span>
                <span className="font-medium text-slate-300">₹11.50 / kWh</span>
              </div>
            </div>

            <div className="mt-5 p-3 rounded-2xl bg-navy-800 border border-navy-700 text-[11px] text-slate-300 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-brand-green shrink-0 mt-0.5" />
              <span>
                Safety Protected: FairShare AI will queue your request without violating the transformer safety reserve.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
