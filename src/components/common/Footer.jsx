import { Link } from 'react-router-dom'
import { Car } from 'lucide-react'

const linkClass = 'text-sm text-[#737373] hover:text-[#171717] dark:text-neutral-400 dark:hover:text-white transition-colors'

export default function Footer() {
  return (
    <footer className="bg-white dark:bg-neutral-950 border-t border-[#E7E5E4] dark:border-neutral-800">
      <div className="container-wide py-10 md:py-12">
        <div className="grid gap-8 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] items-start">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="w-8 h-8 bg-primary-500 rounded-[10px] flex items-center justify-center">
                <Car size={16} className="text-white" aria-hidden="true" />
              </span>
              <span className="text-base font-bold text-[#171717] dark:text-white">
                Ride<span className="text-primary-500">Mate</span>
              </span>
            </Link>
            <p className="mt-3 text-sm text-[#737373] dark:text-neutral-400 max-w-xs">
              Book bike, auto, and car rides with upfront fares and live tracking.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8">
            <nav aria-label="Platform">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#171717] dark:text-white mb-3">
                Platform
              </h3>
              <ul className="space-y-2.5">
                <li><Link to="/book" className={linkClass}>Find a Ride</Link></li>
                <li><Link to="/become-driver" className={linkClass}>Become a Driver</Link></li>
                <li><Link to="/dashboard" className={linkClass}>Dashboard</Link></li>
              </ul>
            </nav>

            <nav aria-label="Legal">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#171717] dark:text-white mb-3">
                Legal
              </h3>
              <ul className="space-y-2.5">
                <li><Link to="/privacy" className={linkClass}>Privacy Policy</Link></li>
                <li><Link to="/terms" className={linkClass}>Terms of Service</Link></li>
                <li><a href="/#how-it-works" className={linkClass}>Help</a></li>
              </ul>
            </nav>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#E7E5E4] dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#737373]">
          <p>&copy; {new Date().getFullYear()} RideMate. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
