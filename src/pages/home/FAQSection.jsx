import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown } from 'lucide-react'

const FAQS = [
  { q: 'How do I book a ride?', a: 'Select your pickup and destination on the map, choose a vehicle, and confirm.' },
  { q: 'How is the fare calculated?', a: 'Base fare plus per-kilometre rate for the selected vehicle, shown upfront before you confirm.' },
  { q: 'How do shared rides work?', a: 'Enable Share ride for autos or cars to split the fare with other passengers.' },
  { q: 'How are drivers verified?', a: 'Drivers submit their licence, Aadhaar, and vehicle details for admin approval before taking rides.' },
  { q: 'What payment methods are supported?', a: 'UPI (PhonePe, GPay, Paytm), cards, net banking via Razorpay, and cash.' },
]

export default function FAQSection() {
  const [open, setOpen] = useState(null)
  return (
    <section className="section bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200/60 dark:border-slate-800">
      <div className="max-w-3xl mx-auto px-4">
        <p className="text-sm font-semibold text-primary-600 mb-1.5">FAQ</p>
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight mb-8">Common questions</h2>
        <div className="space-y-3">
          {FAQS.map(({ q, a }, i) => (
            <div key={q} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              <button
                type="button"
                onClick={() => setOpen(open === i ? null : i)}
                aria-expanded={open === i}
                className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left">
                <span className="font-medium text-slate-900 dark:text-white text-sm sm:text-base">{q}</span>
                <ChevronDown size={18} className={`text-slate-400 shrink-0 transition-transform duration-200 ${open === i ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 pb-4">
                      <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">{a}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
