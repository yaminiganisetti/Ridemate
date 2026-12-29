import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { FARE_CONFIG } from '../../services/rideService'
import { VEHICLE_TYPES, VEHICLE_META, seatsLabel } from '../../config/vehicles'
import VehicleImage from '../../components/common/VehicleImage'

export default function VehicleSection() {
  const navigate = useNavigate()

  return (
    <section className="section bg-[#FAFAF9] dark:bg-neutral-950">
      <div className="container-wide">
        <div className="mb-8">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#171717] dark:text-white">
            Choose your vehicle
          </h2>
          <p className="mt-1.5 text-sm text-[#737373] dark:text-neutral-400">
            Select a ride that fits your trip.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {VEHICLE_TYPES.map(type => {
            const cfg = FARE_CONFIG[type]
            return (
              <article key={type} className="group card card-interactive overflow-hidden flex flex-col">
                <VehicleImage
                  type={type}
                  label={cfg.label}
                  className="aspect-[4/3] bg-stone-100 dark:bg-neutral-800"
                  iconSize={48}
                />

                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-lg font-semibold text-[#171717] dark:text-white">{cfg.label}</h3>
                    <span className="text-xs font-medium text-[#737373]">{seatsLabel(type)}</span>
                  </div>

                  <p className="mt-1.5 text-sm text-[#737373] dark:text-neutral-400 flex-1">
                    {VEHICLE_META[type].note}
                  </p>

                  <div className="mt-4 pt-4 border-t border-[#E7E5E4] dark:border-neutral-800 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-[11px] text-[#737373] block">Starting fare</span>
                      <span className="text-lg font-bold text-[#171717] dark:text-white tabular-nums">₹{cfg.minFare}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/book?vehicle=${type}`)}
                      className="btn btn-primary"
                    >
                      Book Now <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
