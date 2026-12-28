import { Link } from 'react-router-dom'
import { Check, ArrowRight } from 'lucide-react'
import Reveal from '../../components/common/Reveal'

const RIDERS = [
  'See the fare before you confirm',
  'Choose a bike, auto or car',
  'Share an auto or car and split the fare',
  'Pay by UPI, card or net banking, or in cash',
  'Message your driver once they accept',
  'Find past rides and payments in your dashboard',
]
const DRIVERS = [
  'Apply once and get approved by an admin',
  'Go online or offline from your dashboard',
  'See pickup, destination, distance and fare before you accept',
  'See your earnings from completed rides',
  'See the ratings riders give you',
]

function Column({ title, items, to, cta, delay }) {
  return (
    <Reveal delay={delay} className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-6 sm:p-8 flex flex-col">
      <h3 className="text-xl font-semibold text-stone-900 dark:text-white">{title}</h3>
      <ul className="mt-5 space-y-3 flex-1">
        {items.map(t => (
          <li key={t} className="flex items-start gap-3 text-sm text-stone-700 dark:text-stone-300">
            <Check size={16} className="text-primary-600 shrink-0 mt-0.5" aria-hidden="true" /> {t}
          </li>
        ))}
      </ul>
      <Link to={to} className="btn btn-secondary mt-7 self-start">{cta} <ArrowRight size={14} aria-hidden="true" /></Link>
    </Reveal>
  )
}

export default function BenefitsSection() {
  return (
    <section className="section bg-orange-50 dark:bg-stone-950">
      <div className="container-wide">
        <Reveal className="max-w-2xl mb-10">
          <p className="text-sm font-semibold text-primary-700 mb-2">Benefits</p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-stone-900 dark:text-white">For riders and for drivers</h2>
        </Reveal>
        <div className="grid md:grid-cols-2 gap-6">
          <Column title="For riders" items={RIDERS} to="/book" cta="Book a ride" />
          <Column title="For drivers" items={DRIVERS} to="/become-driver" cta="Drive with us" delay={80} />
        </div>
      </div>
    </section>
  )
}
