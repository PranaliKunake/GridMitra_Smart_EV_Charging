import { useState, useEffect } from 'react'
import { User, Phone, MapPin, Building, Save, AlertCircle } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import api from '../../services/api'
import { useAuthStore } from '../../store/useAuthStore'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'

const schema = z.object({
  flat_number: z.string().min(1, 'Required'),
  phone: z.string().min(10, 'Enter valid phone'),
  parking_slot: z.string().optional(),
  vehicle_type_preference: z.string().optional(),
})

type FormData = z.infer<typeof schema>

export default function ResidentProfilePage() {
  const { user, fetchMe } = useAuthStore()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get('/residents/profile')
        reset({
          flat_number: res.data.data?.flat_number || '',
          phone: res.data.data?.phone || '',
          parking_slot: res.data.data?.parking_slot || '',
          vehicle_type_preference: res.data.data?.vehicle_type_preference || '',
        })
      } catch {
        setError('Failed to load profile')
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [reset])

  const onSubmit = async (data: FormData) => {
    setSaving(true)
    setError('')
    setSuccess(false)
    try {
      await api.put('/residents/profile', data)
      await fetchMe()
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch {
      setError('Failed to save profile')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingSpinner text="Loading profile..." />

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Resident Profile</h1>
        <p className="text-sm text-slate-500 mt-1">Manage your apartment and vehicle preferences</p>
      </div>

      {/* Account Info */}
      <div className="bg-white rounded-2xl shadow-card p-6">
        <h2 className="font-semibold text-navy-900 mb-4 flex items-center gap-2">
          <User className="w-4 h-4 text-brand-green" /> Account Information
        </h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-slate-500 mb-1">Full Name</p>
            <p className="font-medium text-navy-900">{user?.name || '—'}</p>
          </div>
          <div>
            <p className="text-slate-500 mb-1">Email</p>
            <p className="font-medium text-navy-900">{user?.email || '—'}</p>
          </div>
          <div>
            <p className="text-slate-500 mb-1">Role</p>
            <p className="font-medium text-navy-900">{user?.role || '—'}</p>
          </div>
          <div>
            <p className="text-slate-500 mb-1">Member Since</p>
            <p className="font-medium text-navy-900">{user?.created_at ? new Date(user.created_at).toLocaleDateString('en-IN') : '—'}</p>
          </div>
        </div>
        <p className="text-xs text-slate-400 mt-4">Email and role changes require admin approval.</p>
      </div>

      {/* Editable Profile */}
      <div className="bg-white rounded-2xl shadow-card p-6">
        <h2 className="font-semibold text-navy-900 mb-5 flex items-center gap-2">
          <Building className="w-4 h-4 text-brand-green" /> Apartment Details
        </h2>

        {error && (
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-rose-700 text-sm flex items-center gap-2 mb-4">
            <AlertCircle className="w-4 h-4 shrink-0" /> {error}
          </div>
        )}
        {success && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-green-700 text-sm mb-4">
            Profile updated successfully!
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                <span className="flex items-center gap-1.5"><Building className="w-3.5 h-3.5" /> Flat Number *</span>
              </label>
              <input
                {...register('flat_number')}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green outline-none text-sm"
                placeholder="e.g. A-304"
              />
              {errors.flat_number && <p className="text-rose-500 text-xs mt-1">{errors.flat_number.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> Phone *</span>
              </label>
              <input
                {...register('phone')}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green outline-none text-sm"
                placeholder="+91 98765 43210"
              />
              {errors.phone && <p className="text-rose-500 text-xs mt-1">{errors.phone.message}</p>}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> Parking Slot</span>
            </label>
            <input
              {...register('parking_slot')}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green outline-none text-sm"
              placeholder="e.g. B-12"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Vehicle Type Preference</label>
            <select
              {...register('vehicle_type_preference')}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green outline-none text-sm bg-white"
            >
              <option value="">No preference</option>
              <option value="2W">2-Wheeler (2W)</option>
              <option value="4W">4-Wheeler (4W)</option>
            </select>
          </div>
          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-6 py-2.5 bg-brand-green hover:bg-emerald-500 text-white rounded-xl font-semibold text-sm transition-all disabled:opacity-50"
            >
              {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
              Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
