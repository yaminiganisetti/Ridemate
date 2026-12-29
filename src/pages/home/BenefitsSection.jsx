import { MapPin, ShieldCheck, CreditCard, Users } from 'lucide-react'

const BENEFITS = [
  { icon: CreditCard, title: 'Upfront fares', desc: 'See the estimated fare before you confirm your ride.' },
  { icon: ShieldCheck, title: 'Verified drivers', desc: 'Drivers are reviewed and approved before accepting rides.' },
  { icon: MapPin, title: 'Local & Google Maps', desc: 'Accurate route visualization and local place search.' },
  { icon: Users, title: 'Shared rides', desc: 'Split fares on auto and car rides with other passengers.' },
]

export default function BenefitsSection() {
  return (
    <section className="section bg-[#FAFAF9] dark:bg-neutral-950">
      <div className="container-wide">
        <div className="mb-8">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#171717] dark:text-white">
            Why RideMate
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {BENEFITS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card p-5">
              <div className="w-9 h-9 rounded-[10px] bg-primary-50 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center mb-3.5">
                <Icon size={18} aria-hidden="true" />
              </div>
              <h3 className="text-sm font-semibold text-[#171717] dark:text-white">{title}</h3>
              <p className="mt-1 text-sm text-[#737373] dark:text-neutral-400">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
