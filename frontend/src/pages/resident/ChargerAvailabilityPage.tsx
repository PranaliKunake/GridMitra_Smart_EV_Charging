import { useState, useEffect } from 'react'
import { MapPin, Zap, CheckCircle, XCircle, Clock } from 'lucide-react'
import api from '../../services/api'
import { Charger } from '../../types'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { StatusBadge } from '../../components/common/StatusBadge'

export default function ChargerAvailabilityPage() {
  const [chargers, setChargers] = useState<Charger[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState<'all' | 'available' | 'in_use' | 'offline'>('all')

  useEffect(() => {
    fetchChargers()
    const interval = setInterval(fetchChargers, 30000)
    return () => clearInterval(interval)
  }, [])

  const fetchChargers = async () => {
    try {
      const res = await api.get('/chargers')
      setChargers(res.data.data || [])
    } catch {
      setError('Failed to load charger data')
    } finally {
      setLoading(false)
    }
  }

  const filtered = chargers.filter(c => {
    if (filter === 'all') return true
    if (filter === 'available') return c.status === 'Available'
    if (filter === 'in_use') return c.status === 'Charging' || c.status === 'Occupied' || c.status === 'Reserved'
    if (filter === 'offline') return c.status === 'Offline' || c.status === 'Maintenance'
    return true
  })

  const stats = {
    available: chargers.filter(c => c.status === 'Available').length,
    in_use: chargers.filter(c => c.status === 'Charging' || c.status === 'Occupied' || c.status === 'Reserved').length,
    offline: chargers.filter(c => c.status === 'Offline' || c.status === 'Maintenance').length,
  }

  if (loading) return <LoadingSpinner text="Loading charger availability..." />

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Charger Availability</h1>
        <p className="text-sm text-slate-500 mt-1">Real-time status of all EV charging bays</p>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-rose-700 text-sm">{error}</div>
      )}

      <div className="grid grid-cols-3 gap-4">
        <div
          onClick={() => setFilter('available')}
          className={`bg-white rounded-xl p-4 shadow-card cursor-pointer border-2 transition-all ${filter === 'available' ? 'border-brand-green' : 'border-transparent'}`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-brand-green" />
            </div>
            <div>
              <div className="text-2xl font-bold text-navy-900">{stats.available}</div>
              <div className="text-xs text-slate-500">Available</div>
            </div>
          </div>
        </div>
        <div
          onClick={() => setFilter('in_use')}
          className={`bg-white rounded-xl p-4 shadow-card cursor-pointer border-2 transition-all ${filter === 'in_use' ? 'border-blue-500' : 'border-transparent'}`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <Zap className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-navy-900">{stats.in_use}</div>
              <div className="text-xs text-slate-500">In Use</div>
            </div>
          </div>
        </div>
        <div
          onClick={() => setFilter('offline')}
          className={`bg-white rounded-xl p-4 shadow-card cursor-pointer border-2 transition-all ${filter === 'offline' ? 'border-rose-500' : 'border-transparent'}`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-rose-100 rounded-xl flex items-center justify-center">
              <XCircle className="w-5 h-5 text-rose-500" />
            </div>
            <div>
              <div className="text-2xl font-bold text-navy-900">{stats.offline}</div>
              <div className="text-xs text-slate-500">Offline / Maintenance</div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        {(['all', 'available', 'in_use', 'offline'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${filter === f ? 'bg-navy-900 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}
          >
            {f === 'all' ? 'All' : f === 'in_use' ? 'In Use' : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(charger => (
          <div key={charger.id} className="bg-white rounded-xl shadow-card p-5 border border-slate-100">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-semibold text-navy-900">{charger.charger_name || `Bay ${charger.id}`}</h3>
                <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> {charger.location || 'Basement Parking'}
                </p>
              </div>
              <StatusBadge status={charger.status} />
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Type</span>
                <span className="font-medium text-navy-900">{charger.charger_type}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Power</span>
                <span className="font-medium text-navy-900">{charger.power_rating} kW</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Connectivity</span>
                <span className="font-medium text-navy-900">{charger.connectivity_status}</span>
              </div>
            </div>
            {charger.status === 'Available' && (
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2 text-brand-green text-xs font-medium">
                <CheckCircle className="w-3.5 h-3.5" />
                Ready to charge
              </div>
            )}
            {(charger.status === 'Charging' || charger.status === 'Occupied') && (
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2 text-blue-600 text-xs font-medium">
                <Clock className="w-3.5 h-3.5" />
                Session in progress
              </div>
            )}
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-3 text-center py-16 text-slate-400">
            <Zap className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>No chargers match this filter</p>
          </div>
        )}
      </div>

      <p className="text-xs text-slate-400 text-center">Auto-refreshes every 30 seconds</p>
    </div>
  )
}
