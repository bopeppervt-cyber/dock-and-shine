import { useApp } from '../context/AppContext'
import PageHeader from '../components/PageHeader'

const PARTNERS = [
  { name: 'Bo',   emoji: '🧑‍✈️', bg: 'bg-ocean-50',  border: 'border-ocean-200', text: 'text-ocean-700' },
  { name: 'Si',   emoji: '⚓',   bg: 'bg-teal-50',   border: 'border-teal-200',  text: 'text-teal-700'  },
  { name: 'Jack', emoji: '🌊',   bg: 'bg-blue-50',   border: 'border-blue-200',  text: 'text-blue-700'  },
]

function fmtDate(iso) {
  const [y, m, d] = iso.split('-')
  return new Date(+y, +m - 1, +d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function Earnings() {
  const { getEarnings } = useApp()
  const { total, perPartner, completed } = getEarnings()

  const jobsWithPrice = completed.filter(j => j.price)
    .sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div>
      <PageHeader title="Earnings" subtitle="Equal 3-way split" />

      <div className="px-4 pt-5 space-y-4">
        {/* Total */}
        <div className="bg-white rounded-2xl shadow-sm p-5 text-center border border-slate-100">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Earned</p>
          <p className="text-5xl font-bold text-slate-800 mt-2">${total.toFixed(2)}</p>
          <p className="text-sm text-slate-400 mt-1">
            from {completed.length} completed job{completed.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Per-partner cards */}
        <div className="grid grid-cols-3 gap-3">
          {PARTNERS.map(p => (
            <div key={p.name} className={`rounded-2xl p-3 text-center border ${p.bg} ${p.border}`}>
              <div className="text-2xl">{p.emoji}</div>
              <p className={`font-bold text-sm mt-1 ${p.text}`}>{p.name}</p>
              <p className={`text-lg font-extrabold ${p.text}`}>${perPartner.toFixed(2)}</p>
            </div>
          ))}
        </div>

        {total > 0 && (
          <div className="bg-ocean-50 rounded-xl p-3 border border-ocean-100 text-sm text-ocean-700">
            💡 ${total.toFixed(2)} ÷ 3 = <strong>${perPartner.toFixed(2)}</strong> each
          </div>
        )}

        {/* Job breakdown */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-slate-100">
          <div className="px-4 py-3 border-b border-slate-100">
            <h3 className="font-bold text-slate-700">Completed Jobs</h3>
          </div>
          {jobsWithPrice.length === 0 ? (
            <p className="px-4 py-8 text-center text-slate-400 text-sm">
              No completed jobs with prices yet.
            </p>
          ) : (
            jobsWithPrice.map(job => (
              <div key={job.id}
                className="px-4 py-3 border-b border-slate-50 last:border-0 flex justify-between items-center">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-700 truncate">{job.customerName}</p>
                  <p className="text-xs text-slate-400">{fmtDate(job.date)} · {job.boatName}</p>
                </div>
                <p className="font-bold text-green-600 shrink-0 ml-3">
                  ${parseFloat(job.price).toFixed(2)}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
