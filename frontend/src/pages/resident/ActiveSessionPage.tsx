import { useState, useEffect, useCallback } from 'react'
import { Zap, Square, AlertCircle, Clock, Battery } from 'lucide-react'
import api from '../../services/api'
import { ChargingSession } from '../../types'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { StatusBadge } from '../../components/common/StatusBadge'

export default function ActiveSessionPage() {
  const [sessions, setSessions] = useState<ChargingSession[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionLoading, setActionLoading] = useState<number | null>(null)

  const fetchSessions = useCallback(async () => {
    try {
      const res = await api.get('/sessions')
      const all: ChargingSession[] = res.data.data || []
      setSessions(all.filter(s => s.status === 'Charging' || s.status === 'Paused'))
    } catch {
      setError('Failed to load active sessions')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSessions()
    const interval = setInterval(fetchSessions, 15000)
    return () => clearInterval(interval)
  }, [fetchSessions])

  const stopSession = async (id: number) => {
    setActionLoading(id)
    try {
      await api.post(`/sessions/${id}/stop`)
      await fetchSessions()
    } catch {
      setError('Failed to stop session')
    } finally {
      setActionLoading(null)
    }
  }

  const getDuration = (startTime: string) => {
    const start = new Date(startTime)
    const now = new Date()
    const mins = Math.max(0, Math.floor((now.getTime() - start.getTime()) / 60000))
    const h = Math.floor(mins / 60)
    const m = mins % 60
    return h > 0 ? `${h}h ${m}m` : `${m}m`
  }

  if (loading) return <LoadingSpinner text="Loading active sessions..." />

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Active Sessions</h1>
        <p className="text-sm text-slate-500 mt-1">Your currently running EV charging sessions</p>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-rose-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {sessions.length === 0 && !loading && (
        <div className="bg-white rounded-2xl shadow-card p-16 text-center">
          <Zap className="w-12 h-12 mx-auto mb-4 text-slate-200" />
          <h3 className="font-semibold text-slate-700 mb-1">No Active Sessions</h3>
          <p className="text-sm text-slate-400">You have no charging sessions currently running.</p>
        </div>
      )}

      <div className="space-y-4">
        {sessions.map(session => (
          <div key={session.id} className="bg-white rounded-2xl shadow-card p-6 border border-slate-100">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="font-bold text-navy-900 text-lg">Session #{session.id}</h2>
                <p className="text-sm text-slate-500">{session.charger_name || `Bay ${session.charger_id}`}</p>
              </div>
              <StatusBadge status={session.status} />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
              <div className="bg-brand-mint/40 rounded-xl p-3">
                <div className="text-xs text-slate-500 mb-1 flex items-center gap-1"><Clock className="w-3 h-3" /> Duration</div>
                <div className="font-bold text-navy-900">{getDuration(session.start_time)}</div>
              </div>
              <div className="bg-blue-50 rounded-xl p-3">
                <div className="text-xs text-slate-500 mb-1 flex items-center gap-1"><Zap className="w-3 h-3" /> Energy</div>
                <div className="font-bold text-navy-900">{(session.energy_delivered || 0).toFixed(2)} kWh</div>
              </div>
              <div className="bg-amber-50 rounded-xl p-3">
                <div className="text-xs text-slate-500 mb-1 flex items-center gap-1"><Battery className="w-3 h-3" /> Est. Cost</div>
                <div className="font-bold text-navy-900">₹{(session.cost || 0).toFixed(2)}</div>
              </div>
              <div className="bg-slate-50 rounded-xl p-3">
                <div className="text-xs text-slate-500 mb-1">Power Draw</div>
                <div className="font-bold text-navy-900">{(session.current_power || 0).toFixed(1)} kW</div>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
              <button
                onClick={() => stopSession(session.id)}
                disabled={actionLoading === session.id}
                className="flex items-center gap-2 px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-sm font-semibold transition-all disabled:opacity-50"
              >
                {actionLoading === session.id ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Square className="w-4 h-4" />
                )}
                Stop Session
              </button>
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <div className="w-2 h-2 bg-brand-green rounded-full animate-pulse" />
                Live — refreshes every 15s
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
