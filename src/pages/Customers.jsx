import { useApp } from '../context/AppContext'
import PageHeader from '../components/PageHeader'

export default function Customers() {
  const { customers, jobs } = useApp()

  const enriched = customers
    .map(c => {
      const cJobs     = jobs.filter(j => j.customerName.toLowerCase() === c.name.toLowerCase())
      const completed = cJobs.filter(j => j.status === 'completed')
      const revenue   = completed.reduce((s, j) => s + (parseFloat(j.price) || 0), 0)
      return {
        ...c,
        total:    cJobs.length,
        upcoming: cJobs.filter(j => j.status === 'upcoming').length,
        revenue,
      }
    })
    .sort((a, b) => b.total - a.total)

  return (
    <div>
      <PageHeader title="Customers" subtitle={`${customers.length} total`} />

      <div className="px-4 pt-4">
        {enriched.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <p className="text-5xl mb-3">👥</p>
            <p className="font-medium">No customers yet.</p>
            <p className="text-sm mt-1">They're added automatically when you book jobs.</p>
          </div>
        ) : (
          enriched.map(c => (
            <div key={c.id} className="bg-white rounded-xl shadow-sm p-4 mb-3 border border-slate-100 flex items-center gap-3">
              <div className="w-11 h-11 bg-ocean-100 rounded-full flex items-center justify-center text-ocean-700 font-bold text-lg shrink-0">
                {c.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-800 truncate">{c.name}</p>
                <div className="flex flex-wrap gap-x-3 mt-0.5">
                  <span className="text-xs text-slate-400">{c.total} job{c.total !== 1 ? 's' : ''}</span>
                  {c.upcoming > 0 && (
                    <span className="text-xs text-ocean-600 font-medium">{c.upcoming} upcoming</span>
                  )}
                  {c.revenue > 0 && (
                    <span className="text-xs text-green-600 font-medium">${c.revenue.toFixed(0)} earned</span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
