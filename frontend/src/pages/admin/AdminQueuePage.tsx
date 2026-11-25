import { useState, useEffect } from 'react'
import { ListOrdered, RefreshCw, Info, XCircle } from 'lucide-react'
import api from '../../services/api'
import { ApiResponse, ChargingRequest } from '../../types'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { StatusBadge } from '../../components/common/StatusBadge'

export default function AdminQueuePage() {
  const [queue, setQueue] = useState<ChargingRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [recalculating, setRecalculating] = useState(false)
  const [explanation, setExplanation] = useState<any | null>(null)

  const fetchQueue = async () => {
    try {
      const res = await api.get<ApiResponse<ChargingRequest[]>>('/fairshare/queue')
      setQueue(res.data.data || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchQueue()
  }, [])

  const handleRecalculate = async () => {
    setRecalculating(true)
    try {
      await api.post('/fairshare/recalculate')
      await fetchQueue()
    } finally {
      setRecalculating(false)
    }
  }

  const handleCancel = async (id: number) => {
    await api.post(`/charging/requests/${id}/cancel`)
    await fetchQueue()
  }

  const viewExplanation = async (id: number) => {
    const res = await api.get<ApiResponse>(`/fairshare/explanation/${id}`)
    setExplanation(res.data.data)
  }

  if (loading) return <LoadingSpinner text="Loading Society FairShare Queue..." />

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Admin FairShare Queue</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Live deterministic priority ranking across all society charging requests
          </p>
        </div>
        <button
          onClick={handleRecalculate}
          disabled={recalculating}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 text-white text-xs font-bold hover:bg-navy-800 transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${recalculating ? 'animate-spin' : ''}`} />
          {recalculating ? 'Recalculating...' : 'Recalculate FairShare'}
        </button>
      </div>

      {queue.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <ListOrdered className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="font-semibold text-navy-900">No active requests in queue</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-soft border border-slate-100 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-xs uppercase">
                <th className="text-left px-5 py-3">Rank</th>
                <th className="text-left px-5 py-3">Resident / Flat</th>
                <th className="text-left px-5 py-3">Vehicle</th>
                <th className="text-left px-5 py-3">Energy</th>
                <th className="text-left px-5 py-3">Urgency</th>
                <th className="text-left px-5 py-3">Priority Score</th>
                <th className="text-left px-5 py-3">Status</th>
                <th className="text-right px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {queue.map((req, idx) => (
                <tr key={req.id} className="hover:bg-slate-50/50">
                  <td className="px-5 py-3.5 font-bold text-navy-900">#{req.queue_position || idx + 1}</td>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-navy-900">{req.resident_name || `Resident #${req.resident_id}`}</p>
                    <p className="text-xs text-slate-500">{req.flat_number || '—'}</p>
                  </td>
                  <td className="px-5 py-3.5 text-slate-700">{req.vehicle_name || `EV #${req.ev_id}`}</td>
                  <td className="px-5 py-3.5 font-medium">{req.requested_energy.toFixed(1)} kWh</td>
                  <td className="px-5 py-3.5"><StatusBadge status={req.urgency} /></td>
                  <td className="px-5 py-3.5 font-bold text-brand-green">{req.priority_score.toFixed(1)}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={req.status} /></td>
                  <td className="px-5 py-3.5 text-right space-x-2">
                    <button
                      onClick={() => viewExplanation(req.id)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-navy-900 hover:bg-slate-100"
                      title="View FairShare Breakdown"
                    >
                      <Info className="w-4 h-4" />
                    </button>
                    {['Submitted', 'Waiting', 'Scheduled'].includes(req.status) && (
                      <button
                        onClick={() => handleCancel(req.id)}
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                        title="Cancel Request"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {explanation && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setExplanation(null)}>
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-float" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-navy-900 mb-2">FairShare Score Breakdown</h3>
            <p className="text-sm text-slate-600 mb-4">{explanation.allocation_reason || explanation.reason}</p>
            <pre className="bg-slate-50 p-3 rounded-xl text-xs overflow-auto max-h-60 text-slate-700">
              {JSON.stringify(explanation, null, 2)}
            </pre>
            <button
              onClick={() => setExplanation(null)}
              className="mt-4 w-full py-2.5 bg-navy-900 text-white rounded-xl text-sm font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
