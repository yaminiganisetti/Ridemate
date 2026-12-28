import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { FARE_CONFIG } from '../../services/rideService'
import { VEHICLE_TYPES, VEHICLE_META, seatsLabel } from '../../config/vehicles'
import VehicleImage from '../../components/common/VehicleImage'
import Reveal from '../../components/common/Reveal'

export default function VehicleSection() {
  const navigate = useNavigate()

  return (
    <section className="section bg-stone-50 dark:bg-stone-900">
      <div className="container-wide">
        <Reveal className="max-w-2xl mb-10">
          <p className="text-sm font-semibold text-primary-700 mb-2">Choose your ride</p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-stone-900 dark:text-white">Vehicles and fares</h2>
          <p className="mt-3 text-stone-600 dark:text-stone-400">Each fare is a base amount plus a per-kilometre rate, with a minimum fare for the vehicle.</p>
        </Reveal>

        <div className="grid md:grid-cols-3 gap-6">
          {VEHICLE_TYPES.map((type, i) => {
            const cfg = FARE_CONFIG[type]
            return (
              <Reveal as="article" key={type} delay={i * 80}
                className="group bg-white dark:bg-stone-800 rounded-2xl border border-stone-200 dark:border-stone-700 overflow-hidden flex flex-col hover:shadow-lg hover:-translate-y-0.5">
                <VehicleImage type={type} label={cfg.label} className="aspect-[4/3]" iconSize={56} />
                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-xl font-semibold text-stone-900 dark:text-white">{cfg.label}</h3>
                    <span className="text-xs font-medium text-stone-500">{seatsLabel(type)}</span>
                  </div>
                  <p className="mt-1.5 text-sm text-stone-600 dark:text-stone-400">{VEHICLE_META[type].note}</p>
                  <dl className="mt-4 text-sm divide-y divide-stone-100 dark:divide-stone-700 border-y border-stone-100 dark:border-stone-700">
                    {[['Base fare', cfg.base], ['Per kilometre', cfg.perKm], ['Minimum fare', cfg.minFare]].map(([k, v]) => (
                      <div key={k} className="flex justify-between py-2">
                        <dt className="text-stone-500">{k}</dt>
                        <dd className="font-semibold text-stone-900 dark:text-white">₹{v}</dd>
                      </div>
                    ))}
                  </dl>
                  <button type="button" onClick={() => navigate(`/book?vehicle=${type}`)} className="btn btn-primary mt-5 w-full">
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
