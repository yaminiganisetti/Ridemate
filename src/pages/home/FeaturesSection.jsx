import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MapPin, CreditCard, ShieldCheck, MessageSquare, CheckCircle2, Users, Search, Send } from 'lucide-react'
import { searchLocal } from '../../utils/locationSearch'
import { calculateFare } from '../../services/rideService'
import Reveal from '../../components/common/Reveal'

function SearchDemo() {
  const [q, setQ] = useState('Nal')
  const results = searchLocal(q, 3)

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Type a place (e.g. Nalchangam, Chanding)…"
          className="input pl-9 text-sm"
        />
      </div>
      <div className="rounded-xl border border-slate-200/80 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden bg-white dark:bg-slate-900">
        {results.length > 0 ? results.map(item => (
          <div key={item.id} className="flex items-center justify-between px-3.5 py-2.5 text-sm">
            <div>
              <p className="font-medium text-slate-900 dark:text-white">{item.name}</p>
              <p className="text-xs text-slate-400">{[item.tamilName, item.district].filter(Boolean).join(' · ')}</p>
            </div>
            <span className="badge badge-slate">Local</span>
          </div>
        )) : (
          <p className="px-3.5 py-4 text-xs text-slate-400 text-center">Try typing "Nalchangam" or "Chanding"</p>
        )}
      </div>
    </div>
  )
}

function SplitFareDemo() {
  const [riders, setRiders] = useState(2)
  const fare = calculateFare(6, 'auto', riders > 1, riders)

  return (
    <div className="space-y-3">
      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
        <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
          <span>6 km Auto · {riders > 1 ? `Shared (${riders} riders)` : 'Solo'}</span>
          <span className="badge badge-brand inline-flex items-center gap-1"><Users size={11} /> {riders}x</span>
        </div>
        <p className="text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
          ₹{fare} <span className="text-xs font-normal text-slate-500">{riders > 1 ? 'per person' : 'total'}</span>
        </p>
        <div className="mt-3 flex items-center gap-1.5">
          {[1, 2, 3, 4].map(n => (
            <button
              key={n}
              type="button"
              onClick={() => setRiders(n)}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                riders === n
                  ? 'bg-primary-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100'
              }`}
            >
              {n} {n === 1 ? 'rider' : 'riders'}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        {['UPI / GPay', 'Card / NetBanking', 'Cash'].map(m => (
          <div key={m} className="px-2.5 py-2 rounded-xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-300">
            {m}
          </div>
        ))}
      </div>
    </div>
  )
}

function ChatDemo() {
  const [msgs, setMsgs] = useState([
    { from: 'driver', text: 'Near the main bus stand, arriving in 2 mins.' },
    { from: 'user', text: 'Great, waiting at the gate!' },
  ])
  const sendQuick = (text) => setMsgs(m => [...m.slice(-3), { from: 'user', text }])

  return (
    <div className="space-y-3">
      <div className="space-y-2 min-h-[108px]">
        {msgs.map((m, idx) => (
          <div key={idx} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`px-3.5 py-2 rounded-2xl text-xs max-w-[82%] ${
              m.from === 'user'
                ? 'rounded-tr-sm bg-primary-600 text-white'
                : 'rounded-tl-sm bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
            }`}>
              {m.text}
            </div>
          </div>
        ))}
      </div>
      <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap gap-1.5">
        {['I am outside', 'Call on arrival'].map(t => (
          <button
            key={t}
            type="button"
            onClick={() => sendQuick(t)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-primary-50 text-slate-700 hover:text-primary-700 dark:bg-slate-800 dark:text-slate-300 text-[11px] font-medium transition-colors"
          >
            <Send size={10} /> {t}
          </button>
        ))}
      </div>
    </div>
  )
}

const FEATURES = [
  {
    id: 'search',
    icon: MapPin,
    title: 'Local & Google Maps search',
    desc: 'Tamil and English place suggestions backed by Google Places.',
    render: () => <SearchDemo />,
  },
  {
    id: 'fare',
    icon: CreditCard,
    title: 'Upfront fare & split pricing',
    desc: 'Exact fares calculated upfront with solo or shared splits.',
    render: () => <SplitFareDemo />,
  },
  {
    id: 'safety',
    icon: ShieldCheck,
    title: 'Admin-approved drivers',
    desc: 'Licence, Aadhaar, and vehicle details reviewed before driving.',
    render: () => (
      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-600 text-white font-semibold flex items-center justify-center text-sm">R</div>
            <div>
              <p className="font-semibold text-sm text-slate-900 dark:text-white">Verified Driver</p>
              <p className="text-xs text-slate-500">Auto · TN 72 AB 1234</p>
            </div>
          </div>
          <span className="badge badge-green inline-flex items-center gap-1"><CheckCircle2 size={11} /> Approved</span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700">
            <span className="text-slate-400 block">Licence</span>
            <span className="font-medium text-slate-800 dark:text-slate-200">Verified by Admin</span>
          </div>
          <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700">
            <span className="text-slate-400 block">Identity</span>
            <span className="font-medium text-slate-800 dark:text-slate-200">Aadhaar Checked</span>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'chat',
    icon: MessageSquare,
    title: 'Live in-ride chat & tracking',
    desc: 'Message your driver directly and follow ride status live.',
    render: () => <ChatDemo />,
  },
]

export default function FeaturesSection() {
  const [activeId, setActiveId] = useState(FEATURES[0].id)
  const active = FEATURES.find(f => f.id === activeId) || FEATURES[0]

  return (
    <section className="section bg-white dark:bg-slate-950">
      <div className="container-wide">
        <Reveal className="max-w-2xl mb-10">
          <p className="text-sm font-semibold text-primary-600 mb-1.5">Platform</p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            Interactive ride experience
          </h2>
        </Reveal>

        <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-8 lg:gap-12 items-start">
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
                      ? 'bg-slate-50 dark:bg-slate-900 border-primary-600/40 ring-1 ring-primary-600/20 shadow-xs'
                      : 'bg-white dark:bg-slate-950 border-transparent hover:bg-slate-50/70 dark:hover:bg-slate-900/50'
                  }`}
                >
                  <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-primary-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}>
                    <Icon size={17} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white text-sm sm:text-base">{title}</h3>
                    <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">{desc}</p>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Interactive live preview panel */}
          <div className="lg:sticky lg:top-24 card p-6 sm:p-8 bg-grid-subtle dark:bg-slate-900 shadow-sm">
            <div className="flex items-center justify-between mb-5 pb-4 border-b border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              </div>
              <span className="text-[11px] font-medium text-slate-400">Interactive Demo</span>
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
                {active.render()}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
