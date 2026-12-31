import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Car, Menu, X, Bell, ChevronDown, LogOut, Settings, LayoutDashboard, History, CreditCard, User, Sun, Moon, HelpCircle, Shield } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { logOut } from '../../services/authService'
import { useNotifications } from '../../context/NotificationContext'

export default function Navbar() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { unreadCount = 0 } = useNotifications()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dropOpen, setDropOpen]     = useState(false)
  const [scrolled, setScrolled]     = useState(false)
  const [dark, setDark] = useState(() => {
    if (typeof window === 'undefined') return false
    const saved = localStorage.getItem('rm-theme')
    const isDark = saved ? saved === 'dark' : document.documentElement.classList.contains('dark')
    if (isDark) document.documentElement.classList.add('dark')
    return isDark
  })
  const dropRef = useRef(null)

  const toggleTheme = () => {
    setDark(prev => {
      const next = !prev
      document.documentElement.classList.toggle('dark', next)
      localStorage.setItem('rm-theme', next ? 'dark' : 'light')
      return next
    })
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { setMobileOpen(false); setDropOpen(false) }, [location.pathname])

  useEffect(() => {
    const handler = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = async () => { await logOut(); navigate('/') }

  const role = profile?.role || 'user'
  const dashLink = role === 'driver' ? '/driver' : role === 'admin' ? '/admin' : '/dashboard'
  const ridesLink = role === 'driver' ? '/driver?tab=history' : role === 'admin' ? '/admin?tab=rides' : '/dashboard?tab=history'
  const paymentsLink = role === 'driver' ? '/driver?tab=earnings' : role === 'admin' ? '/admin?tab=transactions' : '/dashboard?tab=payments'

  const NAV = [
    { to: '/book', label: 'Find a Ride', icon: Car },
    { to: '/become-driver', label: 'Become a Driver', icon: Shield },
    { to: '/#how-it-works', label: 'Help', icon: HelpCircle },
  ]

  const isActive = (to) => {
    if (to.startsWith('/#')) return false
    return location.pathname.startsWith(to)
  }

  const profileMenuItems = [
    { icon: User,            label: 'Profile',   to: '/profile' },
    { icon: LayoutDashboard, label: 'Dashboard', to: dashLink },
    { icon: History,         label: 'My Rides',  to: ridesLink },
    { icon: CreditCard,      label: 'Payments',  to: paymentsLink },
    { icon: Settings,        label: 'Settings',  to: '/settings' },
  ]

  return (
    <header className={`fixed top-0 inset-x-0 z-50 transition-all duration-200 ${
      scrolled ? 'bg-white/95 backdrop-blur-md border-b border-[#E7E5E4] shadow-xs' : 'bg-white/95 backdrop-blur-md border-b border-[#E7E5E4]/70'
    } dark:bg-neutral-900/95 dark:border-neutral-800`}>
      <div className="container-wide h-16 flex items-center gap-6">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="w-9 h-9 bg-primary-500 rounded-[10px] flex items-center justify-center shadow-xs group-hover:bg-primary-600 transition-colors">
            <Car size={17} className="text-white" strokeWidth={2.25} />
          </div>
          <span className="font-bold text-[#171717] text-lg tracking-tight dark:text-white">
            Ride<span className="text-primary-500">Mate</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1 flex-1" aria-label="Main navigation">
          {NAV.map(({ to, label }) => (
            to.startsWith('/#') ? (
              <a key={to} href={to} className="nav-link">{label}</a>
            ) : (
              <Link key={to} to={to} className={`nav-link ${isActive(to) ? 'nav-link-active' : ''}`}>
                {label}
              </Link>
            )
          ))}
        </nav>

        {/* Right */}
        <div className="hidden md:flex items-center gap-2 ml-auto">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={dark ? 'Light mode' : 'Dark mode'}
            className="btn-icon text-[#737373] hover:text-[#171717] hover:bg-stone-100 dark:text-neutral-400 dark:hover:text-neutral-100 dark:hover:bg-neutral-800"
          >
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {user ? (
            <>
              <button onClick={() => navigate(dashLink)} aria-label="Notifications"
                className="btn-icon relative text-[#737373] hover:text-[#171717] hover:bg-stone-100 dark:text-neutral-400 dark:hover:bg-neutral-800">
                <Bell size={17} />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[15px] h-3.5 bg-primary-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center px-1 leading-none">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              <div className="relative" ref={dropRef}>
                <button onClick={() => setDropOpen(!dropOpen)}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-stone-100 transition-colors dark:hover:bg-neutral-800"
                  aria-expanded={dropOpen} aria-haspopup="true">
                  <div className="w-7 h-7 rounded-lg bg-primary-500 flex items-center justify-center text-white text-xs font-semibold shrink-0">
                    {profile?.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <span className="text-sm font-medium text-[#171717] max-w-[100px] truncate dark:text-neutral-200">
                    {profile?.name?.split(' ')[0] || 'Account'}
                  </span>
                  <ChevronDown size={13} className={`text-[#737373] transition-transform duration-200 ${dropOpen ? 'rotate-180' : ''}`} />
                </button>

                {dropOpen && (
                  <div className="absolute right-0 top-full mt-1.5 w-56 bg-white rounded-xl shadow-dropdown border border-[#E7E5E4] py-1.5 animate-slide-down dark:bg-neutral-900 dark:border-neutral-800 z-50">
                    <div className="px-4 py-2.5 border-b border-stone-100 dark:border-neutral-800">
                      <p className="text-sm font-semibold text-[#171717] truncate dark:text-neutral-100">{profile?.name || 'Account'}</p>
                      <p className="text-xs text-[#737373] truncate mt-0.5">{profile?.email}</p>
                    </div>

                    <div className="py-1">
                      {profileMenuItems.map(({ icon: Icon, label, to }) => (
                        <Link key={label} to={to}
                          className="flex items-center gap-3 px-4 py-2 text-sm text-[#171717] hover:bg-[#FAFAF9] transition-colors dark:text-neutral-300 dark:hover:bg-neutral-800">
                          <Icon size={14} className="text-[#737373] shrink-0" /> {label}
                        </Link>
                      ))}
                    </div>

                    <div className="border-t border-stone-100 dark:border-neutral-800 pt-1 mt-0.5">
                      <button onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors">
                        <LogOut size={14} className="shrink-0" /> Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn btn-ghost">Log in</Link>
              <Link to="/signup" className="btn btn-primary">Sign up</Link>
            </div>
          )}
        </div>

        {/* Mobile toggle */}
        <button onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menu"
          className="md:hidden ml-auto btn-icon text-[#171717] dark:text-neutral-200">
          {mobileOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E7E5E4] bg-white dark:bg-neutral-900 dark:border-neutral-800 px-4 py-4 space-y-4 shadow-lg animate-slide-down max-h-[calc(100vh-4rem)] overflow-y-auto">
          {user && (
            <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FAFAF9] dark:bg-neutral-800/70 border border-[#E7E5E4] dark:border-neutral-800">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-primary-500 flex items-center justify-center text-white text-sm font-semibold shrink-0">
                  {profile?.name?.[0]?.toUpperCase() || 'U'}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#171717] dark:text-white truncate">{profile?.name || 'Account'}</p>
                  <p className="text-xs text-[#737373] truncate">{profile?.email || user?.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="btn-icon text-[#737373] hover:text-[#171717] hover:bg-stone-200/60 dark:text-neutral-300 dark:hover:bg-neutral-700 shrink-0"
              >
                {dark ? <Sun size={16} /> : <Moon size={16} />}
              </button>
            </div>
          )}

          <div className="space-y-1">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#737373] mb-1">Explore</p>
            {NAV.map(({ to, label, icon: Icon }) => (
              to.startsWith('/#') ? (
                <a key={to} href={to} onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[#171717] hover:bg-stone-100 dark:text-neutral-300 dark:hover:bg-neutral-800">
                  <Icon size={16} className="text-[#737373] shrink-0" />
                  {label}
                </a>
              ) : (
                <Link key={to} to={to}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive(to) ? 'bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400' : 'text-[#171717] hover:bg-stone-100 dark:text-neutral-300 dark:hover:bg-neutral-800'
                  }`}>
                  <Icon size={16} className={isActive(to) ? 'text-primary-600 shrink-0' : 'text-[#737373] shrink-0'} />
                  {label}
                </Link>
              )
            ))}
          </div>

          <div className="pt-3 border-t border-[#E7E5E4] dark:border-neutral-800 space-y-1">
            {user ? (
              <>
                <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#737373] mb-1">Account</p>
                {profileMenuItems.map(({ icon: Icon, label, to }) => (
                  <Link key={label} to={to}
                    className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-[#171717] hover:bg-stone-100 rounded-xl dark:text-neutral-300 dark:hover:bg-neutral-800">
                    <Icon size={16} className="text-[#737373] shrink-0" />
                    {label}
                  </Link>
                ))}
                <button onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl mt-1">
                  <LogOut size={16} className="shrink-0" />
                  Logout
                </button>
              </>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between px-3 py-1">
                  <span className="text-sm text-[#737373]">Theme</span>
                  <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
                    className="btn-icon text-[#737373] hover:text-[#171717] hover:bg-stone-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
                  >
                    {dark ? <Sun size={16} /> : <Moon size={16} />}
                  </button>
                </div>
                <div className="flex gap-2">
                  <Link to="/login" className="flex-1 btn btn-secondary justify-center">Log in</Link>
                  <Link to="/signup" className="flex-1 btn btn-primary justify-center">Sign up</Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
