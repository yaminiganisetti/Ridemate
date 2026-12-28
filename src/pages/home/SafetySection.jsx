import { Link } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import Reveal from '../../components/common/Reveal'

const STEPS = [
  { title: 'Driver applies', desc: 'Name, phone number, licence number, a photo of the licence, Aadhaar number and vehicle details.' },
  { title: 'Admin reviews', desc: 'An admin looks at each application and approves or rejects it.' },
  { title: 'Approved drivers accept rides', desc: 'Drivers who are not approved cannot take ride requests.' },
  { title: 'You see who is coming', desc: 'Once a driver accepts, you see their name, vehicle and rating.' },
]

export default function SafetySection() {
  return (
    <section className="section bg-slate-900 text-white">
      <div className="container-wide grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
        <Reveal>
          <p className="text-sm font-semibold text-primary-400 mb-2">Safety and driver verification</p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Drivers are reviewed before they drive</h2>
          <p className="mt-4 text-slate-300 leading-relaxed max-w-lg">
            RideMate checks the details drivers submit and an admin approves each one. Check the driver's name and vehicle in the app before you get in.
          </p>
          <p className="mt-6 flex items-start gap-3 text-sm text-slate-300 max-w-lg">
            <ShieldCheck size={18} className="text-primary-400 shrink-0 mt-0.5" aria-hidden="true" />
            In an emergency, call 112 first. Read how we handle your information in the{' '}
            <Link to="/privacy" className="text-white underline underline-offset-2 hover:text-primary-300">Privacy Policy</Link>.
          </p>
        </Reveal>

        <ol className="space-y-0">
          {STEPS.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 80} className="relative flex gap-4 pb-8 last:pb-0">
              {i < STEPS.length - 1 && <span aria-hidden="true" className="absolute left-4 top-9 bottom-0 w-px bg-slate-700" />}
              <span className="w-8 h-8 rounded-full bg-primary-600 text-white text-sm font-semibold flex items-center justify-center shrink-0">{i + 1}</span>
              <div>
                <h3 className="font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm text-slate-400 leading-relaxed">{s.desc}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
