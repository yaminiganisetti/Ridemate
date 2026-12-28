import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, User, Phone, Eye, EyeOff, Car, AlertCircle } from 'lucide-react'
import { signUp, signInWithGoogle } from '../../services/authService'

export default function SignupPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '', role: 'user' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirm) { setError('Passwords do not match'); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return }
    setLoading(true); setError('')
    try {
      await signUp(form)
      if (form.role === 'driver') navigate('/become-driver')
      else navigate('/dashboard')
    } catch (err) {
      setError(err.code === 'auth/email-already-in-use' ? 'Email already registered' : err.message)
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-slate-50 bg-[radial-gradient(ellipse_at_top,_rgba(234,88,12,0.07),_transparent_55%)] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-6">
            <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center shadow-xs">
              <Car size={18} className="text-white" />
            </div>
            <span className="font-bold text-xl text-slate-900 tracking-tight">
              Ride<span className="text-primary-600">Mate</span>
            </span>
          </Link>
          <h1 className="font-bold text-2xl text-slate-900 mb-1">Create account</h1>
          <p className="text-slate-500 text-sm">Sign up to book rides or apply to drive</p>
        </div>

        <div className="card p-7 sm:p-8">
          {error && (
            <div className="bg-red-50 text-red-600 text-sm rounded-2xl px-4 py-3 mb-5 flex items-center gap-2">
              <AlertCircle size={15} /> {error}
            </div>
          )}

          {/* Role selector */}
          <div className="grid grid-cols-2 gap-2 mb-5 p-1 bg-slate-50 rounded-2xl">
            {[{ value: 'user', label: 'Rider' }, { value: 'driver', label: 'Driver' }].map(({ value, label }) => (
              <button key={value} type="button"
                onClick={() => set('role', value)}
                className={`py-2.5 rounded-xl text-sm font-semibold transition-all ${form.role === value ? 'bg-white shadow-sm text-primary-600' : 'text-slate-500'}`}>
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 mb-1.5 block">Full Name</label>
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="text" required value={form.name} onChange={e => set('name', e.target.value)}
                  className="input pl-10" placeholder="Priya Sharma" />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 mb-1.5 block">Email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="email" required value={form.email} onChange={e => set('email', e.target.value)}
                  className="input pl-10" placeholder="you@example.com" />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 mb-1.5 block">Phone</label>
              <div className="relative">
                <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="tel" value={form.phone} onChange={e => set('phone', e.target.value)}
                  className="input pl-10" placeholder="10-digit mobile number" />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 mb-1.5 block">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type={showPass ? 'text' : 'password'} required value={form.password}
                  onChange={e => set('password', e.target.value)}
                  className="input pl-10 pr-10" placeholder="Min. 6 characters" />
                <button type="button" onClick={() => setShowPass(!showPass)} aria-label={showPass ? 'Hide password' : 'Show password'} aria-pressed={showPass}
                  className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100">
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 mb-1.5 block">Confirm Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type={showPass ? 'text' : 'password'} required value={form.confirm}
                  onChange={e => set('confirm', e.target.value)}
                  className="input pl-10" placeholder="Re-enter password" />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary w-full">
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200" /></div>
            <div className="relative flex justify-center"><span className="px-3 bg-white text-slate-400 text-xs">or</span></div>
          </div>

          <button onClick={async () => { setLoading(true); try { await signInWithGoogle(); navigate('/dashboard') } catch(e){setError(e.message)} finally{setLoading(false)} }}
            disabled={loading} className="w-full btn-secondary flex items-center justify-center gap-2 text-sm">
            <svg viewBox="0 0 24 24" className="w-4 h-4">
              <path fill="#4285f4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34a853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#fbbc05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#ea4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>

          <p className="text-xs text-slate-500 text-center mt-5 leading-relaxed">
            By creating an account you agree to our{' '}
            <Link to="/terms" className="text-primary-700 underline underline-offset-2 hover:text-primary-800">Terms and Conditions</Link>{' '}
            and{' '}
            <Link to="/privacy" className="text-primary-700 underline underline-offset-2 hover:text-primary-800">Privacy Policy</Link>.
          </p>
        </div>

        <p className="text-center text-sm text-slate-400 mt-5">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-500 font-semibold hover:text-primary-600">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
