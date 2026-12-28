import { useCallback, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Check } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { FARE_CONFIG, calculateFare } from '../../services/rideService'
import { calculateDistance, estimateDuration, formatDistance, formatDuration, reverseGeocode } from '../../utils/mapUtils'
import { VEHICLE_TYPES, seatsLabel } from '../../config/vehicles'
import MapView from '../../components/common/MapView'
import LocationInput from '../../components/common/LocationInput'
import VehicleImage from '../../components/common/VehicleImage'

const toPoint = (loc) => (loc && Number.isFinite(loc.lat) && Number.isFinite(loc.lng) ? { lat: loc.lat, lng: loc.lng } : null)

export default function HeroSection() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [pickup, setPickup] = useState('')
  const [pickupLoc, setPickupLoc] = useState(null)
  const [dest, setDest] = useState('')
  const [destLoc, setDestLoc] = useState(null)
  const [vehicle, setVehicle] = useState('auto')
  const [mapPickTarget, setMapPickTarget] = useState('pickup')
  const [routeInfo, setRouteInfo] = useState(null)

  const from = toPoint(pickupLoc)
  const to = toPoint(destLoc)

  const handleMapPick = useCallback(async (target, coords) => {
    const addr = await reverseGeocode(coords.lat, coords.lng)
    const shortName = addr.split(',').slice(0, 2).join(', ')
    if (target === 'pickup') {
      setPickup(shortName)
      setPickupLoc({ ...coords, name: shortName })
      setMapPickTarget('destination')
    } else {
      setDest(shortName)
      setDestLoc({ ...coords, name: shortName })
    }
  }, [])

  const route = useMemo(() => {
    if (!from || !to) return null
    const km = routeInfo?.distanceKm || Math.max(calculateDistance(from.lat, from.lng, to.lat, to.lng), 0.5)
    const byVehicle = Object.fromEntries(VEHICLE_TYPES.map(t => [t, {
      fare: calculateFare(km, t, false, 1),
      minutes: routeInfo?.durationMin && t === 'car' ? routeInfo.durationMin : estimateDuration(km, t),
    }]))
    return { km, byVehicle }
  }, [from?.lat, from?.lng, to?.lat, to?.lng, routeInfo]) // eslint-disable-line react-hooks/exhaustive-deps

  const cfg = FARE_CONFIG[vehicle]
  const goBook = (e) => {
    e?.preventDefault()
    if (!user) { navigate('/login'); return }
    navigate(`/book?vehicle=${vehicle}`, { state: { pickup, destination: dest, pickupLoc, destLoc } })
  }

  return (
    <section className="relative pt-16 bg-white dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800 overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(234,88,12,0.07),_transparent_55%)]" />
      <div className="container-wide relative py-12 md:py-16 lg:py-20">
        <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-10 lg:gap-14 items-center">

          {/* Left: headline, short description, simple form */}
          <div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.08]">
              Move smarter.<br />
              <span className="text-primary-600">Ride better.</span>
            </h1>
            <p className="mt-4 text-base text-slate-500 dark:text-slate-400 max-w-md">
              Book a bike, auto, or car with upfront fares and live route tracking.
            </p>

            <form onSubmit={goBook} className="mt-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-md p-4 sm:p-5 max-w-md">
              <div className="relative space-y-3">
                <LocationInput
                  value={pickup} label="Pickup location" placeholder="Enter pickup location"
                  leading={<span className="w-2.5 h-2.5 rounded-full bg-primary-600 ring-4 ring-primary-100 dark:ring-primary-900/40" />}
                  onChange={(t) => { setPickup(t); setPickupLoc(null) }}
                  onSelect={(loc) => { setPickupLoc(loc); setMapPickTarget('destination') }}
                />
                <LocationInput
                  value={dest} label="Destination" placeholder="Enter destination"
                  leading={<span className="w-2.5 h-2.5 rounded-sm bg-slate-900 dark:bg-white" />}
                  onChange={(t) => { setDest(t); setDestLoc(null) }}
                  onSelect={setDestLoc}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-lg w-full mt-4 shadow-sm">
                Find a Ride <ArrowRight size={16} aria-hidden="true" />
              </button>
            </form>
          </div>

          {/* Right: interactive map and vehicle choice */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-lg overflow-hidden">
            <div className="relative h-64 sm:h-80 lg:h-[360px]">
              <MapView
                pickup={from}
                destination={to}
                pickupLabel={pickup}
                destinationLabel={dest}
                interactive
                onMapClick={(coords) => handleMapPick(mapPickTarget, coords)}
                onPickupDrag={(coords) => handleMapPick('pickup', coords)}
                onDestinationDrag={(coords) => handleMapPick('destination', coords)}
                onRouteInfo={setRouteInfo}
              />

              <div className="absolute top-3 left-3 z-10 inline-flex items-center gap-1 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-xs p-1 text-xs">
                <button type="button" onClick={() => setMapPickTarget('pickup')}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${mapPickTarget === 'pickup' ? 'bg-primary-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
                  Pickup
                </button>
                <button type="button" onClick={() => setMapPickTarget('destination')}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${mapPickTarget === 'destination' ? 'bg-primary-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
                  Drop
                </button>
              </div>

              {route && (
                <div className="absolute top-3 right-3 z-10 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-xs px-3.5 py-2">
                  <p className="text-[11px] text-slate-500">{formatDistance(route.km)} · ~{formatDuration(route.byVehicle[vehicle].minutes)}</p>
                  <p className="text-lg font-bold text-primary-600 tabular-nums">
                    ₹{route.byVehicle[vehicle].fare} <span className="text-xs font-normal text-slate-500">{cfg.label}</span>
                  </p>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="grid grid-cols-3 gap-2.5" role="group" aria-label="Choose a vehicle">
                {VEHICLE_TYPES.map(type => {
                  const c = FARE_CONFIG[type]
                  const selected = vehicle === type
                  return (
                    <button key={type} type="button" onClick={() => setVehicle(type)} aria-pressed={selected}
                      className={`text-left rounded-xl border p-2.5 transition-all duration-150 ${
                        selected
                          ? 'border-primary-600 ring-1 ring-primary-600 bg-primary-50/70 dark:bg-primary-900/20 shadow-xs'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300 hover:bg-slate-50'
                      }`}>
                      <VehicleImage type={type} label={c.label} className="h-14 sm:h-16 rounded-lg mb-2" iconSize={26} />
                      <span className="flex items-center justify-between gap-1">
                        <span className="text-sm font-semibold text-slate-900 dark:text-white">{c.label}</span>
                        {selected && <Check size={14} className="text-primary-600 shrink-0" aria-label="Selected" />}
                      </span>
                      <span className="block text-[11px] text-slate-500">{seatsLabel(type)}</span>
                      <span className="block text-sm font-bold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                        {route ? `₹${route.byVehicle[type].fare}` : `From ₹${c.minFare}`}
                      </span>
                    </button>
                  )
                })}
              </div>
              <button type="button" onClick={goBook} className="btn btn-primary w-full mt-3">
                Book {cfg.label} <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}
