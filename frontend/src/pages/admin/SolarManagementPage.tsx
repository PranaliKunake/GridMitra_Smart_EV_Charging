import { useState, useEffect } from 'react'
import { Sun, Leaf, Zap, Save } from 'lucide-react'
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip
} from 'recharts'
import api from '../../services/api'
import { ApiResponse, SolarStatus } from '../../types'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { MetricCard } from '../../components/common/MetricCard'

interface SolarHistoryPoint {
  timestamp: string
  generation_kw: number
  surplus_kw: number
}

export default function SolarManagementPage() {
  const [solar, setSolar] = useState<SolarStatus | null>(null)
  const [history, setHistory] = useState<SolarHistoryPoint[]>([])
  const [enabled, setEnabled] = useState(false)
  const [capacity, setCapacity] = useState('0')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  const fetchSolar = async () => {
    try {
      const [curRes, histRes] = await Promise.all([
        api.get<ApiResponse<SolarStatus>>('/solar/current'),
        api.get<ApiResponse<SolarHistoryPoint[]>>('/solar/history?hours=24'),
      ])
      setSolar(curRes.data.data)
      setEnabled(curRes.data.data.solar_enabled)
      setCapacity(String(curRes.data.data.solar_capacity))
      setHistory(histRes.data.data || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSolar()
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage('')
    try {
      const res = await api.put<ApiResponse<SolarStatus>>('/solar/settings', {
        solar_enabled: enabled,
        solar_capacity: parseFloat(capacity) || 0,
      })
      setSolar(res.data.data)
      setMessage('Solar configuration updated')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingSpinner text="Loading Solar & SolarCredit Telemetry..." />

  const chartData = history.map((h) => ({
    time: new Date(h.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    Generation: Number((h.generation_kw ?? 0).toFixed(1)),
    Surplus: Number((h.surplus_kw ?? 0).toFixed(1)),
  }))

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Solar & SolarCredit Management</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            GridMitra is Grid-First and Solar-Optional — configure rooftop solar integration cleanly
          </p>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
          solar?.solar_enabled
            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
            : 'bg-slate-100 text-slate-600 border-slate-200'
        }`}>
          {solar?.solar_enabled ? 'Solar Integration Active' : 'Pure Grid Mode (Solar Disabled)'}
        </span>
      </div>

      {message && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-emerald-700 text-sm">
          {message}
        </div>
      )}

      {solar && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Current Generation"
            value={solar.current_generation.toFixed(1)}
            unit="kW"
            subtitle={`Installed: ${solar.solar_capacity} kWp`}
            icon={Sun}
            variant="amber"
          />
          <MetricCard
            title="Available EV Surplus"
            value={solar.available_surplus.toFixed(1)}
            unit="kW"
            subtitle="Excess solar routed to EVs"
            icon={Zap}
            variant="green"
          />
          <MetricCard
            title="SolarCredit Rate"
            value={`₹${solar.solar_credits_rate.toFixed(2)}`}
            unit="/ kWh"
            subtitle="Resident green charging reward"
            icon={Sun}
            variant="blue"
          />
          <MetricCard
            title="Estimated CO₂ Saved"
            value={solar.estimated_co2_saved_kg.toFixed(1)}
            unit="kg"
            subtitle="India grid factor 0.82 kg/kWh"
            icon={Leaf}
            variant="green"
          />
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white rounded-2xl shadow-soft border border-slate-100 p-6">
        <h2 className="font-bold text-navy-900 mb-4">Solar-Optional Configuration</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
              className="w-4 h-4 accent-brand-green"
            />
            <span className="text-sm font-semibold text-navy-900">Enable Rooftop Solar & SolarCredits</span>
          </label>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Solar Capacity (kWp)</label>
            <input
              type="number"
              step="0.5"
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              disabled={!enabled}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm disabled:bg-slate-50"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand-green text-white font-semibold text-sm hover:bg-emerald-500 transition-all"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Update Solar Settings'}
          </button>
        </div>
      </form>

      {chartData.length > 0 && (
        <div className="bg-white rounded-2xl shadow-soft border border-slate-100 p-6">
          <h2 className="font-bold text-navy-900 mb-4">24-Hour Solar Generation & Surplus</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                <YAxis unit=" kW" tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="Generation" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.25} />
                <Area type="monotone" dataKey="Surplus" stroke="#35D07F" fill="#35D07F" fillOpacity={0.35} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  )
}
