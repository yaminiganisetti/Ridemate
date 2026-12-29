const STEPS = [
  { step: '01', title: 'Set your route', desc: 'Enter pickup and destination or tap the map.' },
  { step: '02', title: 'Pick a vehicle', desc: 'Choose Bike, Auto, or Car with upfront fares.' },
  { step: '03', title: 'Track & pay', desc: 'Follow your driver live and pay by UPI, card, or cash.' },
]

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-12 md:py-16 bg-white dark:bg-neutral-900/50 border-t border-[#E7E5E4] dark:border-neutral-800">
      <div className="container-wide">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-[#171717] dark:text-white mb-8">
          How RideMate works
        </h2>

        <ol className="grid md:grid-cols-3 gap-8">
          {STEPS.map(({ step, title, desc }) => (
            <li key={step} className="pt-4 border-t border-[#E7E5E4] dark:border-neutral-800">
              <span className="text-xs font-semibold text-primary-500">{step}</span>
              <h3 className="mt-1.5 text-base font-semibold text-[#171717] dark:text-white">{title}</h3>
              <p className="mt-1 text-sm text-[#737373] dark:text-neutral-400">{desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
