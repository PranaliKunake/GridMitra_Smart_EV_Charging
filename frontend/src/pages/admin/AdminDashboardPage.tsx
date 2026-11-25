import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Users, Car, Zap, Activity, Gauge, ListOrdered, ShieldAlert,
  ArrowRight, Clock, AlertCircle
} from 'lucide-react'
import api from '../../services/api'
import { ApiResponse, CapacityMetrics, Society } from '../../types'
import { MetricCard } from '../../components/common/MetricCard'
import { StatusBadge } from '../../components/common/StatusBadge'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { EnergyFlowVisual } from '../../components/common/EnergyFlowVisual'

interface AuditLogItem {
  id: number
  action: string
  description: string
  timestamp: string
  user_id?: number
}

interface AdminDashboardData {
  society: Society
  total_residents: number
  total_evs: number
  total_chargers: number
  available_chargers: number
  active_sessions: number
  waiting_requests: number
  capacity: CapacityMetrics
  recent_logs: AuditLogItem[]
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get<ApiResponse<AdminDashboardData>>('/admin/dashboard')
        setData(res.data.data)
      } catch {
        setError('Failed to load admin dashboard data')
      } finally {
        setLoading(false)
      }
    }
    fetchDashboard()
    const timer = setInterval(fetchDashboard, 20000)
    return () => clearInterval(timer)
  }, [])

  if (loading) return <LoadingSpinner text="Loading Society Admin Dashboard..." />

  if (error || !data) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-rose-700 flex items-center gap-3">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <span>{error || 'Unable to load dashboard'}</span>
      </div>
    )
  }

  const { society, capacity, recent_logs } = data

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">{society.society_name} — Admin Overview</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {society.city} • {society.number_of_flats} Flats • Grid-First EV Load Management
          </p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={capacity.status} size="md" />
          <Link
            to="/admin/capacity"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold hover:bg-navy-800 transition-all shadow-soft"
          >
            Capacity Guard <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Transformer Utilization"
          value={capacity.capacity_utilization_pct.toFixed(1)}
          unit="%"
          subtitle={`${capacity.current_total_load.toFixed(1)} / ${capacity.configured_capacity} kW`}
          icon={Gauge}
          variant={capacity.status_severity === 'danger' ? 'amber' : 'green'}
        />
        <MetricCard
          title="Remaining EV Headroom"
          value={capacity.remaining_ev_capacity.toFixed(1)}
          unit="kW"
          subtitle={`Safety Reserve: ${capacity.safety_reserve} kW`}
          icon={Zap}
          variant="blue"
        />
        <MetricCard
          title="Active Sessions / Bays"
          value={`${data.active_sessions} / ${data.total_chargers}`}
          subtitle={`${data.available_chargers} chargers available`}
          icon={Activity}
          variant="green"
        />
        <MetricCard
          title="FairShare Queue"
          value={data.waiting_requests}
          unit="waiting"
          subtitle={`${data.total_residents} residents • ${data.total_evs} EVs`}
          icon={ListOrdered}
          variant="default"
        />
      </div>

      {/* Live Energy Flow */}
      <EnergyFlowVisual capacity={capacity} />

      {/* Quick Actions & Recent Audit Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Links */}
        <div className="bg-white rounded-2xl shadow-soft border border-slate-100 p-6 space-y-3">
          <h2 className="font-bold text-navy-900 mb-3">Quick Management</h2>
          {[
            { to: '/admin/queue', label: 'Manage FairShare Queue', desc: `${data.waiting_requests} pending requests`, icon: ListOrdered },
            { to: '/admin/chargers', label: 'Charger Hardware Bays', desc: `${data.available_chargers}/${data.total_chargers} online & free`, icon: Zap },
            { to: '/admin/predict', label: 'ChargePredict 24h Forecast', desc: 'View evening peak window alerts', icon: Activity },
            { to: '/admin/residents', label: 'Residents & EV Directory', desc: `${data.total_residents} flats, ${data.total_evs} EVs`, icon: Users },
            { to: '/simulation', label: 'Open Simulation Center', desc: 'Test 7 grid & solar scenarios', icon: Car },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-brand-green/40 hover:bg-brand-mint/20 transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-navy-900/5 text-navy-800 flex items-center justify-center group-hover:bg-brand-green group-hover:text-white transition-colors">
                  <item.icon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-navy-900">{item.label}</p>
                  <p className="text-xs text-slate-500">{item.desc}</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-brand-green" />
            </Link>
          ))}
        </div>

        {/* Recent Activity Logs */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-soft border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-navy-900 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-brand-green" /> Recent System Activity
            </h2>
            <Link to="/admin/logs" className="text-xs font-semibold text-brand-green hover:underline">
              View All Logs
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recent_logs.length === 0 ? (
              <p className="text-sm text-slate-400 py-8 text-center">No recent audit events recorded.</p>
            ) : (
              recent_logs.map((log) => (
                <div key={log.id} className="py-3 flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-navy-800 mb-1">
                      {log.action}
                    </span>
                    <p className="text-sm text-slate-700">{log.description}</p>
                  </div>
                  <span className="text-xs text-slate-400 shrink-0 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(log.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
