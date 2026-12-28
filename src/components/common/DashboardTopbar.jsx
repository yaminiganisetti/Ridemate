import { Bell } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'

export default function DashboardTopbar({ role }) {
  const { profile } = useAuth()
  const { unreadCount } = useNotifications() || { unreadCount: 0 }

  const roleLabels = { user: 'Rider', driver: 'Driver', admin: 'Administrator' }

  return (
    <header className="h-16 bg-white border-b border-slate-200 dark:bg-slate-900 dark:border-slate-800 px-6 flex items-center justify-between">
      <div>
        <h1 className="font-semibold text-slate-900 dark:text-slate-100 text-base leading-tight">
          Welcome, {profile?.name?.split(' ')[0] || 'there'}
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">{roleLabels[role] || 'User'} Dashboard</p>
      </div>
      <div className="flex items-center gap-3">
        <button aria-label="Notifications" className="relative p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors">
          <Bell size={18} />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 min-w-[14px] h-3.5 px-1 bg-primary-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
        <div className="w-8 h-8 bg-primary-50 border border-primary-200/70 rounded-xl flex items-center justify-center">
          <span className="text-primary-700 text-xs font-semibold">
            {profile?.name?.[0]?.toUpperCase() || 'U'}
          </span>
        </div>
      </div>
    </header>
  )
}
