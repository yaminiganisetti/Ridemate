import { MapPin, ShieldCheck, CreditCard, Users } from 'lucide-react'

const BENEFITS = [
  { icon: CreditCard, title: 'Upfront fares', desc: 'Know the fare before you confirm.' },
  { icon: ShieldCheck, title: 'Verified drivers', desc: 'Approved drivers for safer trips.' },
  { icon: MapPin, title: 'Google Maps', desc: 'Accurate routes and local search.' },
  { icon: Users, title: 'Shared rides', desc: 'Split fares on auto and car rides.' },
]

export default function BenefitsSection() {
  return (
    <section className="py-12 md:py-16 bg-[#FAFAF9] dark:bg-neutral-950 border-t border-[#E7E5E4] dark:border-neutral-800">
      <div className="container-wide">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-[#171717] dark:text-white mb-8">
          Why RideMate
        </h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {BENEFITS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary-50 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center shrink-0 mt-0.5">
                <Icon size={16} aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#171717] dark:text-white">{title}</h3>
                <p className="mt-0.5 text-sm text-[#737373] dark:text-neutral-400">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
