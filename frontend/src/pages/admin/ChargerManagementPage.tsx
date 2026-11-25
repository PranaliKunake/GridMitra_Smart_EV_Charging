import { useState, useEffect } from 'react'
import { Plus, Trash2, Zap, Wrench, CheckCircle } from 'lucide-react'
import api from '../../services/api'
import { ApiResponse, Charger } from '../../types'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { StatusBadge } from '../../components/common/StatusBadge'
import { ParkingMap } from '../../components/common/ParkingMap'

export default function ChargerManagementPage() {
  const [chargers, setChargers] = useState<Charger[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({
    charger_name: '',
    location: 'Basement B1',
    charger_type: 'Type 2 AC',
    power_rating: '7.4',
  })

  const fetchChargers = async () => {
    try {
      const res = await api.get<ApiResponse<Charger[]>>('/chargers')
      setChargers(res.data.data || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchChargers()
  }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    await api.post('/chargers', {
      ...form,
      power_rating: parseFloat(form.power_rating),
    })
    setShowModal(false)
    setForm({ charger_name: '', location: 'Basement B1', charger_type: 'Type 2 AC', power_rating: '7.4' })
    await fetchChargers()
  }

  const toggleStatus = async (c: Charger, status: Charger['status']) => {
    await api.put(`/chargers/${c.id}`, { status })
    await fetchChargers()
  }

  const handleDelete = async (id: number) => {
    await api.delete(`/chargers/${id}`)
    await fetchChargers()
  }

  if (loading) return <LoadingSpinner text="Loading Chargers..." />

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Charger Management</h1>
          <p className="text-sm text-slate-500 mt-0.5">Configure bays, power ratings, and maintenance states</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-green text-white text-sm font-semibold hover:bg-emerald-500 transition-all"
        >
          <Plus className="w-4 h-4" /> Add Charger
        </button>
      </div>

      <ParkingMap chargers={chargers} />

      <div className="bg-white rounded-2xl shadow-soft border border-slate-100 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-xs uppercase text-slate-500">
              <th className="text-left px-5 py-3">Charger</th>
              <th className="text-left px-5 py-3">Location</th>
              <th className="text-left px-5 py-3">Type</th>
              <th className="text-left px-5 py-3">Rating</th>
              <th className="text-left px-5 py-3">Status</th>
              <th className="text-right px-5 py-3">Controls</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {chargers.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50/50">
                <td className="px-5 py-3.5 font-semibold text-navy-900 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-brand-green" /> {c.charger_name}
                </td>
                <td className="px-5 py-3.5 text-slate-600">{c.location}</td>
                <td className="px-5 py-3.5 text-slate-600">{c.charger_type}</td>
                <td className="px-5 py-3.5 font-medium">{c.power_rating} kW</td>
                <td className="px-5 py-3.5"><StatusBadge status={c.status} /></td>
                <td className="px-5 py-3.5 text-right space-x-2">
                  {c.status !== 'Available' && (
                    <button
                      onClick={() => toggleStatus(c, 'Available')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold hover:bg-emerald-100"
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> Set Available
                    </button>
                  )}
                  {c.status !== 'Maintenance' && (
                    <button
                      onClick={() => toggleStatus(c, 'Maintenance')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 text-xs font-semibold hover:bg-amber-100"
                    >
                      <Wrench className="w-3.5 h-3.5" /> Maintenance
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                    title="Delete Charger"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <form onSubmit={handleCreate} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-navy-900">Add New EV Charger</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Charger Name</label>
              <input
                value={form.charger_name}
                onChange={(e) => setForm({ ...form, charger_name: e.target.value })}
                placeholder="e.g. Bay C-04 (7.4 kW)"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Location</label>
              <input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Type</label>
                <select
                  value={form.charger_type}
                  onChange={(e) => setForm({ ...form, charger_type: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="Type 2 AC">Type 2 AC</option>
                  <option value="Bharat AC-001">Bharat AC-001</option>
                  <option value="CCS2 DC">CCS2 DC</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Power (kW)</label>
                <input
                  type="number"
                  step="0.1"
                  value={form.power_rating}
                  onChange={(e) => setForm({ ...form, power_rating: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  required
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-xl text-sm text-slate-600 hover:bg-slate-100">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-brand-green text-white text-sm font-semibold">
                Create Charger
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
