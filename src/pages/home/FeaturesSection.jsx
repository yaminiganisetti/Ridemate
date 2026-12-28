import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MapPin, CreditCard, ShieldCheck, MessageSquare, CheckCircle2, Users } from 'lucide-react'
import Reveal from '../../components/common/Reveal'

const FEATURES = [
  {
    id: 'search',
    icon: MapPin,
    title: 'Local & Google Maps search',
    desc: 'Instant suggestions from local places in Tamil and English, backed by Google Places and interactive map pinning.',
    preview: (
      <div className="space-y-3">
        <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200/80 dark:border-stone-700 text-sm text-stone-700 dark:text-stone-200">
          <MapPin size={15} className="text-primary-600 shrink-0" />
          <span>Nalchangam</span>
          <span className="ml-auto text-[11px] text-stone-400">Tamil &amp; English</span>
        </div>
        <div className="rounded-xl border border-stone-200/80 dark:border-stone-700 divide-y divide-stone-100 dark:divide-stone-800 overflow-hidden bg-white dark:bg-stone-900">
          {[
            { name: 'Nalchangam', sub: 'நல்சங்கம் · Tirunelveli', tag: 'Origin' },
            { name: 'Chanding', sub: 'சண்டிங் · Tirunelveli', tag: 'Local' },
            { name: 'Maria Singapuram', sub: 'மரிய சிங்கபுரம் · Tirunelveli', tag: 'Local' },
          ].map(item => (
            <div key={item.name} className="flex items-center justify-between px-3.5 py-2.5 text-sm">
              <div>
                <p className="font-medium text-stone-900 dark:text-white">{item.name}</p>
                <p className="text-xs text-stone-400">{item.sub}</p>
              </div>
              <span className="badge badge-slate">{item.tag}</span>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'fare',
    icon: CreditCard,
    title: 'Upfront fare & split pricing',
    desc: 'See the exact fare from your route distance and vehicle choice before you confirm, or split an auto or car ride.',
    preview: (
      <div className="space-y-3">
        <div className="p-4 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200/80 dark:border-stone-700">
          <div className="flex items-center justify-between text-xs text-stone-500 mb-1">
            <span>Auto · Shared (2 riders)</span>
            <span className="badge badge-brand inline-flex items-center gap-1"><Users size={11} /> Split</span>
          </div>
          <p className="text-3xl font-bold text-stone-900 dark:text-white tabular-nums">₹52 <span className="text-xs font-normal text-stone-500">per person</span></p>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          {['UPI / GPay', 'Card / NetBanking', 'Cash'].map(m => (
            <div key={m} className="px-2.5 py-2 rounded-xl border border-stone-200/80 dark:border-stone-700 bg-white dark:bg-stone-900 text-xs font-medium text-stone-700 dark:text-stone-300">
              {m}
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'safety',
    icon: ShieldCheck,
    title: 'Admin-approved drivers',
    desc: 'Every driver submits their licence photo, Aadhaar, and vehicle details for admin review before accepting any ride.',
    preview: (
      <div className="p-4 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200/80 dark:border-stone-700 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-600 text-white font-semibold flex items-center justify-center text-sm">R</div>
            <div>
              <p className="font-semibold text-sm text-stone-900 dark:text-white">Verified Driver</p>
              <p className="text-xs text-stone-500">Auto · TN 72 AB 1234</p>
            </div>
          </div>
          <span className="badge badge-green inline-flex items-center gap-1"><CheckCircle2 size={11} /> Approved</span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2.5 rounded-lg bg-white dark:bg-stone-900 border border-stone-200/70 dark:border-stone-700">
            <span className="text-stone-400 block">Licence</span>
            <span className="font-medium text-stone-800 dark:text-stone-200">Verified by Admin</span>
          </div>
          <div className="p-2.5 rounded-lg bg-white dark:bg-stone-900 border border-stone-200/70 dark:border-stone-700">
            <span className="text-stone-400 block">Identity</span>
            <span className="font-medium text-stone-800 dark:text-stone-200">Aadhaar Checked</span>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'chat',
    icon: MessageSquare,
    title: 'Live in-ride chat & tracking',
    desc: 'Once a driver accepts, message them directly from the booking screen and track your ride status in real time.',
    preview: (
      <div className="space-y-2.5">
        <div className="flex justify-start">
          <div className="px-3.5 py-2 rounded-2xl rounded-tl-sm bg-stone-100 dark:bg-stone-800 text-xs text-stone-800 dark:text-stone-200 max-w-[80%]">
            I am near the main bus stand, arriving in 2 mins.
          </div>
        </div>
        <div className="flex justify-end">
          <div className="px-3.5 py-2 rounded-2xl rounded-tr-sm bg-primary-600 text-xs text-white max-w-[80%]">
            Great, waiting at the gate!
          </div>
        </div>
        <div className="pt-1 flex items-center justify-between text-[11px] text-stone-400">
          <span>Status: Driver on the way</span>
          <span className="text-emerald-600 font-medium">● Live</span>
        </div>
      </div>
    ),
  },
]

export default function FeaturesSection() {
  const [activeId, setActiveId] = useState(FEATURES[0].id)
  const active = FEATURES.find(f => f.id === activeId) || FEATURES[0]

  return (
    <section className="section bg-white dark:bg-stone-950">
      <div className="container-wide">
        <Reveal className="max-w-2xl mb-10">
          <p className="text-sm font-semibold text-primary-600 mb-2">Platform capabilities</p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-stone-900 dark:text-white">
            Everything built for smooth local travel
          </h2>
        </Reveal>

        <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-8 lg:gap-12 items-start">
          {/* Interactive feature selector */}
          <div className="space-y-2" role="tablist" aria-label="Platform features">
            {FEATURES.map(({ id, icon: Icon, title, desc }) => {
              const isSelected = id === activeId
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveId(id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all duration-150 flex items-start gap-3.5 ${
                    isSelected
                      ? 'bg-stone-50 dark:bg-stone-900 border-primary-600/40 ring-1 ring-primary-600/20 shadow-xs'
                      : 'bg-white dark:bg-stone-950 border-transparent hover:bg-stone-50/70 dark:hover:bg-stone-900/50'
                  }`}
                >
                  <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-primary-600 text-white'
                      : 'bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400'
                  }`}>
                    <Icon size={17} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-semibold text-stone-900 dark:text-white text-sm sm:text-base">{title}</h3>
                    <p className="mt-1 text-sm text-stone-600 dark:text-stone-400 leading-relaxed">{desc}</p>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Live preview panel */}
          <div className="lg:sticky lg:top-24 card p-6 sm:p-8 bg-grid-subtle dark:bg-stone-900">
            <div className="flex items-center justify-between mb-5 pb-4 border-b border-stone-200/80 dark:border-stone-800">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-stone-300 dark:bg-stone-700" />
                <span className="w-2.5 h-2.5 rounded-full bg-stone-300 dark:bg-stone-700" />
                <span className="w-2.5 h-2.5 rounded-full bg-stone-300 dark:bg-stone-700" />
              </div>
              <span className="text-xs font-medium text-stone-400">RideMate Preview</span>
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-primary-600 mb-3">{active.title}</p>
                {active.preview}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
