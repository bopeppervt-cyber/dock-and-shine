import { NavLink } from 'react-router-dom'

const NAV = [
  { to: '/',          icon: '🏠', label: 'Home' },
  { to: '/book',      icon: '📋', label: 'Book' },
  { to: '/jobs',      icon: '⚓', label: 'Jobs' },
  { to: '/earnings',  icon: '💰', label: 'Earnings' },
  { to: '/customers', icon: '👥', label: 'Clients' },
  { to: '/calendar',  icon: '📅', label: 'Calendar' },
]

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-50 safe-bottom"
         style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
      <div className="flex">
        {NAV.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center py-2 text-xs transition-colors ${
                isActive ? 'text-ocean-600' : 'text-slate-400'
              }`
            }
          >
            <span className="text-xl leading-tight">{icon}</span>
            <span className="mt-0.5 font-medium">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
