import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Check, Navigation } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { FARE_CONFIG, calculateFare } from '../../services/rideService'
import { calculateDistance, estimateDuration, formatDistance, formatDuration, getCurrentLocation, reverseGeocode } from '../../utils/mapUtils'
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
  const [locating, setLocating] = useState(false)

  const detectCurrentLocation = useCallback(async () => {
    setLocating(true)
    try {
      const coords = await getCurrentLocation()
      const addr = await reverseGeocode(coords.lat, coords.lng)
      const shortName = addr.split(',').slice(0, 2).join(', ')
      setPickup(shortName)
      setPickupLoc({ ...coords, name: shortName })
      setMapPickTarget('destination')
    } catch {
      // Silently ignore if browser geolocation is denied or unavailable
    } finally {
      setLocating(false)
    }
  }, [])

  useEffect(() => {
    detectCurrentLocation()
  }, [detectCurrentLocation])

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
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(234,88,12,0.08),_transparent_55%)]" />
      <div className="container-wide relative py-10 md:py-14 lg:py-16">
        <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-8 lg:gap-12 items-center">

          {/* Left: headline, booking card + vehicle selector */}
          <div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.08]">
              Move smarter.<br />
              <span className="text-primary-600">Ride better.</span>
            </h1>
            <p className="mt-3.5 text-base text-slate-500 dark:text-slate-400 max-w-md">
              Book a bike, auto, or car with upfront fares and live route tracking.
            </p>

            <form onSubmit={goBook} className="mt-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-lg p-4 sm:p-5 max-w-lg">
              <div className="relative space-y-3">
                <span aria-hidden="true" className="absolute left-[18px] top-7 bottom-7 w-px bg-slate-200 dark:bg-slate-700 z-10 pointer-events-none" />
                <LocationInput
                  value={pickup} label="Pickup location" placeholder="Enter pickup location"
                  leading={<span className="w-2.5 h-2.5 rounded-full bg-primary-600 ring-4 ring-primary-100 dark:ring-primary-900/40" />}
                  trailing={
                    <button
                      type="button"
                      onClick={detectCurrentLocation}
                      disabled={locating}
                      aria-label="Use current location"
                      title="Use current location"
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-primary-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <Navigation size={14} className={locating ? 'animate-spin text-primary-600' : ''} />
                    </button>
                  }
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

              <div className="grid grid-cols-3 gap-2.5 mt-4" role="group" aria-label="Choose a vehicle">
                {VEHICLE_TYPES.map(type => {
                  const c = FARE_CONFIG[type]
                  const selected = vehicle === type
                  return (
                    <button key={type} type="button" onClick={() => setVehicle(type)} aria-pressed={selected}
                      className={`text-left rounded-xl border p-2 transition-all duration-150 ${
                        selected
                          ? 'border-primary-600 ring-1 ring-primary-600 bg-primary-50/70 dark:bg-primary-900/20 shadow-xs'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300 hover:bg-slate-50'
                      }`}>
                      <VehicleImage type={type} label={c.label} className="h-12 sm:h-14 rounded-lg mb-1.5" iconSize={22} />
                      <span className="flex items-center justify-between gap-1">
                        <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">{c.label}</span>
                        {selected && <Check size={13} className="text-primary-600 shrink-0" aria-label="Selected" />}
                      </span>
                      <span className="block text-[11px] text-slate-500">{seatsLabel(type)}</span>
                      <span className="block text-xs sm:text-sm font-bold text-primary-600 dark:text-primary-400 mt-0.5 tabular-nums">
                        {route ? `₹${route.byVehicle[type].fare}` : `From ₹${c.minFare}`}
                      </span>
                    </button>
                  )
                })}
              </div>

              <button type="submit" className="btn btn-primary btn-lg w-full mt-4 shadow-sm">
                Find a {cfg.label} <ArrowRight size={16} aria-hidden="true" />
              </button>
            </form>
          </div>

          {/* Right: full-bleed interactive map centerpiece */}
          <div className="relative rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xl overflow-hidden h-[340px] sm:h-[420px] lg:h-[500px] bg-slate-100 dark:bg-slate-900">
            <MapView
              pickup={from}
              destination={to}
              pickupLabel={pickup}
              destinationLabel={dest}
              interactive
              padTop={64}
              padBottom={88}
              onMapClick={(coords) => handleMapPick(mapPickTarget, coords)}
              onPickupDrag={(coords) => handleMapPick('pickup', coords)}
              onDestinationDrag={(coords) => handleMapPick('destination', coords)}
              onRouteInfo={setRouteInfo}
            />

            <div className="absolute top-4 left-4 z-10 inline-flex items-center gap-1 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-xl border border-slate-200/90 dark:border-slate-700 shadow-sm p-1 text-xs">
              <button type="button" onClick={() => setMapPickTarget('pickup')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${mapPickTarget === 'pickup' ? 'bg-primary-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
                Set Pickup
              </button>
              <button type="button" onClick={() => setMapPickTarget('destination')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${mapPickTarget === 'destination' ? 'bg-primary-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
                Set Drop
              </button>
            </div>

            {route && (
              <div className="absolute bottom-4 left-4 z-10 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl border border-slate-200/90 dark:border-slate-700 shadow-md px-4 py-3">
                <p className="text-xs text-slate-500">{formatDistance(route.km)} · ~{formatDuration(route.byVehicle[vehicle].minutes)}</p>
                <p className="text-xl font-bold text-primary-600 tabular-nums mt-0.5">
                  ₹{route.byVehicle[vehicle].fare} <span className="text-xs font-medium text-slate-500">{cfg.label}</span>
                </p>
              </div>
            )}
          </div>

        </div>
      </div>
    </section>
  )
}
