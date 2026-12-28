import { Link } from 'react-router-dom'
import { Car, Mail, Phone, Instagram, Facebook, Twitter, Youtube } from 'lucide-react'
import { SITE } from '../../config/site'

const linkClass = 'text-sm text-stone-400 hover:text-primary-400 transition-colors'
const SOCIAL = [
  { key: 'instagram', label: 'Instagram', Icon: Instagram },
  { key: 'facebook', label: 'Facebook', Icon: Facebook },
  { key: 'x', label: 'X', Icon: Twitter },
  { key: 'youtube', label: 'YouTube', Icon: Youtube },
].filter(s => SITE.social[s.key])

export default function Footer() {
  return (
    <footer className="bg-stone-900 text-white border-t-4 border-primary-600">
      <div className="container-wide pt-12 pb-8">
        <div className="grid sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_1fr_1fr_1fr] gap-10">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="w-9 h-9 bg-primary-600 rounded-lg flex items-center justify-center">
                <Car size={17} className="text-white" aria-hidden="true" />
              </span>
              <span className="text-lg font-semibold">RideMate</span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-stone-400 max-w-xs">
              Book bike, auto and car rides. The fare is shown before you confirm.
            </p>
            {SOCIAL.length > 0 && (
              <ul className="mt-5 flex gap-2">
                {SOCIAL.map(({ key, label, Icon }) => (
                  <li key={key}>
                    <a href={SITE.social[key]} target="_blank" rel="noopener noreferrer" aria-label={label}
                      className="w-9 h-9 rounded-lg border border-stone-700 flex items-center justify-center text-stone-400 hover:text-white hover:border-primary-500 hover:bg-primary-600/20 transition-colors">
                      <Icon size={16} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <nav aria-label="Riders">
            <h4 className="text-sm font-semibold text-primary-400 mb-4">Riders</h4>
            <ul className="space-y-2.5">
              <li><Link to="/book" className={linkClass}>Book a ride</Link></li>
              <li><Link to="/dashboard" className={linkClass}>My dashboard</Link></li>
              <li><Link to="/login" className={linkClass}>Log in</Link></li>
            </ul>
          </nav>

          <nav aria-label="Drivers">
            <h4 className="text-sm font-semibold text-primary-400 mb-4">Drivers</h4>
            <ul className="space-y-2.5">
              <li><Link to="/become-driver" className={linkClass}>Drive with us</Link></li>
              <li><Link to="/driver" className={linkClass}>Driver dashboard</Link></li>
            </ul>
          </nav>

          <div>
            <h4 className="text-sm font-semibold text-primary-400 mb-4">Legal and contact</h4>
            <ul className="space-y-2.5">
              <li><Link to="/privacy" className={linkClass}>Privacy Policy</Link></li>
              <li><Link to="/terms" className={linkClass}>Terms and Conditions</Link></li>
              {SITE.supportEmail && (
                <li><a href={`mailto:${SITE.supportEmail}`} className={`${linkClass} inline-flex items-center gap-2`}><Mail size={14} aria-hidden="true" /> {SITE.supportEmail}</a></li>
              )}
              {SITE.supportPhone && (
                <li><a href={`tel:${SITE.supportPhone.replace(/\s+/g, '')}`} className={`${linkClass} inline-flex items-center gap-2`}><Phone size={14} aria-hidden="true" /> {SITE.supportPhone}</a></li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-stone-800 text-sm text-stone-500">
          &copy; {new Date().getFullYear()} RideMate. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
