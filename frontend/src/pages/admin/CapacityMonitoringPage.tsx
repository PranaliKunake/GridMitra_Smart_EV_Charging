import { useState, useEffect } from 'react'
import { Gauge, ShieldCheck, AlertCircle, Save, Zap } from 'lucide-react'
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine
} from 'recharts'
import api from '../../services/api'
import { ApiResponse, CapacityMetrics } from '../../types'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { StatusBadge } from '../../components/common/StatusBadge'
import { MetricCard } from '../../components/common/MetricCard'

interface CapacityHistoryPoint {
  timestamp: string
  building_load_kw: number
  ev_load_kw: number
  total_load_kw: number
  solar_kw?: number
}

export default function CapacityMonitoringPage() {
  const [capacity, setCapacity] = useState<CapacityMetrics | null>(null)
  const [history, setHistory] = useState<CapacityHistoryPoint[]>([])
  const [configuredCap, setConfiguredCap] = useState('')
  const [safetyReserve, setSafetyReserve] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const fetchData = async () => {
    try {
      const [capRes, histRes] = await Promise.all([
        api.get<ApiResponse<CapacityMetrics>>('/capacity/current'),
        api.get<ApiResponse<CapacityHistoryPoint[]>>('/capacity/history?hours=24'),
      ])
      const cap = capRes.data.data
      setCapacity(cap)
      setConfiguredCap(String(cap.configured_capacity))
      setSafetyReserve(String(cap.safety_reserve))
      setHistory(histRes.data.data || [])
    } catch {
      setError('Failed to load capacity telemetry')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')
    try {
      const res = await api.put<ApiResponse<CapacityMetrics>>('/capacity/settings', {
        configured_capacity: parseFloat(configuredCap),
        safety_reserve: parseFloat(safetyReserve),
      })
      setCapacity(res.data.data)
      setMessage('Transformer capacity & safety reserve updated')
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to update capacity settings')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingSpinner text="Loading transformer capacity telemetry..." />

  const chartData = history.map((h) => ({
    time: new Date(h.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    Building: Number((h.building_load_kw ?? 0).toFixed(1)),
    EV: Number((h.ev_load_kw ?? 0).toFixed(1)),
    Total: Number((h.total_load_kw ?? 0).toFixed(1)),
  }))

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Capacity Monitoring & Transformer Guard</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Enforces strict electrical safety reserve so EV charging never trips the society transformer
          </p>
        </div>
        {capacity && <StatusBadge status={capacity.status} size="md" />}
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-rose-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}
      {message && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-emerald-700 text-sm">
          {message}
        </div>
      )}

      {capacity && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Sanctioned / Configured"
            value={capacity.configured_capacity}
            unit="kW"
            subtitle={`Sanctioned: ${capacity.sanctioned_load} kW`}
            icon={Gauge}
          />
          <MetricCard
            title="Building Non-EV Load"
            value={capacity.current_building_load.toFixed(1)}
            unit="kW"
            subtitle="Lifts, pumps, common lights"
            icon={Zap}
            variant="blue"
          />
          <MetricCard
            title="Active EV Load"
            value={capacity.active_ev_load.toFixed(1)}
            unit="kW"
            subtitle={`${capacity.active_sessions_count ?? 0} active sessions`}
            icon={Zap}
            variant="green"
          />
          <MetricCard
            title="Protected Safety Reserve"
            value={capacity.safety_reserve.toFixed(1)}
            unit="kW"
            subtitle={`Remaining EV Headroom: ${capacity.remaining_ev_capacity.toFixed(1)} kW`}
            icon={ShieldCheck}
            variant="amber"
          />
        </div>
      )}

      {/* 24h Load Chart */}
      <div className="bg-white rounded-2xl shadow-soft border border-slate-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-bold text-navy-900">24-Hour Load Profile (Actual & Simulated)</h2>
            <p className="text-xs text-slate-500">Building base load stacked with EV charging demand</p>
          </div>
          {capacity && (
            <span className="text-xs font-semibold text-rose-600 bg-rose-50 px-3 py-1 rounded-full">
              Safe Limit: {(capacity.configured_capacity - capacity.safety_reserve).toFixed(1)} kW
            </span>
          )}
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="time" tick={{ fontSize: 11 }} />
              <YAxis unit=" kW" tick={{ fontSize: 11 }} />
              <Tooltip />
              {capacity && (
                <ReferenceLine
                  y={capacity.configured_capacity - capacity.safety_reserve}
                  stroke="#ef4444"
                  strokeDasharray="4 4"
                  label={{ value: 'Safe Limit', fill: '#ef4444', fontSize: 11 }}
                />
              )}
              <Area type="monotone" dataKey="Building" stackId="1" stroke="#10243A" fill="#10243A" fillOpacity={0.2} />
              <Area type="monotone" dataKey="EV" stackId="1" stroke="#35D07F" fill="#35D07F" fillOpacity={0.45} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Capacity Settings Form */}
      <form onSubmit={handleSaveSettings} className="bg-white rounded-2xl shadow-soft border border-slate-100 p-6">
        <h2 className="font-bold text-navy-900 mb-4">Update Transformer Limits</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Configured Capacity (kW)</label>
            <input
              type="number"
              step="0.5"
              value={configuredCap}
              onChange={(e) => setConfiguredCap(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-green"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Safety Reserve (kW)</label>
            <input
              type="number"
              step="0.5"
              value={safetyReserve}
              onChange={(e) => setSafetyReserve(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-green"
              required
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand-green text-white font-semibold text-sm hover:bg-emerald-500 transition-all disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Limits'}
          </button>
        </div>
      </form>
    </div>
  )
}
