import { useState, useEffect } from 'react'
import { BarChart3, Download, Zap, Leaf, IndianRupee, Activity } from 'lucide-react'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip
} from 'recharts'
import api from '../../services/api'
import { ApiResponse } from '../../types'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { MetricCard } from '../../components/common/MetricCard'

interface AnalyticsOverview {
  total_chargers: number
  available_chargers: number
  active_sessions: number
  waiting_requests: number
  monthly_energy_delivered_kwh: number
  monthly_charging_cost_inr: number
  monthly_solar_kwh: number
  solar_percentage: number
  co2_avoided_kg: number
}

interface ChargerUtil {
  charger_id: number
  charger_name: string
  power_rating: number
  total_sessions: number
  total_kwh_delivered: number
  utilization_rate_pct: number
}

export default function AnalyticsPage() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null)
  const [chargers, setChargers] = useState<ChargerUtil[]>([])
  const [days, setDays] = useState(7)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true)
      try {
        const [ovRes, chRes] = await Promise.all([
          api.get<ApiResponse<AnalyticsOverview>>('/analytics/overview'),
          api.get<ApiResponse<ChargerUtil[]>>('/analytics/chargers'),
        ])
        setOverview(ovRes.data.data)
        setChargers(chRes.data.data || [])
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [days])

  const handleDownloadCsv = async () => {
    const res = await api.get('/analytics/export', { responseType: 'blob' })
    const url = window.URL.createObjectURL(new Blob([res.data]))
    const a = document.createElement('a')
    a.href = url
    a.download = 'gridmitra-sessions-report.csv'
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.URL.revokeObjectURL(url)
  }

  if (loading) return <LoadingSpinner text="Compiling Society Analytics..." />

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Analytics & Reports</h1>
          <p className="text-sm text-slate-500 mt-0.5">Energy delivery, charger utilization, and CSV billing exports</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium"
          >
            <option value={7}>Last 7 Days</option>
            <option value={30}>Last 30 Days</option>
          </select>
          <button
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800 transition-all"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      {overview && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="30-Day Energy Delivered"
            value={overview.monthly_energy_delivered_kwh}
            unit="kWh"
            subtitle={`${overview.active_sessions} active sessions`}
            icon={Zap}
            variant="green"
          />
          <MetricCard
            title="30-Day Charging Revenue"
            value={`₹${overview.monthly_charging_cost_inr.toFixed(0)}`}
            subtitle="Society EV billing total"
            icon={IndianRupee}
            variant="blue"
          />
          <MetricCard
            title="Solar Share"
            value={overview.solar_percentage}
            unit="%"
            subtitle={`${overview.monthly_solar_kwh} kWh solar`}
            icon={Activity}
            variant="amber"
          />
          <MetricCard
            title="CO₂ Avoided"
            value={overview.co2_avoided_kg}
            unit="kg"
            subtitle="Clean mobility impact"
            icon={Leaf}
            variant="green"
          />
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-soft border border-slate-100 p-6">
        <h2 className="font-bold text-navy-900 mb-4 flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-brand-green" /> Charger Utilization & Energy Delivered
        </h2>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chargers}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="charger_name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="total_kwh_delivered" name="Energy (kWh)" fill="#35D07F" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
