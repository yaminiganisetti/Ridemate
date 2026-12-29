import { useEffect, useState } from 'react'
import { User, Phone, Mail, Save, Loader } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { updateUserProfile } from '../../services/authService'

export default function ProfilePage() {
  const { user, profile, refreshProfile } = useAuth()
  const { toast } = useToast()
  const [form, setForm] = useState({
    name: profile?.name || user?.displayName || '',
    phone: profile?.phone || '',
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setForm({
      name: profile?.name || user?.displayName || '',
      phone: profile?.phone || '',
    })
  }, [profile?.name, profile?.phone, user?.displayName])

  const email = profile?.email || user?.email || ''

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) { toast('Name is required', 'warning'); return }
    setSaving(true)
    try {
      await updateUserProfile(user.uid, { name: form.name.trim(), phone: form.phone.trim() })
      await refreshProfile()
      toast('Profile updated', 'success')
    } catch {
      toast('Failed to update profile', 'error')
    }
    setSaving(false)
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#171717] dark:text-white">Profile</h1>
        <p className="text-sm text-[#737373] dark:text-neutral-400 mt-0.5">Manage your personal information</p>
      </div>

      <div className="card p-6">
        <form onSubmit={handleSave} className="space-y-5">
          <div className="flex items-center gap-4 p-4 bg-[#FAFAF9] dark:bg-neutral-800/60 rounded-xl border border-[#E7E5E4] dark:border-neutral-800">
            <div className="w-12 h-12 bg-primary-500 rounded-xl flex items-center justify-center text-white text-xl font-bold shrink-0">
              {(form.name || email)?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-[#171717] dark:text-white text-sm truncate">{form.name || 'User'}</p>
              <p className="text-xs text-[#737373] truncate">{email}</p>
              <span className="mt-1 inline-block badge badge-brand capitalize">{profile?.role || 'user'}</span>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#737373] mb-1.5">Full name</label>
              <div className="relative">
                <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737373] pointer-events-none" />
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="input input-with-icon"
                  placeholder="Your full name"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#737373] mb-1.5">Phone number</label>
              <div className="relative">
                <Phone size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737373] pointer-events-none" />
                <input
                  type="tel"
                  value={form.phone}
                  onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                  className="input input-with-icon"
                  placeholder="10-digit mobile number"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#737373] mb-1.5">Email address</label>
              <div className="relative">
                <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737373] pointer-events-none" />
                <input
                  value={email}
                  disabled
                  className="input input-with-icon bg-stone-100 dark:bg-neutral-800 text-[#737373] cursor-not-allowed"
                />
              </div>
              <p className="text-xs text-[#737373] mt-1">Email address cannot be changed here</p>
            </div>
          </div>

          <button type="submit" disabled={saving} className="btn btn-primary">
            {saving ? <Loader size={14} className="animate-spin" /> : <Save size={14} />}
            Save changes
          </button>
        </form>
      </div>
    </div>
  )
}
