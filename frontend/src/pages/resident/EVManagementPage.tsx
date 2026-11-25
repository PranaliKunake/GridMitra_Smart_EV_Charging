import React, { useEffect, useState } from 'react';
import { Car, Plus, Trash2, BatteryCharging, Zap, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import { EV, ApiResponse } from '../../types';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const EVManagementPage: React.FC = () => {
  const [evs, setEvs] = useState<EV[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form states
  const [vehicleName, setVehicleName] = useState('');
  const [vehicleModel, setVehicleModel] = useState('');
  const [vehicleType, setVehicleType] = useState<'4W' | '2W'>('4W');
  const [regNumber, setRegNumber] = useState('');
  const [batteryCap, setBatteryCap] = useState('40.5');
  const [currentBattery, setCurrentBattery] = useState('50');
  const [maxRate, setMaxRate] = useState('7.4');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchEVs();
  }, []);

  const fetchEVs = async () => {
    try {
      const res = await api.get<ApiResponse<EV[]>>('/evs');
      setEvs(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddEV = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await api.post('/evs', {
        vehicle_name: vehicleName,
        vehicle_model: vehicleModel,
        vehicle_type: vehicleType,
        registration_number: regNumber,
        battery_capacity: parseFloat(batteryCap),
        current_battery_percentage: parseFloat(currentBattery),
        max_charging_rate: parseFloat(maxRate),
      });
      setShowAddModal(false);
      resetForm();
      fetchEVs();
    } catch (err: any) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteEV = async (id: number) => {
    if (!confirm('Are you sure you want to remove this EV from your profile?')) return;
    try {
      await api.delete(`/evs/${id}`);
      fetchEVs();
    } catch (err) {
      console.error(err);
    }
  };

  const resetForm = () => {
    setVehicleName('');
    setVehicleModel('');
    setVehicleType('4W');
    setRegNumber('');
    setBatteryCap('40.5');
    setCurrentBattery('50');
    setMaxRate('7.4');
  };

  if (loading) return <LoadingSpinner text="Loading EV fleet..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-navy-900">Registered Electric Vehicles</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage your registered 2-wheelers and 4-wheelers for FairShare scheduling
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-green hover:bg-brand-greenHover text-navy-900 text-xs font-bold transition-all shadow-glow"
        >
          <Plus className="w-4 h-4" /> Add Vehicle
        </button>
      </div>

      {evs.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
          <Car className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-navy-900">No vehicles registered yet</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto mb-4">
            Add your EV details to start requesting charging slots, FairShare scheduling, and tracking battery health.
          </p>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold shadow-soft"
          >
            Add Your First EV
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {evs.map((ev) => (
            <div
              key={ev.id}
              className="bg-white rounded-3xl p-6 border border-slate-200 shadow-soft hover:shadow-card transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {ev.vehicle_type}
                    </span>
                    <h3 className="text-base font-extrabold text-navy-900 mt-1.5">{ev.vehicle_name}</h3>
                    <p className="text-xs text-slate-500">{ev.vehicle_model}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteEV(ev.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Remove vehicle"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-4 p-3.5 bg-slate-50 rounded-2xl space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Reg. Number:</span>
                    <span className="font-semibold text-navy-900">{ev.registration_number || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Pack Capacity:</span>
                    <span className="font-bold text-navy-900">{ev.battery_capacity} kWh</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Max Charging Speed:</span>
                    <span className="font-semibold text-navy-900">{ev.max_charging_rate} kW</span>
                  </div>
                </div>

                {/* Battery Bar */}
                <div className="mt-4">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-500 font-medium">Current Battery:</span>
                    <span className="font-bold text-brand-green">{ev.current_battery_percentage}%</span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${ev.current_battery_percentage}%` }}
                      className="bg-brand-green h-full rounded-full transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add EV Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-card border border-slate-200">
            <h3 className="text-lg font-bold text-navy-900 mb-1">Add Registered Electric Vehicle</h3>
            <p className="text-xs text-slate-500 mb-4">Enter accurate pack size for precise charging duration calculations.</p>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleAddEV} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-navy-900 uppercase tracking-wider mb-1">Vehicle Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => { setVehicleType('4W'); setBatteryCap('40.5'); setMaxRate('7.4'); }}
                    className={`p-2 rounded-xl border text-xs font-bold ${
                      vehicleType === '4W' ? 'border-brand-green bg-emerald-50 text-navy-900' : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    4-Wheeler (Car)
                  </button>
                  <button
                    type="button"
                    onClick={() => { setVehicleType('2W'); setBatteryCap('3.7'); setMaxRate('3.3'); }}
                    className={`p-2 rounded-xl border text-xs font-bold ${
                      vehicleType === '2W' ? 'border-brand-green bg-emerald-50 text-navy-900' : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    2-Wheeler (Scooter/Bike)
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-navy-900 uppercase tracking-wider mb-1">Make / Model Name</label>
                <input
                  type="text"
                  required
                  value={vehicleName}
                  onChange={(e) => setVehicleName(e.target.value)}
                  placeholder="e.g. Tata Nexon EV, MG ZS EV, Ather 450X"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-navy-900 focus:outline-none focus:ring-2 focus:ring-brand-green"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-navy-900 uppercase tracking-wider mb-1">Variant / Edition</label>
                <input
                  type="text"
                  required
                  value={vehicleModel}
                  onChange={(e) => setVehicleModel(e.target.value)}
                  placeholder="e.g. Max Dark Edition, Gen 3"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-navy-900 focus:outline-none focus:ring-2 focus:ring-brand-green"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-navy-900 uppercase tracking-wider mb-1">Registration Plate (Optional)</label>
                <input
                  type="text"
                  value={regNumber}
                  onChange={(e) => setRegNumber(e.target.value)}
                  placeholder="MH-01-EE-4521"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-navy-900 focus:outline-none focus:ring-2 focus:ring-brand-green"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-navy-900 uppercase tracking-wider mb-1">Battery (kWh)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={batteryCap}
                    onChange={(e) => setBatteryCap(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-navy-900 focus:outline-none focus:ring-2 focus:ring-brand-green"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-navy-900 uppercase tracking-wider mb-1">Current %</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    required
                    value={currentBattery}
                    onChange={(e) => setCurrentBattery(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-navy-900 focus:outline-none focus:ring-2 focus:ring-brand-green"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-brand-green text-navy-900 font-bold text-xs shadow-glow disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Save Vehicle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
