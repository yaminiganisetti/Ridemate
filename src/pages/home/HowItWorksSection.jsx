import Reveal from '../../components/common/Reveal'

const STEPS = [
  { title: 'Set your route', desc: 'Enter a pickup and destination. Suggestions come from local places, in Tamil and English.' },
  { title: 'Choose a vehicle', desc: 'Pick a bike, auto or car and see the fare before you commit.' },
  { title: 'Confirm the ride', desc: 'Your request goes to drivers. When one accepts, you can message them.' },
  { title: 'Pay your way', desc: 'Pay with UPI, card or net banking, or in cash.' },
]

export default function HowItWorksSection() {
  return (
    <section className="section bg-white dark:bg-slate-950">
      <div className="container-wide">
        <Reveal className="max-w-2xl mb-12">
          <p className="text-sm font-semibold text-primary-700 mb-2">How RideMate works</p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">Four steps from request to ride</h2>
        </Reveal>
        <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10">
          {STEPS.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 80} className="relative border-t border-slate-200 dark:border-slate-700 pt-5">
              <span aria-hidden="true" className="absolute -top-px left-0 h-0.5 w-12 bg-primary-600" />
              <span className="text-sm font-semibold text-primary-700">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{s.desc}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
