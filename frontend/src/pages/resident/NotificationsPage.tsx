import { useState, useEffect } from 'react'
import { Bell, CheckCheck, Trash2, Info, AlertTriangle, Zap, Sun } from 'lucide-react'
import api from '../../services/api'
import { NotificationItem } from '../../types'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Info, Warning: AlertTriangle, Success: Zap, Solar: Sun
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchNotifications()
  }, [])

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications')
      setNotifications(res.data.data || [])
    } catch {
      setError('Failed to load notifications')
    } finally {
      setLoading(false)
    }
  }

  const markRead = async (id: number) => {
    try {
      await api.put(`/notifications/${id}/read`)
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n))
    } catch { /* ignore */ }
  }

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all')
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
    } catch { /* ignore */ }
  }

  const dismiss = async (id: number) => {
    try {
      await api.delete(`/notifications/${id}`)
      setNotifications(prev => prev.filter(n => n.id !== id))
    } catch { /* ignore */ }
  }

  const unreadCount = notifications.filter(n => !n.is_read).length

  if (loading) return <LoadingSpinner text="Loading notifications..." />

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Notifications</h1>
          <p className="text-sm text-slate-500 mt-1">
            {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="flex items-center gap-2 px-4 py-2 text-sm text-brand-green border border-brand-green/30 bg-brand-mint/20 rounded-xl hover:bg-brand-mint/40 transition-all font-medium"
          >
            <CheckCheck className="w-4 h-4" /> Mark all read
          </button>
        )}
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-rose-700 text-sm">{error}</div>
      )}

      <div className="space-y-3">
        {notifications.map(n => {
          const Icon = ICONS[n.category] || Info
          const isRead = n.is_read
          return (
            <div
              key={n.id}
              className={`bg-white rounded-xl shadow-sm border p-4 flex items-start gap-3 transition-all ${isRead ? 'border-slate-100 opacity-70' : 'border-brand-green/20 shadow-card'}`}
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${isRead ? 'bg-slate-100 text-slate-400' : 'bg-brand-mint text-brand-green'}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className={`text-sm font-medium ${isRead ? 'text-slate-600' : 'text-navy-900'}`}>{n.title}</p>
                  {!isRead && (
                    <div className="w-2 h-2 bg-brand-green rounded-full mt-1.5 shrink-0" />
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{n.message}</p>
                <p className="text-xs text-slate-400 mt-1.5">
                  {new Date(n.created_at).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
                </p>
              </div>
              <div className="flex gap-1">
                {!isRead && (
                  <button onClick={() => markRead(n.id)} className="p-1.5 text-slate-400 hover:text-brand-green hover:bg-brand-mint/30 rounded-lg transition-colors" title="Mark read">
                    <CheckCheck className="w-3.5 h-3.5" />
                  </button>
                )}
                <button onClick={() => dismiss(n.id)} className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors" title="Dismiss">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )
        })}
        {notifications.length === 0 && (
          <div className="bg-white rounded-2xl shadow-card p-16 text-center">
            <Bell className="w-12 h-12 mx-auto mb-4 text-slate-200" />
            <h3 className="font-semibold text-slate-700 mb-1">No Notifications</h3>
            <p className="text-sm text-slate-400">You're all caught up!</p>
          </div>
        )}
      </div>
    </div>
  )
}
