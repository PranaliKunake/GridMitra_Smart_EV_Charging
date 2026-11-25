import { useState, useEffect } from 'react'
import { ShieldAlert, Clock } from 'lucide-react'
import api from '../../services/api'
import { ApiResponse } from '../../types'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'

interface AuditLog {
  id: number
  action: string
  description: string
  timestamp: string
  user_id?: number
}

export default function ActivityLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await api.get<ApiResponse<AuditLog[]>>('/admin/activity-logs?limit=50')
        setLogs(res.data.data || [])
      } finally {
        setLoading(false)
      }
    }
    fetchLogs()
  }, [])

  if (loading) return <LoadingSpinner text="Loading Activity Audit Logs..." />

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">Activity & Audit Logs</h1>
        <p className="text-sm text-slate-500 mt-0.5">Immutable record of scheduling, capacity, and simulation events</p>
      </div>

      <div className="bg-white rounded-2xl shadow-soft border border-slate-100 divide-y divide-slate-100">
        {logs.map((log) => (
          <div key={log.id} className="p-4 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-navy-900/5 text-navy-800 flex items-center justify-center shrink-0 mt-0.5">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div>
                <span className="inline-block text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-navy-800 mb-1">
                  {log.action}
                </span>
                <p className="text-sm text-slate-700">{log.description}</p>
              </div>
            </div>
            <span className="text-xs text-slate-400 shrink-0 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {new Date(log.timestamp).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
            </span>
          </div>
        ))}
        {logs.length === 0 && (
          <p className="p-10 text-center text-slate-400 text-sm">No audit logs found</p>
        )}
      </div>
    </div>
  )
}
