import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Reveal from '../../components/common/Reveal'

export default function CtaBand() {
  return (
    <section className="bg-stone-950 border-t border-stone-800">
      <Reveal className="container-wide py-14 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="max-w-xl">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white">Ready to ride or drive?</h2>
          <p className="mt-2 text-sm text-stone-400">Book from your browser or apply as a driver in minutes.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 shrink-0">
          <Link to="/book" className="btn btn-primary btn-lg">Book a ride <ArrowRight size={16} aria-hidden="true" /></Link>
          <Link to="/become-driver" className="btn btn-lg border border-stone-700 text-white hover:bg-stone-900">Drive with us</Link>
        </div>
      </Reveal>
    </section>
  )
}
