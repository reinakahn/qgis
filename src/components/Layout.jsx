import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { BarChart2, MapPin, BookOpen, TrendingUp, ChevronRight } from 'lucide-react'

const navItems = [
  { to: '/',            icon: BarChart2,  label: 'Dashboard'    },
  { to: '/analytics',   icon: TrendingUp, label: 'Analytics'    },
  { to: '/provisions',  icon: BookOpen,   label: 'Provisions'   },
]

export default function Layout({ children }) {
  const location = useLocation()

  // Build breadcrumb segments
  const parts = location.pathname.split('/').filter(Boolean)
  const crumbs = [{ label: 'Dashboard', to: '/' }]
  if (parts[0] === 'city') crumbs.push({ label: decodeURIComponent(parts[1] || ''), to: null })
  else if (parts[0] === 'analytics') crumbs.push({ label: 'Analytics', to: null })
  else if (parts[0] === 'provisions') crumbs.push({ label: 'Provisions', to: null })

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top nav */}
      <header className="bg-blue-800 text-white shadow-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 flex items-center h-14 gap-6">
          <span className="font-bold text-lg tracking-tight flex items-center gap-2">
            <MapPin size={18} className="text-blue-300" />
            City Reports
          </span>
          <nav className="flex gap-1 ml-2">
            {navItems.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    isActive ? 'bg-white/20 text-white' : 'text-blue-200 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon size={15} />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      {/* Breadcrumb */}
      {crumbs.length > 1 && (
        <div className="bg-white border-b border-gray-200 px-4 py-2">
          <div className="max-w-7xl mx-auto flex items-center gap-1 text-sm text-gray-500">
            {crumbs.map((c, i) => (
              <React.Fragment key={i}>
                {i > 0 && <ChevronRight size={14} className="text-gray-400" />}
                {c.to ? (
                  <NavLink to={c.to} className="hover:text-blue-600 capitalize">{c.label}</NavLink>
                ) : (
                  <span className="text-gray-800 font-medium capitalize">{c.label}</span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
        {children}
      </main>

      <footer className="text-center text-xs text-gray-400 py-4 border-t border-gray-200">
        City Annual Reports Dashboard — Fiscal Years 2021–2024
      </footer>
    </div>
  )
}
