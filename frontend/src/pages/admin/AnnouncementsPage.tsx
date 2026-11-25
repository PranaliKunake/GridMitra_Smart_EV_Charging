import { useState, useEffect } from 'react'
import { Megaphone, Send } from 'lucide-react'
import api from '../../services/api'
import { ApiResponse, NotificationItem } from '../../types'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<NotificationItem[]>([])
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [feedback, setFeedback] = useState('')

  const fetchAnnouncements = async () => {
    try {
      const res = await api.get<ApiResponse<NotificationItem[]>>('/admin/announcements')
      setAnnouncements(res.data.data || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAnnouncements()
  }, [])

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)
    setFeedback('')
    try {
      const res = await api.post<ApiResponse<{ broadcast_count: number }>>('/admin/announcements', {
        title,
        message,
      })
      setFeedback(`Broadcast sent to ${res.data.data.broadcast_count} residents.`)
      setTitle('')
      setMessage('')
      await fetchAnnouncements()
    } finally {
      setSending(false)
    }
  }

  if (loading) return <LoadingSpinner text="Loading Society Announcements..." />

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">Society Announcements</h1>
        <p className="text-sm text-slate-500 mt-0.5">Broadcast transformer maintenance, tariff, or EV bay notices</p>
      </div>

      {feedback && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-emerald-700 text-sm">
          {feedback}
        </div>
      )}

      <form onSubmit={handlePublish} className="bg-white rounded-2xl shadow-soft border border-slate-100 p-6 space-y-4">
        <h2 className="font-bold text-navy-900 flex items-center gap-2">
          <Megaphone className="w-4 h-4 text-brand-green" /> Publish New Notice
        </h2>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Scheduled BESCOM Maintenance Window"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Message</label>
          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write the message for all society residents..."
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            required
          />
        </div>
        <button
          type="submit"
          disabled={sending}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-green text-white text-sm font-semibold hover:bg-emerald-500 transition-all"
        >
          <Send className="w-4 h-4" /> {sending ? 'Broadcasting...' : 'Broadcast to Residents'}
        </button>
      </form>

      <div className="bg-white rounded-2xl shadow-soft border border-slate-100 divide-y divide-slate-100">
        {announcements.length === 0 ? (
          <p className="p-8 text-center text-slate-400 text-sm">No announcements published yet</p>
        ) : (
          announcements.map((a) => (
            <div key={a.id} className="p-5">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-bold text-navy-900 text-sm">{a.title}</h3>
                <span className="text-xs text-slate-400">
                  {new Date(a.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                </span>
              </div>
              <p className="text-sm text-slate-600">{a.message}</p>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
