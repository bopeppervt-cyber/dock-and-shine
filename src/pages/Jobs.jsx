import { useState } from 'react'
import { useApp } from '../context/AppContext'
import JobCard from '../components/JobCard'
import PageHeader from '../components/PageHeader'

export default function Jobs() {
  const { jobs } = useApp()
  const [filter, setFilter] = useState('upcoming')

  const filtered = jobs
    .filter(j => j.status === filter)
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))

  const upcomingCount  = jobs.filter(j => j.status === 'upcoming').length
  const completedCount = jobs.filter(j => j.status === 'completed').length

  return (
    <div>
      <PageHeader
        title="Jobs"
        subtitle={`${upcomingCount} upcoming · ${completedCount} completed`}
      />

      <div className="flex bg-white border-b border-slate-100">
        {['upcoming', 'completed'].map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`flex-1 py-3 text-sm font-semibold capitalize transition-colors ${
              filter === s
                ? 'text-ocean-600 border-b-2 border-ocean-600'
                : 'text-slate-400'
            }`}
          >
            {s} ({s === 'upcoming' ? upcomingCount : completedCount})
          </button>
        ))}
      </div>

      <div className="px-4 pt-4">
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <p className="text-5xl mb-3">⚓</p>
            <p className="font-medium">No {filter} jobs.</p>
          </div>
        ) : (
          filtered.map(job => <JobCard key={job.id} job={job} />)
        )}
      </div>
    </div>
  )
}
