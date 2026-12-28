import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Car, Home, History, Wallet, BarChart2,
  MapPin, Shield, LogOut, Menu, X,
  Settings, DollarSign, Zap, ArrowLeft
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { logOut } from '../../services/authService'

const NAV = {
  user: [
    { to: '/dashboard', tab: 'overview',     icon: Home,     label: 'Overview'     },
    { to: '/book',                            icon: Car,      label: 'Book Ride'    },
    { to: '/dashboard', tab: 'history',      icon: History,  label: 'Ride History' },
    { to: '/dashboard', tab: 'payments',     icon: Wallet,   label: 'Payments'     },
    { to: '/dashboard', tab: 'saved-places', icon: MapPin,   label: 'Saved Places' },
    { to: '/settings',                        icon: Settings, label: 'Settings'     },
  ],
  driver: [
    { to: '/driver', tab: 'requests', icon: Zap,      label: 'Ride Requests' },
    { to: '/driver', tab: 'active',   icon: Car,      label: 'Active Rides'  },
    { to: '/driver', tab: 'history',  icon: History,  label: 'History'       },
    { to: '/driver', tab: 'earnings', icon: Wallet,   label: 'Earnings'      },
    { to: '/settings',                icon: Settings, label: 'Settings'      },
  ],
  admin: [
    { to: '/admin', tab: 'overview',     icon: Home,       label: 'Overview'     },
    { to: '/admin', tab: 'drivers',      icon: Shield,     label: 'Drivers'      },
    { to: '/admin', tab: 'rides',        icon: Car,        label: 'All Rides'    },
    { to: '/admin', tab: 'transactions', icon: DollarSign, label: 'Transactions' },
    { to: '/admin', tab: 'analytics',    icon: BarChart2,  label: 'Analytics'    },
    { to: '/settings',                    icon: Settings,   label: 'Settings'     },
  ],
}
const DEFAULT_TAB = { user: 'overview', driver: 'requests', admin: 'overview' }

function SidebarContent({ role, onClose }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { profile } = useAuth()
  const links = NAV[role] || NAV.user

  const currentTab = new URLSearchParams(location.search).get('tab') || DEFAULT_TAB[role]
  const isActive = ({ to, tab }) => (tab ? location.pathname === to && currentTab === tab : location.pathname.startsWith(to))
  const hrefFor = ({ to, tab }) => (tab && tab !== DEFAULT_TAB[role] ? `${to}?tab=${tab}` : to)

  const handleLogout = async () => {
    onClose?.()
    await logOut()
    navigate('/')
  }

  return (
    <div className="flex flex-col h-full bg-white dark:bg-stone-900">
      {/* Nav links */}
      <nav className="flex-1 overflow-y-auto no-scrollbar px-3 py-4 space-y-1">
        {links.map((item) => {
          const { icon: Icon, label } = item
          const active = isActive(item)
          return (
            <Link
              key={label}
              to={hrefFor(item)}
              aria-current={active ? 'page' : undefined}
              onClick={onClose}
              className={`sidebar-link ${active ? 'sidebar-link-active' : ''}`}
            >
              <Icon size={16} className="shrink-0" />
              <span>{label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Bottom: profile + actions */}
      <div className="p-3 border-t border-stone-200/80 dark:border-stone-800 space-y-2">
        <div className="flex items-center gap-3 px-2 py-2 rounded-xl bg-stone-50 dark:bg-stone-800/60">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white font-semibold text-xs shrink-0">
            {profile?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-stone-900 dark:text-stone-100 truncate">
              {profile?.name || 'User'}
            </p>
            <p className="text-xs text-stone-500 capitalize">{role}</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Link
            to="/"
            onClick={onClose}
            className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 transition-colors"
          >
            <ArrowLeft size={13} /> Home
          </Link>
          <button
            onClick={handleLogout}
            className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30 transition-colors"
          >
            <LogOut size={13} /> Sign out
          </button>
        </div>
      </div>
    </div>
  )
}

export default function DashboardSidebar({ role }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      {/* Mobile topbar */}
      <div className="md:hidden fixed top-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-200/80 dark:bg-stone-900/95 dark:border-stone-800 h-14 flex items-center px-4 gap-3">
        <button
          onClick={() => setOpen(true)}
          className="p-2 rounded-xl text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800 transition-colors"
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>
        <Link to="/" className="flex items-center gap-2">
          <div className="w-7 h-7 bg-primary-600 rounded-lg flex items-center justify-center">
            <Car size={14} className="text-white" />
          </div>
          <span className="font-semibold text-stone-900 dark:text-white text-sm tracking-tight">RideMate</span>
        </Link>
      </div>

      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-60 bg-white border-r border-stone-200/80 dark:bg-stone-900 dark:border-stone-800 flex-col shrink-0 sticky top-0 h-screen">
        {/* Logo */}
        <div className="h-16 px-5 border-b border-stone-200/80 dark:border-stone-800 flex items-center">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <Car size={15} className="text-white" />
            </div>
            <span className="font-semibold text-stone-900 dark:text-white text-base tracking-tight">RideMate</span>
          </Link>
        </div>
        <SidebarContent role={role} />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <>
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40"
            onClick={() => setOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-64 bg-white dark:bg-stone-900 z-50 flex flex-col shadow-xl animate-slide-down">
            <div className="h-14 px-4 border-b border-stone-200/80 dark:border-stone-800 flex items-center justify-between">
              <Link to="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
                <div className="w-7 h-7 bg-primary-600 rounded-lg flex items-center justify-center">
                  <Car size={14} className="text-white" />
                </div>
                <span className="font-semibold text-stone-900 dark:text-white text-sm">RideMate</span>
              </Link>
              <button
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 transition-colors"
                aria-label="Close menu"
              >
                <X size={16} />
              </button>
            </div>
            <SidebarContent role={role} onClose={() => setOpen(false)} />
          </aside>
        </>
      )}
    </>
  )
}
