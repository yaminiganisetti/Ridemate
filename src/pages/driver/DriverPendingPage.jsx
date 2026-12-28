import { Link } from 'react-router-dom'
import { Clock, CheckCircle, Mail } from 'lucide-react'
import { SITE } from '../../config/site'

const STEPS = [
  { label: 'Application submitted', done: true, icon: CheckCircle },
  { label: 'Admin review', done: false, icon: Clock },
  { label: 'Approved', done: false, icon: Clock },
]

export default function DriverPendingPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-card border border-slate-200 p-8 mb-5">
          <h1 className="font-display font-bold text-2xl text-slate-900 mb-2">Application under review</h1>
          <p className="text-slate-600 text-sm leading-relaxed mb-7">
            An admin is reviewing your driver application. You will see the result in your notifications
            and on your dashboard.
          </p>

          <div className="space-y-3 mb-7">
            {STEPS.map(({ label, done, icon: Icon }) => (
              <div key={label} className={`flex items-center gap-3 p-3 rounded-xl border ${done ? 'bg-green-50 border-green-200' : 'bg-slate-50 border-slate-200'}`}>
                <Icon size={17} className={done ? 'text-green-600' : 'text-slate-400'} aria-hidden="true" />
                <span className={`text-sm font-medium ${done ? 'text-green-700' : 'text-slate-600'}`}>{label}</span>
                {done && <span className="ml-auto text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-md font-semibold">Done</span>}
              </div>
            ))}
          </div>

          {SITE.supportEmail && (
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
              <p className="text-xs font-semibold text-slate-700 mb-2">Questions about your application?</p>
              <a href={`mailto:${SITE.supportEmail}`} className="flex items-center gap-2 text-sm text-primary-700 hover:text-primary-800">
                <Mail size={14} aria-hidden="true" /> {SITE.supportEmail}
              </a>
            </div>
          )}
        </div>

        <div className="text-center">
          <Link to="/" className="text-sm text-slate-500 hover:text-slate-800 transition-colors font-medium">Return to home</Link>
        </div>
      </div>
    </div>
  )
}
