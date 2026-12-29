import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export default function CtaBand() {
  return (
    <section className="bg-[#171717] text-white">
      <div className="container-wide py-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Drive with RideMate</h2>
          <p className="mt-1 text-sm text-neutral-400">Apply once, get approved, and start accepting nearby rides.</p>
        </div>
        <Link to="/become-driver" className="btn btn-primary btn-lg self-start sm:self-auto shrink-0">
          Become a Driver <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
