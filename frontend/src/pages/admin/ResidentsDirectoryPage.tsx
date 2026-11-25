import { useState, useEffect } from 'react'
import { Users, Search } from 'lucide-react'
import api from '../../services/api'
import { ApiResponse, ResidentProfile } from '../../types'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'

interface ResidentDirectoryItem extends ResidentProfile {
  name?: string
  email?: string
  phone_number?: string
}

export default function ResidentsDirectoryPage() {
  const [residents, setResidents] = useState<ResidentDirectoryItem[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchResidents = async () => {
      try {
        const res = await api.get<ApiResponse<ResidentDirectoryItem[]>>('/admin/residents')
        setResidents(res.data.data || [])
      } finally {
        setLoading(false)
      }
    }
    fetchResidents()
  }, [])

  if (loading) return <LoadingSpinner text="Loading Residents Directory..." />

  const filtered = residents.filter((r) => {
    const q = search.toLowerCase()
    return (
      (r.name || '').toLowerCase().includes(q) ||
      (r.flat_number || '').toLowerCase().includes(q) ||
      (r.email || '').toLowerCase().includes(q)
    )
  })

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Residents Directory</h1>
          <p className="text-sm text-slate-500 mt-0.5">{residents.length} registered society members</p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search flat or name..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-brand-green"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-soft border border-slate-100 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-xs uppercase text-slate-500">
              <th className="text-left px-5 py-3">Resident</th>
              <th className="text-left px-5 py-3">Flat / Parking</th>
              <th className="text-left px-5 py-3">EVs</th>
              <th className="text-left px-5 py-3">SolarCredit Balance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50/50">
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-navy-900 flex items-center gap-2">
                    <Users className="w-4 h-4 text-brand-green" /> {r.name || `Resident #${r.id}`}
                  </p>
                  <p className="text-xs text-slate-500">{r.email || ''}</p>
                </td>
                <td className="px-5 py-3.5 font-medium text-navy-900">
                  {r.flat_number} {r.parking_slot ? `• Slot ${r.parking_slot}` : ''}
                </td>
                <td className="px-5 py-3.5">{r.ev_count ?? 0} EV(s)</td>
                <td className="px-5 py-3.5 font-semibold text-brand-green">
                  {(r.solar_credit_balance ?? 0).toFixed(2)} kWh
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={4} className="text-center py-12 text-slate-400">No residents match your search</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
