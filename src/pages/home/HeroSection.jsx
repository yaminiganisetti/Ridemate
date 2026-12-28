import { useCallback, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Check, Sparkles, Users } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { FARE_CONFIG, calculateFare } from '../../services/rideService'
import { calculateDistance, estimateDuration, formatDistance, formatDuration, reverseGeocode } from '../../utils/mapUtils'
import { VEHICLE_TYPES, seatsLabel } from '../../config/vehicles'
import locations from '../../data/locations.json'
import MapView from '../../components/common/MapView'
import LocationInput from '../../components/common/LocationInput'
import VehicleImage from '../../components/common/VehicleImage'

const PRESET_ROUTES = [
  locations[0] && locations[1] ? { label: `${locations[0].name} → ${locations[1].name}`, from: locations[0], to: locations[1] } : null,
  locations[0] && locations[2] ? { label: `${locations[0].name} → ${locations[2].name}`, from: locations[0], to: locations[2] } : null,
].filter(Boolean)

const toPoint = (loc) => (loc && Number.isFinite(loc.lat) && Number.isFinite(loc.lng) ? { lat: loc.lat, lng: loc.lng } : null)

export default function HeroSection() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [pickup, setPickup] = useState('')
  const [pickupLoc, setPickupLoc] = useState(null)
  const [dest, setDest] = useState('')
  const [destLoc, setDestLoc] = useState(null)
  const [vehicle, setVehicle] = useState('auto')
  const [shared, setShared] = useState(false)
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

  // Distance, duration and fare, preferring Google driving route when available.
  const route = useMemo(() => {
    if (!from || !to) return null
    const km = routeInfo?.distanceKm || Math.max(calculateDistance(from.lat, from.lng, to.lat, to.lng), 0.5)
    const byVehicle = Object.fromEntries(VEHICLE_TYPES.map(t => {
      const isShared = shared && t !== 'bike'
      return [t, {
        fare: calculateFare(km, t, isShared, isShared ? 2 : 1),
        minutes: routeInfo?.durationMin && t === 'car' ? routeInfo.durationMin : estimateDuration(km, t),
      }]
    }))
    return { km, byVehicle, isDriving: Boolean(routeInfo) }
  }, [from?.lat, from?.lng, to?.lat, to?.lng, routeInfo, shared]) // eslint-disable-line react-hooks/exhaustive-deps

  const cfg = FARE_CONFIG[vehicle]
  const goBook = (e) => {
    e?.preventDefault()
    if (!user) { navigate('/login'); return }
    navigate(`/book?vehicle=${vehicle}`, { state: { pickup, destination: dest, pickupLoc, destLoc } })
  }

  const applyPreset = (preset) => {
    setPickup(preset.from.name)
    setPickupLoc(preset.from)
    setDest(preset.to.name)
    setDestLoc(preset.to)
  }

  return (
    <section className="relative pt-16 bg-white dark:bg-stone-950 overflow-hidden">
      <div aria-hidden="true" className="hidden lg:block absolute inset-y-0 right-0 w-[50%] bg-stone-50/90 bg-grid-subtle dark:bg-stone-900/70 border-l border-stone-200/60 dark:border-stone-800" />
      <div className="container-wide relative py-12 md:py-16 lg:py-20">
        <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-10 lg:gap-14 items-center">

          {/* Left: message and booking form */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-50 dark:bg-primary-900/30 border border-primary-200/60 dark:border-primary-800 text-xs font-medium text-primary-700 dark:text-primary-300 mb-5">
              <Sparkles size={12} className="text-primary-600" aria-hidden="true" />
              Upfront fares · Google Maps routing
            </div>
            <h1 className="text-[40px] leading-[1.05] sm:text-5xl lg:text-[54px] font-bold tracking-tight text-stone-900 dark:text-white">
              Move smarter.<br />
              <span className="text-primary-600">Ride better.</span>
            </h1>
            <p className="mt-4 text-base sm:text-lg text-stone-600 dark:text-stone-400 max-w-md">
              Upfront fares for bike, auto, and car rides.
            </p>

            <form onSubmit={goBook} className="mt-7 bg-white dark:bg-stone-900 rounded-2xl border border-stone-200/80 dark:border-stone-700 shadow-sm p-4 max-w-md">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Quick book</span>
                <div className="inline-flex p-0.5 rounded-lg bg-stone-100 dark:bg-stone-800 text-xs">
                  <button type="button" onClick={() => setShared(false)}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors ${!shared ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-white shadow-xs' : 'text-stone-500'}`}>
                    Solo
                  </button>
                  <button type="button" onClick={() => setShared(true)}
                    className={`px-2.5 py-1 rounded-md font-medium inline-flex items-center gap-1 transition-colors ${shared ? 'bg-white dark:bg-stone-700 text-primary-700 dark:text-primary-300 shadow-xs' : 'text-stone-500'}`}>
                    <Users size={11} /> Shared
                  </button>
                </div>
              </div>
              <div className="space-y-3">
                <LocationInput
                  value={pickup} label="Pickup location" placeholder="Pickup location"
                  leading={<span className="w-2.5 h-2.5 rounded-full bg-green-600" />}
                  onChange={(t) => { setPickup(t); setPickupLoc(null) }} onSelect={(loc) => { setPickupLoc(loc); setMapPickTarget('destination') }} />
                <LocationInput
                  value={dest} label="Destination" placeholder="Where are you going?"
                  leading={<span className="w-2.5 h-2.5 rounded-sm bg-primary-600" />}
                  onChange={(t) => { setDest(t); setDestLoc(null) }} onSelect={setDestLoc} />
              </div>
              <button type="submit" className="btn btn-primary btn-lg w-full mt-4">
                Find a ride <ArrowRight size={16} aria-hidden="true" />
              </button>
              {PRESET_ROUTES.length > 0 && (
                <div className="mt-3 pt-3 border-t border-stone-100 dark:border-stone-800 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-medium text-stone-400 mr-1">Try:</span>
                  {PRESET_ROUTES.map(p => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => applyPreset(p)}
                      className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-stone-100 hover:bg-primary-50 text-stone-600 hover:text-primary-700 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700 transition-colors"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              )}
            </form>

            <div className="mt-6 flex items-center gap-6 text-xs text-stone-500 dark:text-stone-400">
              <span><strong className="text-stone-900 dark:text-white font-semibold">3</strong> vehicle types</span>
              <span className="w-1 h-1 rounded-full bg-stone-300 dark:bg-stone-700" />
              <span><strong className="text-stone-900 dark:text-white font-semibold">Upfront</strong> fares</span>
              <span className="w-1 h-1 rounded-full bg-stone-300 dark:bg-stone-700" />
              <span><strong className="text-stone-900 dark:text-white font-semibold">UPI</strong> &amp; card ready</span>
            </div>
          </motion.div>

          {/* Right: live map, estimate and vehicle choice */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: 'easeOut' }}
            className="relative"
          >
            <div aria-hidden="true" className="absolute -inset-4 bg-gradient-to-tr from-primary-500/10 via-amber-500/5 to-transparent rounded-3xl blur-2xl pointer-events-none" />
            <div className="relative rounded-2xl border border-stone-200/80 dark:border-stone-700 bg-white dark:bg-stone-900 shadow-lg overflow-hidden">
              <div className="relative h-64 sm:h-80 lg:h-[380px]">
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
                <div className="absolute top-3 left-3 z-10 inline-flex items-center gap-1 bg-white/95 backdrop-blur-sm rounded-xl border border-stone-200/80 shadow-sm p-1 text-xs">
                  <button type="button" onClick={() => setMapPickTarget('pickup')}
                    className={`px-2 py-1 rounded-lg font-medium transition-colors ${mapPickTarget === 'pickup' ? 'bg-primary-600 text-white' : 'text-stone-600 hover:bg-stone-100'}`}>
                    Pickup
                  </button>
                  <button type="button" onClick={() => setMapPickTarget('destination')}
                    className={`px-2 py-1 rounded-lg font-medium transition-colors ${mapPickTarget === 'destination' ? 'bg-primary-600 text-white' : 'text-stone-600 hover:bg-stone-100'}`}>
                    Drop
                  </button>
                </div>
                <div className="absolute top-3 right-3 z-10 max-w-[72%] sm:max-w-[250px] bg-white/95 backdrop-blur-sm rounded-xl border border-stone-200/80 shadow-sm px-3.5 py-2.5">
                  {route ? (
                    <>
                      <p className="text-[11px] text-stone-500">{formatDistance(route.km)} · ~{formatDuration(route.byVehicle[vehicle].minutes)}</p>
                      <p className="mt-0.5 text-xl font-bold text-primary-700 tabular-nums">
                        ₹{route.byVehicle[vehicle].fare} <span className="text-xs font-normal text-stone-500">{cfg.label}</span>
                      </p>
                    </>
                  ) : (
                    <p className="text-xs text-stone-600">Click map or enter route</p>
                  )}
                </div>
              </div>

              <div className="p-4 border-t border-stone-200/80 dark:border-stone-700">
                <div className="grid grid-cols-3 gap-2.5" role="group" aria-label="Choose a vehicle">
                  {VEHICLE_TYPES.map(type => {
                    const c = FARE_CONFIG[type]
                    const selected = vehicle === type
                    return (
                      <button key={type} type="button" onClick={() => setVehicle(type)} aria-pressed={selected}
                        className={`relative text-left rounded-xl border p-2.5 transition-all duration-150 ${selected ? 'border-primary-600 ring-1 ring-primary-600 bg-primary-50/40' : 'border-stone-200 bg-white hover:border-stone-300 hover:bg-stone-50'}`}>
                        <VehicleImage type={type} label={c.label} className="h-14 sm:h-16 rounded-lg mb-2" iconSize={26} />
                        <span className="flex items-center justify-between gap-1">
                          <span className="text-sm font-semibold text-stone-900">{c.label}</span>
                          {selected && <Check size={14} className="text-primary-600 shrink-0" aria-label="Selected" />}
                        </span>
                        <span className="block text-[11px] text-stone-500">{seatsLabel(type)}</span>
                        <span className="block text-sm font-bold text-stone-900 mt-1">
                          {route ? `₹${route.byVehicle[type].fare}` : `From ₹${c.minFare}`}
                        </span>
                      </button>
                    )
                  })}
                </div>
                <button type="button" onClick={goBook} className="btn btn-primary w-full mt-3">
                  Book {cfg.label.toLowerCase()} <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
