import { Bell } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'

export default function DashboardTopbar({ role }) {
  const { profile } = useAuth()
  const { unreadCount } = useNotifications() || { unreadCount: 0 }

  const roleLabels = { user: 'Rider', driver: 'Driver', admin: 'Administrator' }

  return (
    <header className="h-16 bg-white border-b border-stone-200/80 dark:bg-stone-900 dark:border-stone-800 px-6 flex items-center justify-between">
      <div>
        <h1 className="font-semibold text-stone-900 dark:text-stone-100 text-base leading-tight">
          Welcome back, {profile?.name?.split(' ')[0] || 'there'}
        </h1>
        <p className="text-xs text-stone-500 dark:text-stone-400">{roleLabels[role] || 'User'} Dashboard</p>
      </div>
      <div className="flex items-center gap-3">
        <button aria-label="Notifications" className="relative p-2 rounded-xl text-stone-500 hover:text-stone-800 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-800 transition-colors">
          <Bell size={18} />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 min-w-[14px] h-3.5 px-1 bg-primary-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
        <div className="w-8 h-8 bg-primary-50 border border-primary-200/60 rounded-xl flex items-center justify-center">
          <span className="text-primary-700 text-xs font-semibold">
            {profile?.name?.[0]?.toUpperCase() || 'U'}
          </span>
        </div>
      </div>
    </header>
  )
}
