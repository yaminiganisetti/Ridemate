import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Navigation } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { FARE_CONFIG, calculateFare } from '../../services/rideService'
import { calculateDistance, estimateDuration, formatDistance, formatDuration, getCurrentLocation, reverseGeocode } from '../../utils/mapUtils'
import { VEHICLE_TYPES } from '../../config/vehicles'
import MapView from '../../components/common/MapView'
import LocationInput from '../../components/common/LocationInput'

const toPoint = (loc) => (loc && Number.isFinite(loc.lat) && Number.isFinite(loc.lng) ? { lat: loc.lat, lng: loc.lng } : null)

export default function HeroSection() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [pickup, setPickup] = useState('')
  const [pickupLoc, setPickupLoc] = useState(null)
  const [dest, setDest] = useState('')
  const [destLoc, setDestLoc] = useState(null)
  const [mapPickTarget, setMapPickTarget] = useState('pickup')
  const [routeInfo, setRouteInfo] = useState(null)
  const [locating, setLocating] = useState(false)

  const from = toPoint(pickupLoc)
  const to = toPoint(destLoc)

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
      // Ignore if geolocation permission is denied or unavailable
    } finally {
      setLocating(false)
    }
  }, [])

  useEffect(() => {
    detectCurrentLocation()
  }, [detectCurrentLocation])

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

  const goBook = (e) => {
    e?.preventDefault()
    if (!user) { navigate('/login'); return }
    navigate('/book', { state: { pickup, destination: dest, pickupLoc, destLoc } })
  }

  return (
    <section className="pt-16 bg-white dark:bg-neutral-950 border-b border-[#E7E5E4] dark:border-neutral-800">
      <div className="container-wide py-12 md:py-16 lg:py-20">
        <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-10 lg:gap-14 items-center">

          {/* Left: headline, supporting text, pickup & destination form */}
          <div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#171717] dark:text-white leading-[1.1]">
              Your next ride is just a tap away.
            </h1>
            <p className="mt-4 text-base text-[#737373] dark:text-neutral-400 max-w-md">
              Book your ride, choose your vehicle, and get moving.
            </p>

            <form onSubmit={goBook} className="mt-8 card p-4 sm:p-5 max-w-md">
              <div className="relative space-y-3">
                <span aria-hidden="true" className="absolute left-[18px] top-7 bottom-7 w-px bg-[#E7E5E4] dark:bg-neutral-700 z-10 pointer-events-none" />
                <LocationInput
                  value={pickup} label="Pickup location" placeholder="Enter pickup location"
                  leading={<span className="w-2.5 h-2.5 rounded-full bg-primary-500 ring-4 ring-primary-100 dark:ring-primary-900/40" />}
                  trailing={
                    <button
                      type="button"
                      onClick={detectCurrentLocation}
                      disabled={locating}
                      aria-label="Use current location"
                      title="Use current location"
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-[#737373] hover:text-primary-500 hover:bg-stone-100 dark:hover:bg-neutral-800 transition-colors"
                    >
                      <Navigation size={14} className={locating ? 'animate-spin text-primary-500' : ''} />
                    </button>
                  }
                  onChange={(t) => { setPickup(t); setPickupLoc(null) }}
                  onSelect={(loc) => { setPickupLoc(loc); setMapPickTarget('destination') }}
                />
                <LocationInput
                  value={dest} label="Destination" placeholder="Enter destination"
                  leading={<span className="w-2.5 h-2.5 rounded-sm bg-[#171717] dark:bg-white" />}
                  onChange={(t) => { setDest(t); setDestLoc(null) }}
                  onSelect={setDestLoc}
                />
              </div>

              <button type="submit" className="btn btn-primary btn-lg w-full mt-4">
                Find a Ride <ArrowRight size={16} aria-hidden="true" />
              </button>
            </form>
          </div>

          {/* Right: interactive map */}
          <div className="relative rounded-2xl border border-[#E7E5E4] dark:border-neutral-800 shadow-md overflow-hidden h-[320px] sm:h-[400px] lg:h-[460px] bg-stone-100 dark:bg-neutral-900">
            <MapView
              pickup={from}
              destination={to}
              pickupLabel={pickup}
              destinationLabel={dest}
              interactive
              padTop={60}
              padBottom={80}
              onMapClick={(coords) => handleMapPick(mapPickTarget, coords)}
              onPickupDrag={(coords) => handleMapPick('pickup', coords)}
              onDestinationDrag={(coords) => handleMapPick('destination', coords)}
              onRouteInfo={setRouteInfo}
            />

            <div className="absolute top-3.5 left-3.5 z-10 inline-flex items-center gap-1 bg-white/95 dark:bg-neutral-900/95 rounded-xl border border-[#E7E5E4] dark:border-neutral-700 shadow-xs p-1 text-xs">
              <button type="button" onClick={() => setMapPickTarget('pickup')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${mapPickTarget === 'pickup' ? 'bg-primary-500 text-white' : 'text-[#737373] dark:text-neutral-300 hover:bg-stone-100 dark:hover:bg-neutral-800'}`}>
                Pickup
              </button>
              <button type="button" onClick={() => setMapPickTarget('destination')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${mapPickTarget === 'destination' ? 'bg-primary-500 text-white' : 'text-[#737373] dark:text-neutral-300 hover:bg-stone-100 dark:hover:bg-neutral-800'}`}>
                Drop
              </button>
            </div>

            {route && (
              <div className="absolute bottom-3.5 left-3.5 z-10 bg-white/95 dark:bg-neutral-900/95 rounded-xl border border-[#E7E5E4] dark:border-neutral-700 shadow-sm px-3.5 py-2.5">
                <p className="text-xs text-[#737373]">{formatDistance(route.km)} · ~{formatDuration(route.byVehicle.auto.minutes)}</p>
                <p className="text-lg font-bold text-primary-600 tabular-nums mt-0.5">
                  From ₹{route.byVehicle.bike.fare}
                </p>
              </div>
            )}
          </div>

        </div>
      </div>
    </section>
  )
}
