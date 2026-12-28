import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Clock, Users } from 'lucide-react'
import { FARE_CONFIG, calculateFare } from '../../services/rideService'
import { estimateDuration, formatDuration } from '../../utils/mapUtils'
import { VEHICLE_TYPES, seatsLabel } from '../../config/vehicles'
import VehicleImage from '../../components/common/VehicleImage'

export default function VehicleSection() {
  const navigate = useNavigate()
  const [km, setKm] = useState(5)
  const [shared, setShared] = useState(false)

  return (
    <section className="section bg-slate-50/70 dark:bg-slate-950">
      <div className="container-wide">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-9">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Choose your ride
            </h2>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              Preview fares by distance and ride type.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-3.5 flex flex-col sm:flex-row sm:items-center gap-4 md:min-w-[420px]">
            <div className="flex-1 min-w-[160px]">
              <div className="flex items-center justify-between text-xs font-medium mb-1.5">
                <span className="text-slate-500">Distance</span>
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
          {VEHICLE_TYPES.map(type => {
            const cfg = FARE_CONFIG[type]
            const isShared = shared && type !== 'bike'
            const fare = calculateFare(km, type, isShared, isShared ? 2 : 1)
            const mins = estimateDuration(km, type)

            return (
              <article key={type} className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:border-primary-200 dark:hover:border-slate-700 overflow-hidden flex flex-col">
                <div className="relative">
                  <VehicleImage type={type} label={cfg.label} className="aspect-[4/3] bg-gradient-to-b from-orange-50/40 via-slate-50 to-white dark:from-slate-800 dark:to-slate-900" iconSize={48} />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-700 text-[11px] font-medium text-slate-700 dark:text-slate-200 shadow-xs">
                    {seatsLabel(type)}
                  </span>
                </div>

                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{cfg.label}</h3>
                      {type === 'auto' && <span className="badge badge-brand">Popular</span>}
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-primary-600 dark:text-primary-400 tabular-nums">₹{fare}</p>
                      <p className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                        <Clock size={11} /> ~{formatDuration(mins)}
                      </p>
                    </div>
                  </div>

                  <dl className="mt-4 text-xs divide-y divide-slate-100 dark:divide-slate-800 border-y border-slate-100 dark:border-slate-800">
                    {[
                      ['Base fare', `₹${cfg.base}`],
                      ['Rate', `₹${cfg.perKm}/km`],
                      ['Minimum', `₹${cfg.minFare}`],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between py-2">
                        <dt className="text-slate-500">{k}</dt>
                        <dd className="font-medium text-slate-800 dark:text-slate-200 tabular-nums">{v}</dd>
                      </div>
                    ))}
                  </dl>

                  <button
                    type="button"
                    onClick={() => navigate(`/book?vehicle=${type}`)}
                    className="btn btn-primary mt-5 w-full"
                  >
                    Book {cfg.label} <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
