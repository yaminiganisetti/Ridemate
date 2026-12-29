import { Link } from 'react-router-dom'
import { Car } from 'lucide-react'

const linkClass = 'text-sm text-[#737373] hover:text-[#171717] dark:text-neutral-400 dark:hover:text-white transition-colors'

export default function Footer() {
  return (
    <footer className="bg-white dark:bg-neutral-950 border-t border-[#E7E5E4] dark:border-neutral-800">
      <div className="container-wide py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="w-8 h-8 bg-primary-500 rounded-[10px] flex items-center justify-center">
              <Car size={16} className="text-white" aria-hidden="true" />
            </span>
            <span className="text-base font-bold text-[#171717] dark:text-white">
              Ride<span className="text-primary-500">Mate</span>
            </span>
          </Link>

          <nav aria-label="Footer links" className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link to="/book" className={linkClass}>Find a Ride</Link>
            <Link to="/become-driver" className={linkClass}>Become a Driver</Link>
            <Link to="/dashboard" className={linkClass}>Dashboard</Link>
            <Link to="/privacy" className={linkClass}>Privacy</Link>
            <Link to="/terms" className={linkClass}>Terms</Link>
          </nav>

          <p className="text-xs text-[#737373]">
            &copy; {new Date().getFullYear()} RideMate
          </p>
        </div>
      </div>
    </footer>
  )
}
