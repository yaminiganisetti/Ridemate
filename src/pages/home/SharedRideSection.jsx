import { useState, useEffect } from 'react'
import { Users, Percent, Ban, ArrowRight, Loader } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { collection, query, where, limit, onSnapshot } from 'firebase/firestore'
import { db } from '../../firebase/config'
import VehicleIcon from '../../components/common/VehicleIcon'

export default function SharedRideSection() {
  const navigate = useNavigate()
  const [liveRides, setLiveRides] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const q = query(collection(db, 'sharedRides'), where('status', '==', 'open'), limit(3))
    const unsub = onSnapshot(q, snap => {
      setLiveRides(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      setLoading(false)
    }, () => setLoading(false))
    return () => unsub()
  }, [])

  return (
    <section className="section bg-stone-50 dark:bg-stone-900 overflow-hidden">
      <div className="container-wide">
        <div className="grid lg:grid-cols-2 gap-12 items-center">

          {/* Open shared rides, read live from Firestore */}
          <div className="bg-stone-50 dark:bg-stone-800 rounded-2xl border border-stone-200 dark:border-stone-700 p-6">
            <h3 className="font-semibold text-stone-900 dark:text-white mb-4 text-sm">Open shared rides</h3>
            {loading ? (
              <div className="flex items-center gap-2 text-stone-500 text-sm py-4">
                <Loader size={14} className="animate-spin" aria-hidden="true" /> Loading shared rides
              </div>
            ) : liveRides.length === 0 ? (
              <div className="bg-white dark:bg-stone-900 rounded-xl p-6 text-center border border-stone-200 dark:border-stone-700">
                <p className="text-stone-800 dark:text-stone-200 text-sm font-medium">No open shared rides right now</p>
                <p className="text-stone-500 text-xs mt-1">Turn on Share ride when you book an auto or car to start one.</p>
                <button type="button" onClick={() => navigate('/book?vehicle=auto')} className="btn btn-primary btn-sm mt-4">
                  Book a shared ride
                </button>
              </div>
            ) : liveRides.map(r => {
              const seats = (r.maxPassengers || 3) - (r.passengers?.length || 0)
              return (
                <div key={r.id} className="bg-white dark:bg-stone-900 rounded-xl p-4 mb-3 last:mb-0 flex items-center justify-between gap-3 border border-stone-200 dark:border-stone-700">
                  <div className="flex items-start gap-3 min-w-0">
                    <VehicleIcon type={r.vehicleType} size={20} className="text-primary-600 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-stone-800 dark:text-stone-100 truncate">{r.pickup} to {r.destination}</p>
                      <p className="text-xs text-stone-500 mt-0.5 capitalize">{r.vehicleType}, {seats} seat{seats !== 1 ? 's' : ''} left</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-stone-900 dark:text-white">{r.farePerPerson ? `₹${r.farePerPerson} per person` : 'N/A'}</p>
                    <button type="button" onClick={() => navigate(`/book?vehicle=${r.vehicleType || 'auto'}`)} className="text-xs font-medium text-primary-700 hover:text-primary-800 mt-1">
                      Join
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Explanation */}
          <div>
            <h2 className="text-3xl font-bold text-stone-900 dark:text-white tracking-tight mb-4">Share an auto or car ride</h2>
            <p className="text-stone-600 dark:text-stone-400 leading-relaxed mb-8">
              Turn on Share ride when you book an auto or car. The fare is divided between the passengers,
              and other riders can join while seats are open.
            </p>
            <div className="space-y-5 mb-8">
              {[
                { icon: Users, title: 'Split fare', desc: 'The fare is divided between passengers. The fare shown at booking assumes two passengers.' },
                { icon: Percent, title: '30% shared-ride surcharge', desc: 'A 30% surcharge is applied to the divided amount.' },
                { icon: Ban, title: 'Autos and cars only', desc: 'Shared rides are not available for bikes.' },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex items-start gap-4">
                  <span className="w-9 h-9 bg-primary-50 rounded-lg flex items-center justify-center shrink-0">
                    <Icon size={17} className="text-primary-600" aria-hidden="true" />
                  </span>
                  <div>
                    <h4 className="font-semibold text-stone-900 dark:text-white text-sm">{title}</h4>
                    <p className="text-stone-600 dark:text-stone-400 text-sm mt-0.5">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => navigate('/book?vehicle=auto')} className="btn btn-primary">
              Book a shared ride <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
