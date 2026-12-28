import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, ArrowRight } from 'lucide-react'
import Reveal from '../../components/common/Reveal'

const AUDIENCES = {
  riders: {
    title: 'Built for everyday riders',
    subtitle: 'Book in seconds with clear pricing, live maps, and flexible payments.',
    to: '/book',
    cta: 'Book a ride',
    items: [
      'See the exact fare before you confirm',
      'Choose a bike, auto or car for your trip',
      'Share an auto or car and split the fare',
      'Pay by UPI, card, net banking, or cash',
      'Message your driver once they accept',
      'Track past rides and receipts in your dashboard',
    ],
  },
  drivers: {
    title: 'Built for local drivers',
    subtitle: 'Simple onboarding, full trip details upfront, and instant earnings tracking.',
    to: '/become-driver',
    cta: 'Drive with us',
    items: [
      'Apply once and get approved by an admin',
      'Go online or offline anytime from your dashboard',
      'See pickup, destination, distance and fare upfront',
      'Track daily and total earnings from completed rides',
      'View rider feedback and ratings in one place',
      'Accept solo or shared ride requests effortlessly',
    ],
  },
}

export default function BenefitsSection() {
  const [audience, setAudience] = useState('riders')
  const current = AUDIENCES[audience]

  return (
    <section className="section bg-white dark:bg-slate-950">
      <div className="container-wide">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <Reveal className="max-w-xl">
            <p className="text-sm font-semibold text-primary-600 mb-2">Why RideMate</p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
              {current.title}
            </h2>
            <p className="mt-2.5 text-slate-600 dark:text-slate-400">{current.subtitle}</p>
          </Reveal>

          <div className="tab-bar self-start md:self-auto relative" role="tablist" aria-label="Select audience">
            {[
              { id: 'riders', label: 'For Riders' },
              { id: 'drivers', label: 'For Drivers' },
            ].map(({ id, label }) => {
              const active = audience === id
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setAudience(id)}
                  className={`relative z-10 tab-btn ${active ? 'text-slate-900 dark:text-slate-100' : ''}`}
                >
                  {active && (
                    <motion.span
                      layoutId="audienceTabPill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 bg-white dark:bg-slate-700 rounded-lg shadow-xs -z-10"
                    />
                  )}
                  {label}
                </button>
              )
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={audience}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="card p-6 sm:p-8"
          >
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-5">
            {current.items.map(item => (
              <li key={item} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
                <span className="w-5 h-5 rounded-full bg-primary-50 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Check size={12} strokeWidth={2.5} aria-hidden="true" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {audience === 'riders' ? 'Ready to travel? Pick your route in under a minute.' : 'Have a bike, auto, or car? Submit your details to start.'}
            </p>
            <Link to={current.to} className="btn btn-primary">
              {current.cta} <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}
