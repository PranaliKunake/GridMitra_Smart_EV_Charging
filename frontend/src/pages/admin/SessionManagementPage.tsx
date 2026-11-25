import { useState, useEffect } from 'react'
import { Activity, Pause, Play, Square } from 'lucide-react'
import api from '../../services/api'
import { ApiResponse, ChargingSession } from '../../types'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { StatusBadge } from '../../components/common/StatusBadge'

export default function SessionManagementPage() {
  const [sessions, setSessions] = useState<ChargingSession[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all')

  const fetchSessions = async () => {
    try {
      const res = await api.get<ApiResponse<ChargingSession[]>>('/sessions')
      setSessions(res.data.data || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSessions()
  }, [])

  const controlSession = async (id: number, action: 'pause' | 'resume' | 'stop') => {
    await api.post(`/sessions/${id}/${action}`)
    await fetchSessions()
  }

  if (loading) return <LoadingSpinner text="Loading Society Charging Sessions..." />

  const filtered = sessions.filter((s) => {
    if (filter === 'active') return s.status === 'Charging' || s.status === 'Paused'
    if (filter === 'completed') return s.status === 'Completed' || s.status === 'Stopped'
    return true
  })

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Session Management</h1>
          <p className="text-sm text-slate-500 mt-0.5">Monitor and control all active and historical EV sessions</p>
        </div>
        <div className="flex gap-2">
          {(['all', 'active', 'completed'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-xs font-bold capitalize ${
                filter === f ? 'bg-navy-900 text-white' : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-soft border border-slate-100 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-xs uppercase text-slate-500">
              <th className="text-left px-5 py-3">Session</th>
              <th className="text-left px-5 py-3">Resident / Vehicle</th>
              <th className="text-left px-5 py-3">Charger</th>
              <th className="text-left px-5 py-3">Energy</th>
              <th className="text-left px-5 py-3">Cost</th>
              <th className="text-left px-5 py-3">Status</th>
              <th className="text-right px-5 py-3">Controls</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50/50">
                <td className="px-5 py-3.5 font-bold text-navy-900">#{s.id}</td>
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-navy-900">{s.resident_name || `Resident #${s.resident_id}`}</p>
                  <p className="text-xs text-slate-500">{s.vehicle_name || `EV #${s.ev_id}`} • {s.flat_number || ''}</p>
                </td>
                <td className="px-5 py-3.5 text-slate-700">{s.charger_name || `Bay #${s.charger_id}`}</td>
                <td className="px-5 py-3.5 font-medium">{s.energy_delivered.toFixed(2)} kWh</td>
                <td className="px-5 py-3.5 font-medium">₹{s.cost.toFixed(2)}</td>
                <td className="px-5 py-3.5"><StatusBadge status={s.status} /></td>
                <td className="px-5 py-3.5 text-right space-x-1.5">
                  {s.status === 'Charging' && (
                    <button
                      onClick={() => controlSession(s.id, 'pause')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 text-xs font-semibold"
                    >
                      <Pause className="w-3.5 h-3.5" /> Pause
                    </button>
                  )}
                  {s.status === 'Paused' && (
                    <button
                      onClick={() => controlSession(s.id, 'resume')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold"
                    >
                      <Play className="w-3.5 h-3.5" /> Resume
                    </button>
                  )}
                  {(s.status === 'Charging' || s.status === 'Paused') && (
                    <button
                      onClick={() => controlSession(s.id, 'stop')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold"
                    >
                      <Square className="w-3.5 h-3.5" /> Stop
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center py-12 text-slate-400">
                  <Activity className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  No sessions match this filter
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
