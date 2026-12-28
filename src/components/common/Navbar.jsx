import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Car, Menu, X, Bell, ChevronDown, LogOut, Settings, LayoutDashboard, History, CreditCard, Sun, Moon } from 'lucide-react'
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

  const dashLink = profile?.role === 'driver' ? '/driver' : profile?.role === 'admin' ? '/admin' : '/dashboard'

  const NAV = [
    { to: '/', label: 'Home' },
    { to: '/book', label: 'Book a Ride' },
    { to: '/become-driver', label: 'Drive with us' },
  ]

  const isActive = (to) => to === '/' ? location.pathname === '/' : location.pathname.startsWith(to)

  return (
    <header className={`fixed top-0 inset-x-0 z-50 transition-all duration-200 ${
      scrolled ? 'bg-white/95 backdrop-blur-md border-b border-stone-200/80 shadow-xs' : 'bg-white/90 backdrop-blur-md border-b border-stone-100'
    } dark:bg-stone-900/95 dark:border-stone-800`}>
      <div className="container-wide h-16 flex items-center gap-6">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <Car size={15} className="text-white" strokeWidth={2.5} />
          </div>
          <span className="font-semibold text-stone-900 text-base tracking-tight dark:text-white">
            RideMate
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1 flex-1">
          {NAV.map(({ to, label }) => (
            <Link key={to} to={to}
              className={`nav-link ${isActive(to) ? 'nav-link-active' : ''}`}>
              {label}
            </Link>
          ))}
        </nav>

        {/* Right */}
        <div className="hidden md:flex items-center gap-2 ml-auto">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={dark ? 'Light mode' : 'Dark mode'}
            className="btn-icon text-stone-500 hover:text-stone-800 hover:bg-stone-100 dark:text-stone-400 dark:hover:text-stone-100 dark:hover:bg-stone-800"
          >
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          {user ? (
            <>
              <button onClick={() => navigate(dashLink)} aria-label="Notifications"
                className="btn-icon relative text-stone-500 hover:text-stone-700 dark:text-stone-400">
                <Bell size={17} />
                {unreadCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 bg-red-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center px-0.5 leading-none">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Profile dropdown */}
              <div className="relative" ref={dropRef}>
                <button onClick={() => setDropOpen(!dropOpen)}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-stone-100 transition-colors dark:hover:bg-stone-800"
                  aria-expanded={dropOpen} aria-haspopup="true">
                  <div className="w-7 h-7 rounded-lg bg-primary-600 flex items-center justify-center text-white text-xs font-semibold shrink-0">
                    {profile?.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <span className="text-sm font-medium text-stone-700 max-w-[90px] truncate dark:text-stone-200">
                    {profile?.name?.split(' ')[0] || 'Account'}
                  </span>
                  <ChevronDown size={13} className={`text-stone-400 transition-transform duration-200 ${dropOpen ? 'rotate-180' : ''}`} />
                </button>

                {dropOpen && (
                  <div className="absolute right-0 top-full mt-1.5 w-56 bg-white rounded-xl shadow-dropdown border border-stone-200 py-1.5 animate-slide-down dark:bg-stone-900 dark:border-stone-800 z-50">
                    {/* User info */}
                    <div className="px-4 py-3 border-b border-stone-100 dark:border-stone-800">
                      <p className="text-sm font-semibold text-stone-900 truncate dark:text-stone-100">{profile?.name}</p>
                      <p className="text-xs text-stone-500 truncate mt-0.5">{profile?.email}</p>
                      <span className="mt-1.5 inline-block badge badge-brand capitalize">{profile?.role || 'user'}</span>
                    </div>

                    {/* Links */}
                    <div className="py-1">
                      {[
                        { icon: LayoutDashboard, label: 'Dashboard',    to: dashLink },
                        ...(profile?.role === 'user' || !profile?.role ? [
                          { icon: History,    label: 'Ride History', to: '/dashboard?tab=history' },
                          { icon: CreditCard, label: 'Payments',     to: '/dashboard?tab=payments' },
                        ] : []),
                        { icon: Settings,        label: 'Settings',     to: '/settings' },
                      ].map(({ icon: Icon, label, to }) => (
                        <Link key={label} to={to}
                          className="flex items-center gap-3 px-4 py-2 text-sm text-stone-700 hover:bg-stone-50 transition-colors dark:text-stone-300 dark:hover:bg-stone-800">
                          <Icon size={14} className="text-stone-400 shrink-0" /> {label}
                        </Link>
                      ))}
                    </div>

                    <div className="border-t border-stone-100 dark:border-stone-800 pt-1 mt-0.5">
                      <button onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors">
                        <LogOut size={14} className="shrink-0" /> Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn btn-ghost text-stone-600">Log in</Link>
              <Link to="/signup" className="btn btn-primary">Get started</Link>
            </div>
          )}
        </div>

        {/* Mobile toggle */}
        <button onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menu"
          className="md:hidden ml-auto btn-icon text-stone-600 dark:text-stone-300">
          {mobileOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-stone-200 bg-white dark:bg-stone-900 dark:border-stone-800 px-4 py-3 space-y-1 animate-slide-down">
          {NAV.map(({ to, label }) => (
            <Link key={to} to={to}
              className={`block px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive(to) ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400' : 'text-stone-700 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800'
              }`}>
              {label}
            </Link>
          ))}
          <div className="pt-2 border-t border-stone-100 dark:border-stone-800 mt-2 space-y-1">
            {user ? (
              <>
                <Link to={dashLink} className="block px-3 py-2.5 text-sm text-stone-700 hover:bg-stone-100 rounded-xl dark:text-stone-300 dark:hover:bg-stone-800">Dashboard</Link>
                <Link to="/settings" className="block px-3 py-2.5 text-sm text-stone-700 hover:bg-stone-100 rounded-xl dark:text-stone-300 dark:hover:bg-stone-800">Settings</Link>
                <button onClick={handleLogout} className="w-full text-left px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-xl">Sign out</button>
              </>
            ) : (
              <div className="flex gap-2 pt-1">
                <Link to="/login"  className="flex-1 btn btn-secondary justify-center">Log in</Link>
                <Link to="/signup" className="flex-1 btn btn-primary justify-center">Sign up</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
