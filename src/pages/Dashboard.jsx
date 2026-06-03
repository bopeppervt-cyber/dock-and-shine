import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { useCalendar } from '../context/CalendarContext'

function fmtShort(iso) {
  const [y, m, d] = iso.split('-')
  return new Date(+y, +m - 1, +d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function isToday(iso) {
  return iso === new Date().toISOString().split('T')[0]
}

export default function Dashboard() {
  const { jobs, getEarnings } = useApp()
  const { isAuthenticated, isLoading } = useCalendar()

  const upcoming = jobs
    .filter(j => j.status === 'upcoming')
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))

  const todayCount = upcoming.filter(j => isToday(j.date)).length
  const earnings   = getEarnings()

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero banner */}
      <div className="bg-gradient-to-br from-ocean-900 to-ocean-600 text-white px-4 pt-12 pb-8">
        <div className="flex items-center gap-3 mb-5">
          <span className="text-4xl">⚓</span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Dock &amp; Shine</h1>
            <p className="text-ocean-300 text-sm">Bo · Si · Jack</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <Stat value={todayCount}                      label="Today" />
          <Stat value={upcoming.length}                 label="Upcoming" />
          <Stat value={`$${earnings.perPartner.toFixed(0)}`} label="Each" />
        </div>
      </div>

      <div className="px-4 pt-5 space-y-5">
        {/* Quick actions */}
        <div className="grid grid-cols-2 gap-3">
          <Link to="/book"
            className="bg-ocean-600 text-white rounded-2xl p-4 text-center font-semibold shadow active:bg-ocean-700">
            <div className="text-3xl mb-1">📋</div>
            Book a Job
          </Link>
          <Link to="/calendar"
            className="bg-white text-ocean-700 rounded-2xl p-4 text-center font-semibold shadow border border-slate-200 active:bg-slate-50">
            <div className="text-3xl mb-1">📅</div>
            Add Event
          </Link>
        </div>

        {/* Calendar connection status */}
        {!isLoading && (
          <div className={`rounded-xl p-3 flex items-center gap-3 ${
            isAuthenticated
              ? 'bg-green-50 border border-green-200'
              : 'bg-amber-50 border border-amber-200'
          }`}>
            <span className="text-xl">{isAuthenticated ? '✅' : '⚠️'}</span>
            <div>
              <p className={`text-sm font-semibold ${isAuthenticated ? 'text-green-700' : 'text-amber-700'}`}>
                {isAuthenticated ? 'Google Calendar connected' : 'Google Calendar not connected'}
              </p>
              {!isAuthenticated && (
                <a href="/api/auth/google" className="text-xs text-amber-600 underline">Connect now →</a>
              )}
            </div>
          </div>
        )}

        {/* Next 3 upcoming jobs */}
        <div>
          <div className="flex justify-between items-center mb-3">
            <h2 className="font-bold text-slate-700">Upcoming Jobs</h2>
            <Link to="/jobs" className="text-sm text-ocean-600 font-medium">See all →</Link>
          </div>

          {upcoming.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center text-slate-400 border border-slate-100">
              <p className="text-4xl mb-2">🌊</p>
              <p className="text-sm">No upcoming jobs.</p>
              <Link to="/book" className="text-ocean-600 text-sm font-medium mt-1 block">Book one →</Link>
            </div>
          ) : (
            upcoming.slice(0, 3).map(job => (
              <div key={job.id}
                className="bg-white rounded-xl px-4 py-3 mb-2 shadow-sm border-l-4 border-ocean-400 flex justify-between items-start">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800 truncate">{job.customerName}</p>
                  <p className="text-sm text-slate-500">⚓ {job.boatName}</p>
                  <p className="text-sm text-slate-400 truncate">📍 {job.location}</p>
                </div>
                <div className="text-right shrink-0 ml-3">
                  <p className="text-sm font-semibold text-ocean-600">{fmtShort(job.date)}</p>
                  <p className="text-xs text-slate-400">{job.time}</p>
                  {job.price && <p className="text-sm text-green-600 font-medium">${parseFloat(job.price).toFixed(0)}</p>}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

function Stat({ value, label }) {
  return (
    <div className="bg-white/10 rounded-xl p-3 text-center">
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-ocean-300 text-xs mt-0.5">{label}</p>
    </div>
  )
}
