import { useState, useEffect } from 'react'
import { Car, Battery } from 'lucide-react'
import api from '../../services/api'
import { ApiResponse, EV } from '../../types'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'

export default function EVRegistrationsPage() {
  const [evs, setEvs] = useState<EV[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchEvs = async () => {
      try {
        const res = await api.get<ApiResponse<EV[]>>('/evs')
        setEvs(res.data.data || [])
      } finally {
        setLoading(false)
      }
    }
    fetchEvs()
  }, [])

  if (loading) return <LoadingSpinner text="Loading Registered EVs..." />

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">Society EV Registrations</h1>
        <p className="text-sm text-slate-500 mt-0.5">All 2-wheeler and 4-wheeler EVs registered in your society</p>
      </div>

      <div className="bg-white rounded-2xl shadow-soft border border-slate-100 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-xs uppercase text-slate-500">
              <th className="text-left px-5 py-3">Vehicle</th>
              <th className="text-left px-5 py-3">Resident / Flat</th>
              <th className="text-left px-5 py-3">Type</th>
              <th className="text-left px-5 py-3">Battery Capacity</th>
              <th className="text-left px-5 py-3">Current SoC</th>
              <th className="text-left px-5 py-3">Max Rate</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {evs.map((ev) => (
              <tr key={ev.id} className="hover:bg-slate-50/50">
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-navy-900 flex items-center gap-2">
                    <Car className="w-4 h-4 text-brand-green" /> {ev.vehicle_name}
                  </p>
                  <p className="text-xs text-slate-500">{ev.vehicle_model} {ev.registration_number ? `• ${ev.registration_number}` : ''}</p>
                </td>
                <td className="px-5 py-3.5 text-slate-700">
                  {ev.resident_name || `Resident #${ev.resident_id}`} {ev.flat_number ? `(${ev.flat_number})` : ''}
                </td>
                <td className="px-5 py-3.5">
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-navy-800 text-xs font-bold">
                    {ev.vehicle_type}
                  </span>
                </td>
                <td className="px-5 py-3.5">{ev.battery_capacity} kWh</td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <Battery className="w-4 h-4 text-brand-green" />
                    <span className="font-semibold">{ev.current_battery_percentage.toFixed(0)}%</span>
                  </div>
                </td>
                <td className="px-5 py-3.5">{ev.max_charging_rate} kW</td>
              </tr>
            ))}
            {evs.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center py-12 text-slate-400">No EVs registered yet</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
