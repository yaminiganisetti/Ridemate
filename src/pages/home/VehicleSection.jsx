import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Check, Clock, Users } from 'lucide-react'
import { FARE_CONFIG, calculateFare } from '../../services/rideService'
import { estimateDuration, formatDuration } from '../../utils/mapUtils'
import { VEHICLE_TYPES, VEHICLE_META, seatsLabel } from '../../config/vehicles'
import VehicleImage from '../../components/common/VehicleImage'
import Reveal from '../../components/common/Reveal'

export default function VehicleSection() {
  const navigate = useNavigate()
  const [km, setKm] = useState(5)
  const [shared, setShared] = useState(false)
  const [selected, setSelected] = useState('auto')

  return (
    <section className="section bg-stone-50 dark:bg-stone-900/60 border-y border-stone-200/60 dark:border-stone-800">
      <div className="container-wide">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <Reveal className="max-w-xl">
            <p className="text-sm font-semibold text-primary-600 mb-1.5">Pricing</p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-stone-900 dark:text-white">
              Transparent fares
            </h2>
          </Reveal>

          {/* Interactive controls */}
          <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200/80 dark:border-stone-800 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center gap-4 lg:min-w-[440px]">
            <div className="flex-1 min-w-[180px]">
              <div className="flex items-center justify-between text-xs font-medium mb-2">
                <span className="text-stone-500">Trip distance</span>
                <span className="text-primary-700 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30 px-2 py-0.5 rounded-md font-semibold tabular-nums">{km} km</span>
              </div>
              <input
                type="range"
                min={1}
                max={30}
                value={km}
                onChange={e => setKm(Number(e.target.value))}
                aria-label="Trip distance in kilometres"
                className="w-full accent-primary-600 cursor-pointer"
              />
            </div>

            <div className="tab-bar shrink-0 relative" role="group" aria-label="Ride mode">
              {[
                { val: false, label: 'Solo' },
                { val: true, label: 'Shared', icon: Users },
              ].map(({ val, label, icon: Icon }) => {
                const active = shared === val
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setShared(val)}
                    className={`relative z-10 tab-btn inline-flex items-center gap-1.5 ${active ? 'text-stone-900 dark:text-stone-100' : ''}`}
                  >
                    {active && (
                      <motion.span
                        layoutId="vehicleModePill"
                        transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                        className="absolute inset-0 bg-white dark:bg-stone-700 rounded-lg shadow-xs -z-10"
                      />
                    )}
                    {Icon && <Icon size={13} />} {label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {VEHICLE_TYPES.map((type, i) => {
            const cfg = FARE_CONFIG[type]
            const isShared = shared && type !== 'bike'
            const fare = calculateFare(km, type, isShared, isShared ? 2 : 1)
            const mins = estimateDuration(km, type)
            const isSelected = selected === type

            return (
              <Reveal as="article" key={type} delay={i * 70}
                onClick={() => setSelected(type)}
                className={`group card card-interactive overflow-hidden flex flex-col cursor-pointer ${
                  isSelected ? 'ring-2 ring-primary-600 border-primary-600/40 shadow-md' : ''
                }`}>
                <div className="relative">
                  <VehicleImage type={type} label={cfg.label} className="aspect-[16/10]" iconSize={52} />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 dark:bg-stone-900/90 backdrop-blur-sm border border-stone-200/70 dark:border-stone-700 text-[11px] font-medium text-stone-700 dark:text-stone-200 shadow-xs">
                    {seatsLabel(type)}
                  </span>
                  {isSelected && (
                    <span className="absolute top-3 right-3 w-6 h-6 rounded-full bg-primary-600 text-white flex items-center justify-center shadow-sm">
                      <Check size={13} strokeWidth={2.5} aria-label="Selected" />
                    </span>
                  )}
                </div>

                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold text-stone-900 dark:text-white">{cfg.label}</h3>
                      {type === 'auto' && <span className="badge badge-brand">Popular</span>}
                    </div>
                    <div className="text-right">
                      <motion.p
                        key={`${type}-${fare}`}
                        initial={{ opacity: 0.5, y: -3 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.18 }}
                        className="text-2xl font-bold text-stone-900 dark:text-white tabular-nums"
                      >
                        ₹{fare}
                      </motion.p>
                      <p className="text-[11px] text-stone-500 inline-flex items-center gap-1">
                        <Clock size={11} /> ~{formatDuration(mins)}
                      </p>
                    </div>
                  </div>

                  <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
                    {shared && type === 'bike'
                      ? 'Solo rides only.'
                      : VEHICLE_META[type].note}
                  </p>

                  <dl className="mt-4 text-xs divide-y divide-stone-100 dark:divide-stone-800 border-y border-stone-100 dark:border-stone-800">
                    {[
                      ['Base', `₹${cfg.base}`],
                      ['Rate', `₹${cfg.perKm}/km`],
                      ['Minimum', `₹${cfg.minFare}`],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between py-2">
                        <dt className="text-stone-500">{k}</dt>
                        <dd className="font-semibold text-stone-800 dark:text-stone-200 tabular-nums">{v}</dd>
                      </div>
                    ))}
                  </dl>

                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); navigate(`/book?vehicle=${type}`) }}
                    className={`btn mt-5 w-full ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
                  >
                    Book {/^[aeiou]/i.test(cfg.label) ? 'an' : 'a'} {cfg.label.toLowerCase()} <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
