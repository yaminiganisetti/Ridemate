import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { SITE } from '../../config/site'

export function Section({ title, children }) {
  return (
    <section>
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-3">{title}</h2>
      <div className="space-y-3">{children}</div>
    </section>
  )
}

export function Bullets({ items }) {
  return (
    <ul className="list-disc pl-5 space-y-1.5">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  )
}

// Shown only when the deployment sets VITE_SUPPORT_EMAIL, so no address is ever invented.
export function ContactLine() {
  if (!SITE.supportEmail) return null
  return (
    <p>
      Email:{' '}
      <a href={`mailto:${SITE.supportEmail}`} className="text-primary-700 underline underline-offset-2 hover:text-primary-800">
        {SITE.supportEmail}
      </a>
    </p>
  )
}

export default function LegalLayout({ title, updated, children }) {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

  return (
    <div className="pt-14 bg-white dark:bg-slate-950 min-h-screen">
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12 md:py-16">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{title}</h1>
        <p className="text-sm text-slate-500 mt-2 mb-10">Last updated: {updated}</p>
        <div className="space-y-8 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
          {children}
        </div>
        <div className="mt-12 pt-6 border-t border-slate-200 dark:border-slate-800 text-sm flex gap-5">
          <Link to="/privacy" className="text-primary-700 hover:text-primary-800 underline underline-offset-2">Privacy Policy</Link>
          <Link to="/terms" className="text-primary-700 hover:text-primary-800 underline underline-offset-2">Terms and Conditions</Link>
        </div>
      </article>
    </div>
  )
}
