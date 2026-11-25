import { useState, useEffect } from 'react'
import { Settings, Save } from 'lucide-react'
import api from '../../services/api'
import { ApiResponse } from '../../types'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'

interface SettingItem {
  id: number
  key: string
  value: string
  category: string
}

export default function SocietySettingsPage() {
  const [settings, setSettings] = useState<SettingItem[]>([])
  const [newKey, setNewKey] = useState('')
  const [newValue, setNewValue] = useState('')
  const [newCategory, setNewCategory] = useState('FAIRSHARE')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  const fetchSettings = async () => {
    try {
      const res = await api.get<ApiResponse<SettingItem[]>>('/admin/settings')
      setSettings(res.data.data || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSettings()
  }, [])

  const updateSetting = async (key: string, value: string, category: string) => {
    await api.put('/admin/settings', { key, value, category })
    setMessage(`Updated '${key}'`)
    await fetchSettings()
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    await updateSetting(newKey, newValue, newCategory)
    setNewKey('')
    setNewValue('')
  }

  if (loading) return <LoadingSpinner text="Loading Society Settings..." />

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">Society Settings</h1>
        <p className="text-sm text-slate-500 mt-0.5">Configure FairShare AI weights, tariffs, and society policies</p>
      </div>

      {message && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-emerald-700 text-sm">
          {message}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-soft border border-slate-100 divide-y divide-slate-100">
        {settings.map((s) => (
          <div key={s.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-bold text-navy-900 text-sm flex items-center gap-2">
                <Settings className="w-3.5 h-3.5 text-brand-green" /> {s.key}
              </p>
              <span className="text-[11px] font-semibold uppercase text-slate-400">{s.category}</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                defaultValue={s.value}
                onBlur={(e) => {
                  if (e.target.value !== s.value) {
                    updateSetting(s.key, e.target.value, s.category)
                  }
                }}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-sm w-40"
              />
            </div>
          </div>
        ))}
        {settings.length === 0 && (
          <p className="p-8 text-center text-slate-400 text-sm">No custom settings configured yet</p>
        )}
      </div>

      <form onSubmit={handleAdd} className="bg-white rounded-2xl shadow-soft border border-slate-100 p-6">
        <h2 className="font-bold text-navy-900 mb-4">Add / Override Setting</h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Key</label>
            <input
              value={newKey}
              onChange={(e) => setNewKey(e.target.value)}
              placeholder="e.g. weight_urgency"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Value</label>
            <input
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
              placeholder="e.g. 0.35"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option value="FAIRSHARE">FAIRSHARE</option>
              <option value="CAPACITY">CAPACITY</option>
              <option value="TARIFF">TARIFF</option>
              <option value="GENERAL">GENERAL</option>
            </select>
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-navy-900 text-white text-sm font-semibold"
          >
            <Save className="w-4 h-4" /> Save
          </button>
        </div>
      </form>
    </div>
  )
}
