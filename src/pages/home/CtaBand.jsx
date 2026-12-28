import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Reveal from '../../components/common/Reveal'

export default function CtaBand() {
  return (
    <section className="bg-primary-600">
      <Reveal className="container-wide py-12 md:py-16 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="max-w-xl">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">Book a ride or start driving</h2>
          <p className="mt-3 text-primary-100">Riders book from the browser. Drivers apply once and start after an admin approves them.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 shrink-0">
          <Link to="/book" className="btn btn-lg bg-white text-primary-700 hover:bg-stone-50 shadow-sm">Book a ride <ArrowRight size={16} aria-hidden="true" /></Link>
          <Link to="/become-driver" className="btn btn-lg border border-white/60 text-white hover:bg-white/10">Drive with us</Link>
        </div>
      </Reveal>
    </section>
  )
}
