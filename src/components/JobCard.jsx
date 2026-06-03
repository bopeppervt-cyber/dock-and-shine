import { useApp } from '../context/AppContext'

function fmtDate(iso) {
  const [y, m, d] = iso.split('-')
  return new Date(+y, +m - 1, +d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function JobCard({ job }) {
  const { updateJob, deleteJob } = useApp()

  const toggle = () =>
    updateJob(job.id, { status: job.status === 'upcoming' ? 'completed' : 'upcoming' })

  return (
    <div className={`bg-white rounded-xl shadow-sm border-l-4 p-4 mb-3 ${
      job.status === 'completed' ? 'border-green-400 opacity-70' : 'border-ocean-500'
    }`}>
      <div className="flex justify-between items-start gap-3">
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-slate-800 truncate">{job.customerName}</p>
          <p className="text-sm text-ocean-600 mt-0.5">⚓ {job.boatName}</p>
          <p className="text-sm text-slate-500 mt-0.5">📍 {job.location}</p>
          <p className="text-sm text-slate-500">📅 {fmtDate(job.date)} · {job.time}</p>
          {job.price && (
            <p className="text-sm font-semibold text-green-600 mt-1">${parseFloat(job.price).toFixed(2)}</p>
          )}
          {job.notes && (
            <p className="text-xs text-slate-400 mt-1.5 border-t border-slate-100 pt-1.5 line-clamp-2">
              {job.notes}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-2 shrink-0">
          <button
            onClick={toggle}
            className={`text-xs px-3 py-1.5 rounded-full font-semibold ${
              job.status === 'completed'
                ? 'bg-green-100 text-green-700'
                : 'bg-ocean-100 text-ocean-700'
            }`}
          >
            {job.status === 'completed' ? '✓ Done' : 'Upcoming'}
          </button>
          <button
            onClick={() => deleteJob(job.id)}
            className="text-xs px-3 py-1.5 rounded-full bg-red-50 text-red-400 font-medium"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}
