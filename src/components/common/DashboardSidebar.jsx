import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Car, Home, History, Wallet, BarChart2, Users,
  Shield, LogOut, Menu, X, User,
  Settings, DollarSign, Zap, ArrowLeft
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { logOut } from '../../services/authService'

const NAV = {
  user: [
    { to: '/dashboard', tab: 'overview', icon: Home,     label: 'Overview' },
    { to: '/dashboard', tab: 'history',  icon: History,  label: 'My Rides' },
    { to: '/dashboard', tab: 'payments', icon: Wallet,   label: 'Payments' },
    { to: '/settings',  tab: 'profile',  icon: User,     label: 'Profile'  },
    { to: '/settings',  tab: 'security', icon: Settings, label: 'Settings' },
  ],
  driver: [
    { to: '/driver', tab: 'requests', icon: Zap,      label: 'Requests' },
    { to: '/driver', tab: 'active',   icon: Car,      label: 'Active'   },
    { to: '/driver', tab: 'history',  icon: History,  label: 'History'  },
    { to: '/driver', tab: 'earnings', icon: Wallet,   label: 'Earnings' },
    { to: '/settings',                icon: Settings, label: 'Settings' },
  ],
  admin: [
    { to: '/admin', tab: 'overview',     icon: Home,       label: 'Overview' },
    { to: '/admin', tab: 'users',        icon: Users,      label: 'Users'    },
    { to: '/admin', tab: 'drivers',      icon: Shield,     label: 'Drivers'  },
    { to: '/admin', tab: 'rides',        icon: Car,        label: 'Rides'    },
    { to: '/admin', tab: 'transactions', icon: DollarSign, label: 'Payments' },
    { to: '/admin', tab: 'analytics',    icon: BarChart2,  label: 'Reports'  },
    { to: '/settings',                   icon: Settings,   label: 'Settings' },
  ],
}
const DEFAULT_TAB = { user: 'overview', driver: 'requests', admin: 'overview', settings: 'profile' }

function useNavHelpers(role) {
  const location = useLocation()
  const currentTab = new URLSearchParams(location.search).get('tab')

  const isActive = ({ to, tab }) => {
    if (to === '/settings') {
      if (location.pathname !== '/settings') return false
      const activeSettingsTab = currentTab || 'profile'
      return tab ? activeSettingsTab === tab : true
    }
    const activeTab = currentTab || DEFAULT_TAB[role]
    return tab ? location.pathname === to && activeTab === tab : location.pathname.startsWith(to)
  }

  const hrefFor = ({ to, tab }) => {
    if (to === '/settings') return tab && tab !== 'profile' ? `/settings?tab=${tab}` : '/settings'
    return tab && tab !== DEFAULT_TAB[role] ? `${to}?tab=${tab}` : to
  }

  return { isActive, hrefFor }
}

function SidebarContent({ role, onClose }) {
  const navigate = useNavigate()
  const { profile } = useAuth()
  const links = NAV[role] || NAV.user
  const { isActive, hrefFor } = useNavHelpers(role)

  const handleLogout = async () => {
    onClose?.()
    await logOut()
    navigate('/')
  }

  return (
    <div className="flex flex-col h-full bg-white dark:bg-neutral-900">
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

      <div className="p-3 border-t border-[#E7E5E4] dark:border-neutral-800 space-y-2">
        <div className="flex items-center gap-3 px-2.5 py-2 rounded-xl bg-[#FAFAF9] dark:bg-neutral-800/60">
          <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center text-white font-semibold text-xs shrink-0">
            {profile?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-[#171717] dark:text-neutral-100 truncate">
              {profile?.name || 'User'}
            </p>
            <p className="text-xs text-[#737373] capitalize">{role}</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Link
            to="/"
            onClick={onClose}
            className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium text-[#737373] hover:bg-stone-100 hover:text-[#171717] dark:text-neutral-400 dark:hover:bg-neutral-800 transition-colors"
          >
            <ArrowLeft size={13} /> Home
          </Link>
          <button
            onClick={handleLogout}
            className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium text-[#DC2626] hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30 transition-colors"
          >
            <LogOut size={13} /> Logout
          </button>
        </div>
      </div>
    </div>
  )
}

export default function DashboardSidebar({ role }) {
  const [open, setOpen] = useState(false)
  const links = (NAV[role] || NAV.user).slice(0, 5)
  const { isActive, hrefFor } = useNavHelpers(role)

  return (
    <>
      {/* Mobile topbar */}
      <div className="md:hidden fixed top-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E7E5E4] dark:bg-neutral-900/95 dark:border-neutral-800 h-14 flex items-center px-4 gap-3">
        <button
          onClick={() => setOpen(true)}
          className="p-2 rounded-xl text-[#171717] hover:bg-stone-100 dark:text-neutral-200 dark:hover:bg-neutral-800 transition-colors"
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>
        <Link to="/" className="flex items-center gap-2">
          <div className="w-7 h-7 bg-primary-500 rounded-lg flex items-center justify-center">
            <Car size={14} className="text-white" />
          </div>
          <span className="font-bold text-[#171717] dark:text-white text-sm tracking-tight">
            Ride<span className="text-primary-500">Mate</span>
          </span>
        </Link>
      </div>

      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-60 bg-white border-r border-[#E7E5E4] dark:bg-neutral-900 dark:border-neutral-800 flex-col shrink-0 sticky top-0 h-screen">
        <div className="h-16 px-5 border-b border-[#E7E5E4] dark:border-neutral-800 flex items-center">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-primary-500 rounded-[10px] flex items-center justify-center">
              <Car size={15} className="text-white" />
            </div>
            <span className="font-bold text-[#171717] dark:text-white text-base tracking-tight">
              Ride<span className="text-primary-500">Mate</span>
            </span>
          </Link>
        </div>
        <SidebarContent role={role} />
      </aside>

      {/* Mobile bottom navigation */}
      <nav aria-label="Mobile navigation" className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E7E5E4] dark:bg-neutral-900/95 dark:border-neutral-800 safe-bottom">
        <div className="grid grid-cols-5 h-16">
          {links.map((item) => {
            const { icon: Icon, label } = item
            const active = isActive(item)
            return (
              <Link
                key={label}
                to={hrefFor(item)}
                className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                  active ? 'text-primary-600' : 'text-[#737373] dark:text-neutral-400'
                }`}
              >
                <Icon size={18} />
                <span className="truncate max-w-[64px]">{label}</span>
              </Link>
            )
          })}
        </div>
      </nav>

      {/* Mobile drawer */}
      {open && (
        <>
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40"
            onClick={() => setOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-64 bg-white dark:bg-neutral-900 z-50 flex flex-col shadow-xl animate-slide-down">
            <div className="h-14 px-4 border-b border-[#E7E5E4] dark:border-neutral-800 flex items-center justify-between">
              <Link to="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
                <div className="w-7 h-7 bg-primary-500 rounded-lg flex items-center justify-center">
                  <Car size={14} className="text-white" />
                </div>
                <span className="font-bold text-[#171717] dark:text-white text-sm">Ride<span className="text-primary-500">Mate</span></span>
              </Link>
              <button
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg text-[#737373] hover:bg-stone-100 hover:text-[#171717] dark:text-neutral-400 dark:hover:bg-neutral-800 transition-colors"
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
