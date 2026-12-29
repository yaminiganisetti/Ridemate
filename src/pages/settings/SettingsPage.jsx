import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Trash2, AlertCircle, CheckCircle, Shield, Key, Sun, Moon } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { markAllRead } from '../../services/notificationService'

const TABS = [
  { id: 'security',      label: 'Security'      },
  { id: 'notifications', label: 'Notifications' },
  { id: 'appearance',    label: 'Appearance'    },
]

export default function SettingsPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const urlTab = searchParams.get('tab')
  const tab = TABS.some(t => t.id === urlTab) ? urlTab : 'security'
  const setTab = (t) => setSearchParams(t === 'security' ? {} : { tab: t })

  const [notifPrefs, setNotifPrefs] = useState({
    rideUpdates: true, paymentAlerts: true, promotions: false, chatMessages: true,
  })
  const [dark, setDark] = useState(() => {
    if (typeof window === 'undefined') return false
    return document.documentElement.classList.contains('dark')
  })

  const toggleTheme = () => {
    setDark(prev => {
      const next = !prev
      document.documentElement.classList.toggle('dark', next)
      localStorage.setItem('rm-theme', next ? 'dark' : 'light')
      return next
    })
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#171717] dark:text-white">Settings</h1>
        <p className="text-sm text-[#737373] dark:text-neutral-400 mt-0.5">Manage security, notifications, and appearance</p>
      </div>

      <div className="md:grid md:grid-cols-[200px_minmax(0,1fr)] md:gap-6 items-start">
        <nav aria-label="Settings sections" className="flex md:flex-col gap-1 overflow-x-auto no-scrollbar mb-4 md:mb-0">
          {TABS.map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? 'page' : undefined}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap text-left transition-colors ${
                tab === t.id
                  ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'
                  : 'text-[#737373] hover:bg-stone-100 hover:text-[#171717] dark:text-neutral-400 dark:hover:bg-neutral-800'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="card p-6">
          {/* SECURITY */}
          {tab === 'security' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 border border-[#E7E5E4] dark:border-neutral-800 rounded-xl hover:bg-[#FAFAF9] dark:hover:bg-neutral-800/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-primary-50 dark:bg-primary-900/30 rounded-lg flex items-center justify-center">
                    <Key size={15} className="text-primary-600 dark:text-primary-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#171717] dark:text-neutral-200">Password</p>
                    <p className="text-xs text-[#737373]">Change your login password</p>
                  </div>
                </div>
                <a href="/forgot-password" className="text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline">Change →</a>
              </div>

              <div className="flex items-center justify-between p-4 border border-[#E7E5E4] dark:border-neutral-800 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-stone-100 dark:bg-neutral-800 rounded-lg flex items-center justify-center">
                    <Shield size={15} className="text-[#737373]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#171717] dark:text-neutral-200">Two-factor authentication</p>
                    <p className="text-xs text-[#737373]">Extra security for your account</p>
                  </div>
                </div>
                <span className="badge badge-amber">Coming soon</span>
              </div>

              <div className="p-4 border border-red-200 bg-red-50/60 dark:bg-red-900/10 dark:border-red-900/40 rounded-xl">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 bg-red-100/70 rounded-lg flex items-center justify-center shrink-0">
                    <AlertCircle size={15} className="text-[#DC2626]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#DC2626]">Delete account</p>
                    <p className="text-xs text-[#737373] dark:text-neutral-400 mt-0.5 mb-3">
                      Permanently remove your account and all data. This cannot be undone.
                    </p>
                    <button className="btn btn-sm btn-danger flex items-center gap-1.5">
                      <Trash2 size={12} /> Delete my account
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* NOTIFICATIONS */}
          {tab === 'notifications' && (
            <div className="space-y-3">
              {[
                { key: 'rideUpdates',   label: 'Ride updates',    desc: 'Driver accepted, arrived, completed' },
                { key: 'paymentAlerts', label: 'Payment alerts',  desc: 'Receipts, failures, confirmations'   },
                { key: 'chatMessages',  label: 'Chat messages',   desc: 'In-ride messages from your driver'   },
                { key: 'promotions',    label: 'Promotions',      desc: 'Offers, discounts and new features'  },
              ].map(({ key, label, desc }) => (
                <div key={key} className="flex items-center justify-between p-4 border border-[#E7E5E4] dark:border-neutral-800 rounded-xl hover:bg-[#FAFAF9] dark:hover:bg-neutral-800/50 transition-colors">
                  <div>
                    <p className="text-sm font-medium text-[#171717] dark:text-neutral-200">{label}</p>
                    <p className="text-xs text-[#737373] mt-0.5">{desc}</p>
                  </div>
                  <button
                    onClick={() => setNotifPrefs(p => ({ ...p, [key]: !p[key] }))}
                    className={`toggle ${notifPrefs[key] ? 'toggle-on' : ''}`}
                    role="switch" aria-checked={notifPrefs[key]} aria-label={label}>
                    <span className="toggle-thumb" />
                  </button>
                </div>
              ))}

              <button
                onClick={async () => {
                  try { await markAllRead(user.uid); toast('All notifications marked as read', 'success') }
                  catch { toast('Failed', 'error') }
                }}
                className="btn btn-secondary flex items-center gap-2 mt-2"
              >
                <CheckCircle size={14} /> Mark all notifications as read
              </button>
            </div>
          )}

          {/* APPEARANCE */}
          {tab === 'appearance' && (
            <div className="flex items-center justify-between p-4 border border-[#E7E5E4] dark:border-neutral-800 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-stone-100 dark:bg-neutral-800 rounded-lg flex items-center justify-center text-[#737373]">
                  {dark ? <Moon size={16} /> : <Sun size={16} />}
                </div>
                <div>
                  <p className="text-sm font-medium text-[#171717] dark:text-neutral-200">Dark mode</p>
                  <p className="text-xs text-[#737373]">Switch between light and dark theme</p>
                </div>
              </div>
              <button
                onClick={toggleTheme}
                className={`toggle ${dark ? 'toggle-on' : ''}`}
                role="switch" aria-checked={dark} aria-label="Toggle dark mode">
                <span className="toggle-thumb" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
