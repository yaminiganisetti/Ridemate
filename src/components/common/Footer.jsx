import { Link } from 'react-router-dom'
import { Car } from 'lucide-react'

const linkClass = 'text-sm text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors'

export default function Footer() {
  return (
    <footer className="bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800">
      <div className="container-wide py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <Car size={16} className="text-white" aria-hidden="true" />
            </span>
            <span className="text-base font-semibold text-slate-900 dark:text-white">RideMate</span>
          </Link>

          <nav aria-label="Footer links" className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link to="/book" className={linkClass}>Book a Ride</Link>
            <Link to="/become-driver" className={linkClass}>Drive with us</Link>
            <Link to="/dashboard" className={linkClass}>Dashboard</Link>
            <Link to="/privacy" className={linkClass}>Privacy</Link>
            <Link to="/terms" className={linkClass}>Terms</Link>
          </nav>

          <p className="text-xs text-slate-400">
            &copy; {new Date().getFullYear()} RideMate
          </p>
        </div>
      </div>
    </footer>
  )
}
