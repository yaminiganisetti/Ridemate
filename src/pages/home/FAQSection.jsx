import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

const FAQS = [
  { q: 'How do I book a ride?', a: 'Enter your pickup and destination, choose bike, auto or car, and select Find rides. You will see the distance and fare. Confirm to send the request to drivers. You need to be signed in to confirm a booking.' },
  { q: 'How is the fare calculated?', a: 'The fare is a base fare plus a per-kilometre rate for the vehicle you choose, with a minimum fare. Distance is measured in a straight line between the two points you select, so it can differ from the distance actually driven.' },
  { q: 'How do shared rides work?', a: 'For autos and cars you can turn on Share ride. The fare is divided between the passengers and a 30% shared-ride surcharge applies to the divided amount. The fare shown at booking assumes two passengers. You can also join an open shared ride from the booking page. Shared rides are not available for bikes.' },
  { q: 'How are drivers approved?', a: 'Drivers submit their licence number, a photo of their licence, their Aadhaar number and their vehicle details when they register. An admin reviews each application before the driver can accept rides.' },
  { q: 'What payment methods can I use?', a: 'PhonePe, Google Pay and Paytm through UPI, card or net banking through Razorpay, and cash. You choose after a driver accepts your ride.' },
]

export default function FAQSection() {
  const [open, setOpen] = useState(null)
  return (
    <section className="section bg-stone-50 dark:bg-stone-950">
      <div className="max-w-3xl mx-auto px-4">
        <h2 className="text-3xl font-bold text-stone-900 dark:text-white tracking-tight mb-8">Frequently asked questions</h2>
        <div className="space-y-3">
          {FAQS.map(({ q, a }, i) => (
            <div key={q} className="bg-white dark:bg-stone-900 rounded-xl border border-stone-200 dark:border-stone-800 overflow-hidden">
              <button
                type="button"
                onClick={() => setOpen(open === i ? null : i)}
                aria-expanded={open === i}
                className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left">
                <span className="font-medium text-stone-900 dark:text-white text-sm sm:text-base">{q}</span>
                <ChevronDown size={18} className={`text-stone-400 shrink-0 transition-transform duration-200 ${open === i ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
              {open === i && (
                <div className="px-5 pb-4">
                  <p className="text-stone-600 dark:text-stone-400 text-sm leading-relaxed">{a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
