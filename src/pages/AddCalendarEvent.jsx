import { useState } from 'react'
import { useCalendar } from '../context/CalendarContext'
import PageHeader from '../components/PageHeader'

const TODAY    = new Date().toISOString().split('T')[0]
const NOW_TIME = new Date().toTimeString().slice(0, 5)

const DURATIONS = [
  { value: '60',  label: '1 hour'     },
  { value: '90',  label: '1.5 hours'  },
  { value: '120', label: '2 hours'    },
  { value: '180', label: '3 hours'    },
  { value: '240', label: '4 hours'    },
]

export default function AddCalendarEvent() {
  const { isAuthenticated, isLoading, createEvent } = useCalendar()

  const [form,       setForm]       = useState({ title: '', date: TODAY, time: NOW_TIME, duration: '120', notes: '' })
  const [submitting, setSubmitting] = useState(false)
  const [result,     setResult]     = useState(null)

  function set(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.title) return
    setSubmitting(true)
    setResult(null)
    const res = await createEvent({
      title:       form.title,
      date:        form.date,
      time:        form.time,
      duration:    parseInt(form.duration),
      description: form.notes,
    })
    setResult(res)
    setSubmitting(false)
    if (res.success) setForm(f => ({ ...f, title: '', notes: '' }))
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-400">Loading…</div>
    )
  }

  return (
    <div>
      <PageHeader title="Add to Calendar" subtitle="Create a Google Calendar event" />

      <div className="px-4 pt-5 space-y-4">
        {/* Auth banner */}
        {!isAuthenticated ? (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center">
            <p className="text-4xl mb-2">📅</p>
            <p className="font-bold text-amber-800 text-lg">Connect Google Calendar</p>
            <p className="text-sm text-amber-600 mt-1 mb-5">
              Sign in once — then add events with one tap.
            </p>
            <a
              href="/api/auth/google"
              className="inline-block bg-ocean-600 text-white px-8 py-3.5 rounded-xl font-bold text-base shadow active:bg-ocean-700"
            >
              Connect with Google
            </a>
          </div>
        ) : (
          <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3 flex items-center gap-2">
            <span>✅</span>
            <p className="text-sm font-semibold text-green-700">Connected to Google Calendar</p>
          </div>
        )}

        {/* Result feedback */}
        {result?.success && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
            <p className="font-bold text-green-700">✅ Event added!</p>
            {result.eventLink && (
              <a href={result.eventLink} target="_blank" rel="noreferrer"
                className="text-sm text-green-600 underline mt-1 block">
                View in Google Calendar →
              </a>
            )}
          </div>
        )}
        {result && !result.success && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <p className="text-red-600 text-sm font-medium">Error: {result.error}</p>
            {result.needsAuth && (
              <a href="/api/auth/google" className="text-sm text-red-500 underline mt-1 block">
                Re-connect Google Calendar →
              </a>
            )}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-white rounded-2xl shadow-sm p-4 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-600 mb-1">Event Title *</label>
              <input
                name="title" value={form.title} onChange={set}
                placeholder="e.g. Dock &amp; Shine — John's Sunseeker"
                required
                className="w-full border border-slate-200 rounded-xl px-3 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-ocean-400 text-base"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-1">Date *</label>
                <input
                  type="date" name="date" value={form.date} onChange={set} required
                  className="w-full border border-slate-200 rounded-xl px-3 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-ocean-400 text-base"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-1">Time *</label>
                <input
                  type="time" name="time" value={form.time} onChange={set} required
                  className="w-full border border-slate-200 rounded-xl px-3 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-ocean-400 text-base"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-600 mb-1">Duration</label>
              <select
                name="duration" value={form.duration} onChange={set}
                className="w-full border border-slate-200 rounded-xl px-3 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-ocean-400 text-base bg-white"
              >
                {DURATIONS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-600 mb-1">Notes</label>
              <textarea
                name="notes" value={form.notes} onChange={set}
                placeholder="Any details…"
                rows={3}
                className="w-full border border-slate-200 rounded-xl px-3 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-ocean-400 text-base resize-none"
              />
            </div>
          </div>

          {/* THE big button */}
          <button
            type="submit"
            disabled={submitting || !isAuthenticated}
            className="w-full bg-ocean-600 text-white py-5 rounded-2xl font-extrabold text-xl shadow-lg active:bg-ocean-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? 'Adding…' : '📅 Add to My Calendar'}
          </button>

          {!isAuthenticated && (
            <p className="text-center text-sm text-slate-400">Connect Google Calendar above to enable</p>
          )}
        </form>
        <div className="h-4" />
      </div>
    </div>
  )
}
