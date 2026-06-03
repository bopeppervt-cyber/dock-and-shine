import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { useCalendar } from '../context/CalendarContext'
import PageHeader from '../components/PageHeader'

const EMPTY = {
  customerName: '',
  boatName: '',
  date: '',
  time: '09:00',
  location: '',
  price: '',
  notes: '',
  addToCalendar: true,
}

export default function BookJob() {
  const navigate = useNavigate()
  const { addJob, upsertCustomer } = useApp()
  const { isAuthenticated, createEvent } = useCalendar()

  const [form,       setForm]       = useState(EMPTY)
  const [submitting, setSubmitting] = useState(false)
  const [success,    setSuccess]    = useState(false)
  const [error,      setError]      = useState('')

  function set(e) {
    const { name, value, type, checked } = e.target
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const required = ['customerName', 'boatName', 'date', 'time', 'location']
    if (required.some(k => !form[k])) {
      setError('Please fill in all required fields.')
      return
    }

    setSubmitting(true)
    setError('')

    try {
      upsertCustomer(form.customerName)
      addJob({
        customerName: form.customerName,
        boatName:     form.boatName,
        date:         form.date,
        time:         form.time,
        location:     form.location,
        price:        form.price,
        notes:        form.notes,
      })

      if (form.addToCalendar && isAuthenticated) {
        const lines = [
          `Customer: ${form.customerName}`,
          `Boat: ${form.boatName}`,
          form.price ? `Price: $${form.price}` : '',
          form.notes ? `Notes: ${form.notes}` : '',
        ].filter(Boolean)

        const result = await createEvent({
          title:       `Dock & Shine — ${form.customerName}'s ${form.boatName}`,
          date:        form.date,
          time:        form.time,
          location:    form.location,
          description: lines.join('\n'),
          duration:    120,
        })

        if (!result.success) {
          setError(`Job saved! But calendar failed: ${result.error || 'unknown error'}`)
          setSubmitting(false)
          setSuccess(true)
          setTimeout(() => navigate('/jobs'), 2500)
          return
        }
      }

      setSuccess(true)
      setTimeout(() => navigate('/jobs'), 1200)
    } catch {
      setError('Something went wrong. Please try again.')
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center flex-col gap-3 px-6 text-center">
        <div className="text-6xl">✅</div>
        <h2 className="text-xl font-bold text-slate-700">Job Booked!</h2>
        {error && <p className="text-sm text-amber-600">{error}</p>}
        <p className="text-sm text-slate-400">Taking you to the job list…</p>
      </div>
    )
  }

  return (
    <div>
      <PageHeader title="Book a Job" subtitle="Schedule a new cleaning" />

      <form onSubmit={handleSubmit} className="px-4 py-4 space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl p-3">{error}</div>
        )}

        <Card title="Job Details">
          <Field label="Customer Name *">
            <Input name="customerName" value={form.customerName} onChange={set} placeholder="John Smith" />
          </Field>
          <Field label="Boat Name *">
            <Input name="boatName" value={form.boatName} onChange={set} placeholder="Sea Breeze" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Date *">
              <Input type="date" name="date" value={form.date} onChange={set} />
            </Field>
            <Field label="Time *">
              <Input type="time" name="time" value={form.time} onChange={set} />
            </Field>
          </div>
          <Field label="Location / Dock *">
            <Input name="location" value={form.location} onChange={set} placeholder="Marina Bay Dock 12" />
          </Field>
          <Field label="Price ($)">
            <Input type="number" name="price" value={form.price} onChange={set} placeholder="150" />
          </Field>
          <Field label="Notes">
            <textarea
              name="notes" value={form.notes} onChange={set}
              placeholder="Special instructions…"
              rows={3}
              className="w-full border border-slate-200 rounded-lg px-3 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-ocean-400 text-base resize-none"
            />
          </Field>
        </Card>

        <div className="bg-white rounded-xl shadow-sm p-4">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox" name="addToCalendar" checked={form.addToCalendar} onChange={set}
              className="w-5 h-5 rounded accent-ocean-600"
            />
            <div>
              <p className="font-semibold text-slate-700">Add to Google Calendar</p>
              {!isAuthenticated && (
                <p className="text-xs text-amber-500 mt-0.5">
                  Not connected —{' '}
                  <a href="/api/auth/google" className="underline">connect first</a>
                </p>
              )}
            </div>
          </label>
        </div>

        <button
          type="submit" disabled={submitting}
          className="w-full bg-ocean-600 text-white py-4 rounded-2xl font-bold text-lg shadow active:bg-ocean-700 disabled:opacity-50 transition-colors"
        >
          {submitting ? 'Booking…' : 'Book Job'}
        </button>
        <div className="h-2" />
      </form>
    </div>
  )
}

function Card({ title, children }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-4 space-y-4">
      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">{title}</h3>
      {children}
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-600 mb-1">{label}</label>
      {children}
    </div>
  )
}

function Input({ className = '', ...props }) {
  return (
    <input
      {...props}
      className={`w-full border border-slate-200 rounded-lg px-3 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-ocean-400 text-base ${className}`}
    />
  )
}
