import { useState, useEffect } from 'react'
import { History, Download, Eye, ChevronLeft, ChevronRight, Zap, IndianRupee } from 'lucide-react'
import api from '../../services/api'
import { ChargingSession } from '../../types'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { StatusBadge } from '../../components/common/StatusBadge'

export default function SessionHistoryPage() {
  const [sessions, setSessions] = useState<ChargingSession[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [selected, setSelected] = useState<ChargingSession | null>(null)
  const perPage = 10

  useEffect(() => {
    const fetch = async () => {
      setLoading(true)
      try {
        const res = await api.get(`/sessions?page=${page}&per_page=${perPage}`)
        setSessions(res.data.data || [])
        setTotal(res.data.total || (res.data.data || []).length)
      } catch {
        setError('Failed to load session history')
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [page])

  const totalPages = Math.ceil(total / perPage)

  const fmt = (dt: string) => new Date(dt).toLocaleString('en-IN', {
    dateStyle: 'medium', timeStyle: 'short'
  })

  if (loading) return <LoadingSpinner text="Loading session history..." />

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Charging History</h1>
          <p className="text-sm text-slate-500 mt-1">All past EV charging sessions</p>
        </div>
        <a
          href="/api/v1/analytics/export?type=sessions"
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm hover:bg-slate-50 transition-all shadow-sm"
        >
          <Download className="w-4 h-4" /> Export CSV
        </a>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-rose-700 text-sm">{error}</div>
      )}

      <div className="bg-white rounded-2xl shadow-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="text-left px-5 py-3 text-slate-500 font-medium">Session</th>
              <th className="text-left px-5 py-3 text-slate-500 font-medium">Start</th>
              <th className="text-left px-5 py-3 text-slate-500 font-medium">Duration</th>
              <th className="text-left px-5 py-3 text-slate-500 font-medium">Energy</th>
              <th className="text-left px-5 py-3 text-slate-500 font-medium">Cost</th>
              <th className="text-left px-5 py-3 text-slate-500 font-medium">Status</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {sessions.map(s => {
              const dur = s.duration_minutes ? `${Math.floor(s.duration_minutes / 60)}h ${s.duration_minutes % 60}m` : '—'
              return (
                <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-5 py-3.5 font-medium text-navy-900">#{s.id}</td>
                  <td className="px-5 py-3.5 text-slate-600">{fmt(s.start_time)}</td>
                  <td className="px-5 py-3.5 text-slate-600">{dur}</td>
                  <td className="px-5 py-3.5">
                    <span className="flex items-center gap-1 text-navy-900 font-medium">
                      <Zap className="w-3 h-3 text-brand-green" />
                      {(s.energy_delivered || 0).toFixed(2)} kWh
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="flex items-center gap-1 text-navy-900 font-medium">
                      <IndianRupee className="w-3 h-3" />
                      {(s.cost || 0).toFixed(2)}
                    </span>
                  </td>
                  <td className="px-5 py-3.5"><StatusBadge status={s.status} /></td>
                  <td className="px-5 py-3.5">
                    <button
                      onClick={() => setSelected(s)}
                      className="p-1.5 text-slate-400 hover:text-brand-green hover:bg-brand-mint/30 rounded-lg transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              )
            })}
            {sessions.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center py-16 text-slate-400">
                  <History className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  No sessions found
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-slate-100">
            <span className="text-sm text-slate-500">Page {page} of {totalPages}</span>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="p-2 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50 transition-all">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="p-2 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50 transition-all">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-2xl shadow-float max-w-md w-full p-6" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-navy-900 mb-4">Session #{selected.id} Receipt</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Start Time</span>
                <span className="font-medium">{fmt(selected.start_time)}</span>
              </div>
              {selected.end_time && (
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500">End Time</span>
                  <span className="font-medium">{fmt(selected.end_time)}</span>
                </div>
              )}
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Energy Delivered</span>
                <span className="font-medium">{(selected.energy_delivered || 0).toFixed(3)} kWh</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Energy Source</span>
                <span className="font-medium">{selected.energy_source || 'Grid'}</span>
              </div>
              <div className="flex justify-between py-2 text-brand-green font-bold">
                <span>Total Cost</span>
                <span>₹{(selected.cost || 0).toFixed(2)}</span>
              </div>
            </div>
            <button onClick={() => setSelected(null)}
              className="mt-5 w-full py-2.5 bg-navy-900 text-white rounded-xl text-sm font-semibold hover:bg-navy-800 transition-all">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
