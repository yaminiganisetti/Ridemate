import { MapPin, CreditCard, Users, ShieldCheck, Wallet, MessageSquare } from 'lucide-react'
import Reveal from '../../components/common/Reveal'

const FEATURES = [
  { icon: MapPin, title: 'Local place search', desc: 'Pickup and destination suggestions come from a built-in list of local places in Tamil and English, with OpenStreetMap as a fallback.' },
  { icon: CreditCard, title: 'Fare before you book', desc: 'The fare is calculated from the distance between your two points and the vehicle you choose, and shown before you confirm.' },
  { icon: Users, title: 'Shared rides', desc: 'Autos and cars can be shared. The fare is divided between the passengers.' },
  { icon: ShieldCheck, title: 'Driver approval', desc: 'Drivers submit their licence and vehicle details. An admin approves each application before the driver can accept rides.' },
  { icon: Wallet, title: 'Payment options', desc: 'Pay with PhonePe, Google Pay or Paytm, by card or net banking through Razorpay, or in cash.' },
  { icon: MessageSquare, title: 'Chat with your driver', desc: 'Once a driver accepts your ride, you can message them from the booking screen.' },
]

export default function FeaturesSection() {
  return (
    <section className="section bg-white dark:bg-stone-950">
      <div className="container-wide grid lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] gap-10 lg:gap-16">
        <Reveal className="lg:sticky lg:top-24 self-start">
          <p className="text-sm font-semibold text-primary-700 mb-2">Why RideMate</p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-stone-900 dark:text-white">What you can do with RideMate</h2>
          <p className="mt-4 text-stone-600 dark:text-stone-400 leading-relaxed">Built around local places, upfront fares and drivers who are checked before they take rides.</p>
        </Reveal>

        <dl className="divide-y divide-stone-200 dark:divide-stone-800 border-y border-stone-200 dark:border-stone-800">
          {FEATURES.map(({ icon: Icon, title, desc }, i) => (
            <Reveal key={title} delay={i * 50} className="flex gap-4 py-5">
              <span className="w-10 h-10 rounded-lg bg-primary-50 dark:bg-stone-800 text-primary-600 flex items-center justify-center shrink-0">
                <Icon size={19} aria-hidden="true" />
              </span>
              <div>
                <dt className="font-semibold text-stone-900 dark:text-white">{title}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-stone-600 dark:text-stone-400">{desc}</dd>
              </div>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  )
}
