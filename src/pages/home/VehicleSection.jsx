import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Clock, Users } from 'lucide-react'
import { FARE_CONFIG, calculateFare } from '../../services/rideService'
import { estimateDuration, formatDuration } from '../../utils/mapUtils'
import { VEHICLE_TYPES, VEHICLE_META, seatsLabel } from '../../config/vehicles'
import VehicleImage from '../../components/common/VehicleImage'
import Reveal from '../../components/common/Reveal'

export default function VehicleSection() {
  const navigate = useNavigate()
  const [km, setKm] = useState(5)
  const [shared, setShared] = useState(false)

  return (
    <section className="section bg-stone-50 dark:bg-stone-900/60 border-y border-stone-200/60 dark:border-stone-800">
      <div className="container-wide">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <Reveal className="max-w-xl">
            <p className="text-sm font-semibold text-primary-600 mb-2">Interactive fare calculator</p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-stone-900 dark:text-white">
              Transparent pricing for every trip
            </h2>
            <p className="mt-3 text-stone-600 dark:text-stone-400">
              Slide the distance or toggle shared rides to preview exact fares before you book.
            </p>
          </Reveal>

          {/* Interactive controls */}
          <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200/80 dark:border-stone-800 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center gap-4 lg:min-w-[440px]">
            <div className="flex-1 min-w-[180px]">
              <div className="flex items-center justify-between text-xs font-medium mb-2">
                <span className="text-stone-500">Trip distance</span>
                <span className="text-stone-900 dark:text-white font-semibold tabular-nums">{km} km</span>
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

            <div className="tab-bar shrink-0" role="group" aria-label="Ride mode">
              <button
                type="button"
                onClick={() => setShared(false)}
                className={`tab-btn ${!shared ? 'tab-btn-active' : ''}`}
              >
                Solo
              </button>
              <button
                type="button"
                onClick={() => setShared(true)}
                className={`tab-btn inline-flex items-center gap-1.5 ${shared ? 'tab-btn-active' : ''}`}
              >
                <Users size={13} /> Shared
              </button>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {VEHICLE_TYPES.map((type, i) => {
            const cfg = FARE_CONFIG[type]
            const isShared = shared && type !== 'bike'
            const fare = calculateFare(km, type, isShared, isShared ? 2 : 1)
            const mins = estimateDuration(km, type)

            return (
              <Reveal as="article" key={type} delay={i * 70}
                className="card card-interactive overflow-hidden flex flex-col">
                <VehicleImage type={type} label={cfg.label} className="aspect-[16/10]" iconSize={52} />
                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-semibold text-stone-900 dark:text-white">{cfg.label}</h3>
                        {type === 'auto' && <span className="badge badge-brand">Popular</span>}
                      </div>
                      <span className="text-xs text-stone-500">{seatsLabel(type)}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-stone-900 dark:text-white tabular-nums">₹{fare}</p>
                      <p className="text-[11px] text-stone-500 inline-flex items-center gap-1">
                        <Clock size={11} /> ~{formatDuration(mins)}
                      </p>
                    </div>
                  </div>

                  <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
                    {shared && type === 'bike'
                      ? 'Solo ride only — shared mode applies to autos and cars.'
                      : VEHICLE_META[type].note}
                  </p>

                  <dl className="mt-4 text-xs divide-y divide-stone-100 dark:divide-stone-800 border-y border-stone-100 dark:border-stone-800">
                    {[
                      ['Base fare', `₹${cfg.base}`],
                      ['Per kilometre', `₹${cfg.perKm}/km`],
                      ['Minimum fare', `₹${cfg.minFare}`],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between py-2">
                        <dt className="text-stone-500">{k}</dt>
                        <dd className="font-semibold text-stone-800 dark:text-stone-200 tabular-nums">{v}</dd>
                      </div>
                    ))}
                  </dl>

                  <button
                    type="button"
                    onClick={() => navigate(`/book?vehicle=${type}`)}
                    className="btn btn-primary mt-5 w-full"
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
