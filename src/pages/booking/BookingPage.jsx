import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { MapPin, Navigation, Search, Loader, Check, ArrowLeft, ArrowUpDown, X, AlertCircle, Users, Star, MessageSquare } from 'lucide-react'
import VehicleIcon from '../../components/common/VehicleIcon'
import VehicleImage from '../../components/common/VehicleImage'
import MapView from '../../components/common/MapView'
import { VEHICLE_TYPES, seatsLabel } from '../../config/vehicles'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { FARE_CONFIG, calculateFare, createRide, getRideById, subscribeToRide, updateRideStatus, cancelRide, subscribeToSharedRides } from '../../services/rideService'
import { DEFAULT_DRIVER_RADIUS_KM, findNearbyDrivers } from '../../services/driverService'
import { getSurgeMultiplier } from '../../utils/pricing'
import { calculateDistance, getCurrentLocation, reverseGeocode, estimateDuration, formatDistance, formatDuration } from '../../utils/mapUtils'
import { searchLocations } from '../../utils/locationSearch'
import { STATUS_LABELS } from '../../utils/helpers'
import PaymentModal from '../../components/booking/PaymentModal'
import RideTrackerModal from '../../components/booking/RideTrackerModal'
import FeedbackModal from '../../components/booking/FeedbackModal'
import SharedRideList from '../../components/shared/SharedRideList'
import ChatModal from '../../components/chat/ChatModal'

const ACCENT = { fare: 'text-primary-700', btn: 'bg-primary-600 hover:bg-primary-700' }
const toPoint = (p) => (p && Number.isFinite(p.lat) && Number.isFinite(p.lng) ? { lat: p.lat, lng: p.lng } : null)

export default function BookingPage() {
  const routerLoc = useLocation()
  const navigate  = useNavigate()
  const [searchParams] = useSearchParams()
  const { user, profile } = useAuth()
  const { toast } = useToast()

  const urlV = searchParams.get('vehicle')
  const initV = ['bike','auto','car'].includes(urlV) ? urlV : 'auto'

  const [pickup, setPickup]           = useState(routerLoc.state?.pickup || '')
  const [destination, setDestination] = useState(routerLoc.state?.destination || '')
  const [pickupCoords, setPickupCoords]   = useState(toPoint(routerLoc.state?.pickupLoc))
  const [destCoords, setDestCoords]       = useState(toPoint(routerLoc.state?.destLoc))
  const [pickupMeta, setPickupMeta]       = useState(routerLoc.state?.pickupLoc || null)
  const [destMeta, setDestMeta]           = useState(routerLoc.state?.destLoc || null)
  const [vehicle, setVehicle]         = useState(initV)
  const [isShared, setIsShared]       = useState(false)
  const [mapPickTarget, setMapPickTarget] = useState(routerLoc.state?.pickupLoc ? 'destination' : 'pickup')
  const [routeInfo, setRouteInfo]     = useState(null)
  const [nearbyDrivers, setNearbyDrivers] = useState([])
  const [checkingDrivers, setCheckingDrivers] = useState(false)
  const [suggestions, setSuggestions] = useState([])
  const [searching, setSearching]     = useState(false)
  const [step, setStep]         = useState('input')
  const [distance, setDistance] = useState(null)
  const [fare, setFare]         = useState(null)
  const [duration, setDuration] = useState(null)
  const [surge, setSurge]       = useState(1.0)
  const [rideId, setRideId]     = useState(null)
  const [rideData, setRideData] = useState(null)
  const [driver, setDriver]     = useState(null)
  const [sharedRides, setSharedRides] = useState([])
  const [loading, setLoading]         = useState(false)
  const [locating, setLocating]       = useState(false)
  const [cancelLoading, setCancelLoading] = useState(false)
  const [showPayment, setShowPayment]   = useState(false)
  const [showTracker, setShowTracker]   = useState(false)
  const [showChat, setShowChat]         = useState(false)
  const [showFeedback, setShowFeedback] = useState(false)
  const searchTimer = useRef(null)
  const unsubRide   = useRef(null)
  const unsubShared = useRef(null)

  const acc = ACCENT
  const cfg = FARE_CONFIG[vehicle] || {}
  const resumeId = searchParams.get('ride')

  // Per-vehicle fare estimates, preferring live Google driving distance when available.
  const estimates = useMemo(() => {
    if (!pickupCoords || !destCoords) return null
    const km = routeInfo?.distanceKm || Math.max(calculateDistance(pickupCoords.lat, pickupCoords.lng, destCoords.lat, destCoords.lng), 0.5)
    return { km, fares: Object.fromEntries(VEHICLE_TYPES.map(t => {
      const share = isShared && t !== 'bike'
      return [t, calculateFare(km, t, share, share ? 2 : 1)]
    })) }
  }, [pickupCoords, destCoords, isShared, routeInfo?.distanceKm])

  useEffect(() => { setSurge(getSurgeMultiplier()) }, [])
  useEffect(() => { if (!pickup && !resumeId) autoDetect() }, [])

  // Re-open a ride that is already in progress (linked from the dashboard).
  useEffect(() => {
    if (!resumeId || !user || rideId) return
    let cancelled = false
    getRideById(resumeId).then(r => {
      if (cancelled || !r || r.userId !== user.uid) return
      const v = r.vehicleType || r.vehicle
      if (VEHICLE_TYPES.includes(v)) setVehicle(v)
      setPickup(r.pickup || ''); setDestination(r.destination || '')
      setPickupCoords(toPoint(r.pickupCoords)); setDestCoords(toPoint(r.destCoords))
      setIsShared(!!r.isShared); setFare(r.fare ?? null); setDistance(r.distanceKm ?? null)
      setRideId(resumeId)
      if (r.status === 'searching') setStep('searching')
    }).catch(() => toast('Could not open that ride', 'error'))
    return () => { cancelled = true }
  }, [resumeId, user]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let cancelled = false
    if (!pickupCoords) { setNearbyDrivers([]); return }
    setCheckingDrivers(true)
    findNearbyDrivers(pickupCoords, vehicle, DEFAULT_DRIVER_RADIUS_KM)
      .then(list => { if (!cancelled) setNearbyDrivers(list) })
      .catch(() => { if (!cancelled) setNearbyDrivers([]) })
      .finally(() => { if (!cancelled) setCheckingDrivers(false) })
    return () => { cancelled = true }
  }, [pickupCoords?.lat, pickupCoords?.lng, vehicle]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    unsubShared.current?.()
    if (isShared && vehicle !== 'bike') unsubShared.current = subscribeToSharedRides(vehicle, setSharedRides)
    else setSharedRides([])
    return () => unsubShared.current?.()
  }, [isShared, vehicle])

  useEffect(() => {
    unsubRide.current?.()
    if (!rideId) return
    unsubRide.current = subscribeToRide(rideId, (d) => {
      setRideData(d)
      if (d.status === 'accepted' && step !== 'accepted') { setDriver(d.driverInfo); setStep('accepted'); toast('Driver found and on the way', 'success') }
      if (d.status === 'arrived')   { setStep('arrived');   toast('Driver has arrived', 'success') }
      if (d.status === 'ongoing')    setStep('ongoing')
      if (d.status === 'completed') { setStep('completed'); toast('Ride completed', 'success') }
      if (d.status === 'cancelled') { setStep('input'); setRideId(null); toast('Ride was cancelled', 'warning') }
    })
    return () => unsubRide.current?.()
  }, [rideId])

  const autoDetect = async () => {
    setLocating(true)
    try {
      const c = await getCurrentLocation()
      setPickupCoords(c)
      const addr = await reverseGeocode(c.lat, c.lng)
      setPickup(addr.split(',').slice(0,2).join(', '))
    } catch { toast('Could not detect location', 'warning') }
    setLocating(false)
  }

  const handleSearch = useCallback((q, type) => {
    clearTimeout(searchTimer.current)
    if (!q || q.trim().length < 2) { setSuggestions([]); return }
    setSearching(true)
    searchTimer.current = setTimeout(async () => {
      try { setSuggestions((await searchLocations(q)).map(r => ({ ...r, inputType: type }))) }
      catch { setSuggestions([]) }
      setSearching(false)
    }, 280)
  }, [])

  const selectSuggestion = (s) => {
    if (s.inputType === 'pickup') { setPickup(s.name); setPickupCoords(s.lat && s.lng ? { lat: s.lat, lng: s.lng } : null); setPickupMeta(s); setMapPickTarget('destination') }
    else { setDestination(s.name); setDestCoords(s.lat && s.lng ? { lat: s.lat, lng: s.lng } : null); setDestMeta(s) }
    setSuggestions([])
  }

  const handleMapPick = useCallback(async (target, coords) => {
    if (target === 'pickup') {
      setPickupCoords(coords); setPickupMeta(null); setMapPickTarget('destination')
      const addr = await reverseGeocode(coords.lat, coords.lng)
      setPickup(addr.split(',').slice(0, 2).join(', '))
    } else {
      setDestCoords(coords); setDestMeta(null)
      const addr = await reverseGeocode(coords.lat, coords.lng)
      setDestination(addr.split(',').slice(0, 2).join(', '))
    }
  }, [])

  const handleSwapLocations = () => {
    setPickup(destination); setDestination(pickup)
    setPickupCoords(destCoords); setDestCoords(pickupCoords)
    setPickupMeta(destMeta); setDestMeta(pickupMeta)
  }

  const handleVehicleChange = (type) => {
    setVehicle(type)
    if (type === 'bike') setIsShared(false)
    navigate(`/book?vehicle=${type}`, { replace: true })
    if (step === 'select' && distance) setFare(calculateFare(distance, type, isShared, isShared ? 2 : 1))
  }

  const handleFindRide = async () => {
    if (!pickup.trim() || !destination.trim()) { toast('Enter pickup and destination', 'warning'); return }
    let pc = pickupCoords, dc = destCoords
    if (!pc) { try { const r = await searchLocations(pickup); if (r[0]?.lat) pc = { lat: r[0].lat, lng: r[0].lng } } catch {} }
    if (!dc) { try { const r = await searchLocations(destination); if (r[0]?.lat) dc = { lat: r[0].lat, lng: r[0].lng } } catch {} }
    if (!pc || !dc) { toast('Select locations from dropdown for accurate fare', 'warning'); return }
    if (pc) setPickupCoords(pc); if (dc) setDestCoords(dc)
    const dist = Math.max(calculateDistance(pc.lat, pc.lng, dc.lat, dc.lng), 0.5)
    setDistance(dist); setDuration(estimateDuration(dist, vehicle))
    setFare(calculateFare(dist, vehicle, isShared, isShared ? 2 : 1))
    setStep('select')
  }

  const handleBookRide = async () => {
    if (!user) { navigate('/login'); return }
    if (nearbyDrivers.length === 0) {
      toast(`No ${vehicle} drivers available within ${DEFAULT_DRIVER_RADIUS_KM} km of this pickup`, 'warning')
      return
    }
    setLoading(true)
    try {
      const id = await createRide({
        userId: user.uid, userName: profile?.name || 'Rider', userPhone: profile?.phone || '',
        pickup, destination, pickupCoords, destCoords,
        serviceRadiusKm: DEFAULT_DRIVER_RADIUS_KM,
        pickupLocationId: pickupMeta?.id || null, destLocationId: destMeta?.id || null,
        pickupDistrict: pickupMeta?.district || null, destDistrict: destMeta?.district || null,
        vehicle, vehicleType: vehicle, isShared,
        distanceKm: parseFloat(distance?.toFixed(2)) || 0, fare, duration, surgeMultiplier: surge,
      })
      setRideId(id); setStep('searching'); toast('Looking for a driver…', 'info')
    } catch (e) { toast(e.message || 'Booking failed', 'error') }
    setLoading(false)
  }

  const handleCancelRide = async () => {
    setCancelLoading(true)
    try { if (rideId) await cancelRide(rideId, 'user'); toast('Ride cancelled', 'info') }
    catch { toast('Failed to cancel', 'error') }
    setCancelLoading(false)
    setRideId(null); setRideData(null); setDriver(null); setStep('input')
  }

  return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-16">
      <div className={`container-wide py-6 ${step === 'select' ? 'pb-28 lg:pb-6' : ''}`}>
        <button onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 mb-3 -ml-2 px-2 py-2 rounded-lg transition-colors">
          <ArrowLeft size={15} /> Back
        </button>

        <div className="grid lg:grid-cols-[minmax(0,1fr)_400px] gap-5 items-start">

          {/* ── Map + shared rides ── */}
          <div className="space-y-4 lg:sticky lg:top-20">
            <div className="card dark:bg-slate-900 dark:border-slate-800 overflow-hidden relative h-72 sm:h-80 lg:h-[calc(100vh-170px)] lg:min-h-[420px]">
              <MapView
                pickup={pickupCoords}
                destination={destCoords}
                pickupLabel={pickup}
                destinationLabel={destination}
                interactive
                padTop={72}
                padBottom={84}
                onMapClick={(step === 'input' || step === 'select') ? (coords) => handleMapPick(mapPickTarget, coords) : undefined}
                onPickupDrag={(step === 'input' || step === 'select') ? (coords) => handleMapPick('pickup', coords) : undefined}
                onDestinationDrag={(step === 'input' || step === 'select') ? (coords) => handleMapPick('destination', coords) : undefined}
                onRouteInfo={setRouteInfo}
              />
              {(step === 'input' || step === 'select') && (
                <div className="absolute top-3 left-3 z-10 inline-flex items-center gap-1 bg-white/95 backdrop-blur-sm rounded-xl border border-slate-200/80 shadow-sm p-1 text-xs">
                  <span className="px-2 text-slate-500 font-medium hidden sm:inline">Click map:</span>
                  <button type="button" onClick={() => setMapPickTarget('pickup')}
                    className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${mapPickTarget === 'pickup' ? 'bg-primary-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
                    Pickup
                  </button>
                  <button type="button" onClick={() => setMapPickTarget('destination')}
                    className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${mapPickTarget === 'destination' ? 'bg-primary-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
                    Destination
                  </button>
                </div>
              )}
              {estimates && (
                <div className="absolute bottom-7 left-3 z-10 bg-white/95 backdrop-blur-sm rounded-xl border border-slate-200/80 shadow-sm px-3 py-2 text-xs text-slate-700">
                  {routeInfo ? (
                    <span>Driving route <span className="font-semibold text-slate-900">{routeInfo.distanceText}</span> · <span className="font-semibold text-primary-700">{routeInfo.durationText}</span></span>
                  ) : (
                    <span>Straight-line distance <span className="font-semibold text-slate-900">{formatDistance(estimates.km)}</span></span>
                  )}
                </div>
              )}
              {step === 'searching' && (
                <div className="absolute top-3 right-3 z-10 bg-white/95 rounded-lg border border-slate-200 shadow-md px-3 py-2 text-sm text-slate-800 flex items-center gap-2">
                  <Loader size={14} className="animate-spin text-primary-600" aria-hidden="true" /> Finding a {vehicle} driver
                </div>
              )}
            </div>

          </div>

          {/* ── Booking panel ── */}
          <div className="space-y-4">
            <div className="card p-5 dark:bg-slate-900 dark:border-slate-800">
              <div className="flex items-center justify-between gap-3 mb-4">
                <h1 className="font-semibold text-slate-900 dark:text-white">Book a ride</h1>
                <div className="flex items-center gap-1" aria-label="Booking progress">
                  {['input', 'select', 'searching', 'ongoing'].map((s, idx) => {
                    const currentIdx = step === 'input' ? 0 : step === 'select' ? 1 : step === 'searching' ? 2 : 3
                    return (
                      <span
                        key={s}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          idx === currentIdx ? 'w-5 bg-primary-600' : idx < currentIdx ? 'w-2.5 bg-primary-300' : 'w-2.5 bg-slate-200 dark:bg-slate-700'
                        }`}
                      />
                    )
                  })}
                </div>
              </div>
              {['accepted', 'arrived', 'ongoing'].includes(step) && (
                <div className="relative pl-6 mb-5 space-y-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-4 pl-10">
                  <span aria-hidden="true" className="absolute left-[22px] top-6 bottom-6 w-px bg-slate-300" />
                  <p className="relative text-sm font-semibold text-slate-900 dark:text-white">
                    <span aria-hidden="true" className="absolute -left-6 top-1 w-[11px] h-[11px] rounded-full border-2 border-green-600 bg-white" />
                    <span className="block truncate">{pickup}</span>
                  </p>
                  <p className="relative text-sm text-slate-700 dark:text-slate-300">
                    <span aria-hidden="true" className="absolute -left-6 top-1 w-[11px] h-[11px] rounded-sm bg-primary-600" />
                    <span className="block truncate">{destination}</span>
                  </p>
                </div>
              )}


              {/* INPUT STEP */}
              {(step === 'input' || step === 'select') && (
                <>
                  {/* Location fields */}
                  <div className="space-y-2.5 mb-5 relative">
                    <div className="relative">
                      <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-2 h-2 bg-green-600 rounded-full pointer-events-none z-10" />
                      <input value={pickup} onChange={e => { setPickup(e.target.value); setPickupCoords(null); setPickupMeta(null); handleSearch(e.target.value,'pickup') }}
                        className="input input-with-icon pr-10" placeholder="Pickup location" />
                      <button type="button" onClick={autoDetect} disabled={locating} aria-label="Use my current location" title="Use my current location"
                        className="absolute right-0.5 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-lg text-slate-500 hover:text-primary-600 hover:bg-slate-100 transition-colors">
                        <Navigation size={15} className={locating ? 'animate-spin' : ''} />
                      </button>
                    </div>
                    <div className="relative">
                      <MapPin size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-primary-500 pointer-events-none z-10" />
                      <input value={destination} onChange={e => { setDestination(e.target.value); setDestCoords(null); setDestMeta(null); handleSearch(e.target.value,'destination') }}
                        className="input input-with-icon pr-10" placeholder="Where to?" />
                      {(pickup || destination) && (
                        <button type="button" onClick={handleSwapLocations} aria-label="Swap pickup and destination" title="Swap pickup and destination"
                          className="absolute right-0.5 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-lg text-slate-400 hover:text-primary-600 hover:bg-slate-100 transition-colors">
                          <ArrowUpDown size={14} />
                        </button>
                      )}
                    </div>

                    {/* Suggestions */}
                    {(suggestions.length > 0 || searching) && (
                      <div className="absolute inset-x-0 top-full z-30 mt-1 bg-white dark:bg-slate-900 rounded-xl shadow-dropdown border border-slate-200 dark:border-slate-700 overflow-hidden">
                        {searching && (
                          <div className="flex items-center gap-2 px-4 py-3 text-sm text-slate-400">
                            <Loader size={12} className="animate-spin" /> Searching…
                          </div>
                        )}
                        {suggestions.slice(0,6).map((s, i) => (
                          <button key={i} onClick={() => selectSuggestion(s)}
                            className="w-full text-left px-4 py-3 text-sm hover:bg-slate-50 dark:hover:bg-slate-800 border-b border-slate-100 dark:border-slate-800 last:border-0 transition-colors flex items-start gap-2.5">
                            <MapPin size={13} className={`mt-0.5 shrink-0 ${s.source === 'local' ? 'text-primary-500' : 'text-slate-300'}`} />
                            <div className="min-w-0">
                              <p className="font-medium text-slate-800 dark:text-slate-200 truncate">{s.name}</p>
                              {s.tamilName && <p className="text-xs text-slate-400 truncate">{s.tamilName}</p>}
                              <p className="text-xs text-slate-400 truncate">{[s.district, s.state].filter(Boolean).join(', ')}</p>
                            </div>
                          </button>
                        ))}
                        <button onClick={() => setSuggestions([])} className="w-full text-xs text-center py-2 text-slate-400 hover:text-slate-600 border-t border-slate-100 dark:border-slate-800">
                          Dismiss
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Vehicle selector */}
                  <div className="mb-5">
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Vehicle</label>
                    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Choose a vehicle">
                      {VEHICLE_TYPES.map(type => {
                        const c = FARE_CONFIG[type]
                        const sel = vehicle === type
                        return (
                          <button key={type} type="button" onClick={() => handleVehicleChange(type)} aria-pressed={sel}
                            className={`relative text-left rounded-xl border p-2.5 transition-all duration-150 ${sel ? 'border-primary-600 ring-1 ring-primary-600 bg-primary-50/40 dark:bg-slate-800' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300 hover:bg-slate-50'}`}>
                            <VehicleImage type={type} label={c.label} className="h-12 rounded-lg mb-1.5" iconSize={22} />
                            <span className="flex items-center justify-between gap-1">
                              <span className="text-sm font-semibold text-slate-900 dark:text-white">{c.label}</span>
                              {sel && <Check size={14} className="text-primary-600 shrink-0" aria-label="Selected" />}
                            </span>
                            <span className="block text-[11px] text-slate-500">{seatsLabel(type)}</span>
                            <span className="block text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                              {estimates ? `₹${estimates.fares[type]}` : `From ₹${c.minFare}`}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Shared toggle */}
                  {vehicle !== 'bike' && (
                    <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 mb-5">
                      <div>
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">Share ride</p>
                        <p className="text-xs text-slate-500">Split fare with others</p>
                      </div>
                      <button onClick={() => setIsShared(!isShared)}
                        className={`toggle ${isShared ? 'toggle-on' : ''}`}
                        role="switch" aria-checked={isShared} aria-label="Share ride">
                        <span className="toggle-thumb" />
                      </button>
                    </div>
                  )}

                  {/* Nearby driver availability */}
                  {pickupCoords && (
                    <div className={`mb-4 rounded-xl border text-xs overflow-hidden ${
                      checkingDrivers
                        ? 'bg-slate-50 border-slate-200 text-slate-500'
                        : nearbyDrivers.length > 0
                          ? 'bg-white dark:bg-slate-900 border-green-200 dark:border-green-900/60'
                          : 'bg-amber-50 border-amber-200/80 text-amber-800'
                    }`}>
                      <div className={`px-3.5 py-2.5 flex items-center justify-between gap-2 ${nearbyDrivers.length > 0 ? 'bg-green-50/70 dark:bg-green-900/20 text-green-800 dark:text-green-300' : ''}`}>
                        {checkingDrivers ? (
                          <span>Checking nearby {vehicle} drivers…</span>
                        ) : nearbyDrivers.length > 0 ? (
                          <span>
                            <strong>{nearbyDrivers.length}</strong> {vehicle} driver{nearbyDrivers.length > 1 ? 's' : ''} within {DEFAULT_DRIVER_RADIUS_KM} km
                          </span>
                        ) : (
                          <span>No {vehicle} drivers available within {DEFAULT_DRIVER_RADIUS_KM} km of this location</span>
                        )}
                      </div>
                      {!checkingDrivers && nearbyDrivers[0] && (
                        <div className="px-3.5 py-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 dark:text-white truncate">{nearbyDrivers[0].name}</p>
                            <p className="text-[11px] text-slate-500 truncate">
                              {nearbyDrivers[0].vehicleModel} · {nearbyDrivers[0].vehicleNumber}
                            </p>
                          </div>
                          <span className="shrink-0 text-[11px] font-medium text-slate-600 dark:text-slate-300 tabular-nums">
                            {nearbyDrivers[0].distanceKm.toFixed(1)} km away
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {step === 'input' && (
                    <button onClick={handleFindRide} disabled={!pickup || !destination}
                      className="btn btn-primary btn-lg w-full">
                      <Search size={15} /> Find rides
                    </button>
                  )}

                  {/* Fare summary */}
                  {step === 'select' && fare && (
                    <div className="space-y-3">
                      <div className="bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
                        <div className="space-y-2 text-sm mb-3">
                          <div className="flex justify-between">
                            <span className="text-slate-500">Straight-line distance</span>
                            <span className="font-medium text-slate-800 dark:text-slate-200">{formatDistance(distance)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">Est. time</span>
                            <span className="font-medium text-slate-800 dark:text-slate-200">{formatDuration(duration)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">Vehicle</span>
                            <span className="font-medium text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5"><VehicleIcon type={vehicle} size={14} /> {cfg.label}</span>
                          </div>
                        </div>
                        <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center">
                          <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Total fare</span>
                          <span className={`text-2xl font-bold ${acc.fare}`}>₹{fare}</span>
                        </div>
                        {isShared && <p className="text-xs text-slate-500 mt-1">Per person · shared</p>}
                      </div>
                      <div className="fixed bottom-0 inset-x-0 z-30 p-3 bg-white/95 border-t border-slate-200 shadow-[0_-4px_12px_rgba(28,25,23,0.08)] lg:static lg:p-0 lg:bg-transparent lg:border-0 lg:shadow-none">
                        <button onClick={handleBookRide} disabled={loading || nearbyDrivers.length === 0}
                          className={`btn btn-lg w-full text-white ${acc.btn} transition-colors`}>
                          {loading ? <Loader size={15} className="animate-spin" /> : null}
                          {loading ? 'Booking…' : nearbyDrivers.length === 0 ? `No ${vehicle} nearby` : `Confirm booking, ₹${fare}`}
                        </button>
                      </div>
                      <button onClick={() => setStep('input')} className="btn btn-secondary w-full">
                        Change options
                      </button>
                    </div>
                  )}
                </>
              )}

              {/* SEARCHING */}
              {step === 'searching' && (
                <div className="text-center py-10">
                  <div className="w-14 h-14 bg-primary-50 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-primary-100 dark:border-primary-800">
                    <Loader size={22} className="text-primary-600 animate-spin" />
                  </div>
                  <p className="font-semibold text-slate-900 dark:text-white mb-1">Finding your driver</p>
                  <p className="text-sm text-slate-500 mb-6">Matching with a nearby {vehicle} driver…</p>
                  <button onClick={handleCancelRide} disabled={cancelLoading}
                    className="btn btn-secondary mx-auto flex items-center gap-2">
                    {cancelLoading ? <Loader size={13} className="animate-spin" /> : <X size={13} />} Cancel
                  </button>
                </div>
              )}

              {/* DRIVER FOUND */}
              {(step === 'accepted' || step === 'arrived') && driver && (
                <div className="space-y-3">
                  <div className={`flex items-center gap-2 p-3 rounded-xl text-sm font-medium ${
                    step === 'arrived'
                      ? 'bg-green-50 text-green-700 border border-green-200'
                      : 'bg-primary-50 text-primary-700 border border-primary-100 dark:bg-primary-900/20 dark:border-primary-800'
                  }`}>
                    <Check size={14} />
                    {step === 'arrived' ? 'Driver has arrived at pickup' : 'Driver confirmed and on the way'}
                  </div>

                  <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                    <div className="w-11 h-11 bg-primary-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shrink-0">
                      {driver.name?.[0]?.toUpperCase() || 'D'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-900 dark:text-white">{driver.name}</p>
                      <p className="text-xs text-slate-500 truncate">{driver.vehicle}</p>
                      {driver.rating > 0 && <p className="text-xs text-amber-700 font-medium mt-0.5 flex items-center gap-1"><Star size={12} className="fill-current" aria-hidden="true" /> {Number(driver.rating).toFixed(1)}</p>}
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-2 h-2 bg-green-600 rounded-full animate-pulse" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => setShowChat(true)} className="btn btn-secondary"><MessageSquare size={15} aria-hidden="true" /> Message</button>
                    <button onClick={() => setShowPayment(true)} className="btn btn-primary">Pay ₹{fare}</button>
                  </div>
                  <button onClick={() => setShowTracker(true)} className="btn btn-ghost w-full text-primary-600 dark:text-primary-400">
                    Ride status
                  </button>
                </div>
              )}

              {/* ONGOING */}
              {step === 'ongoing' && (
                <div className="text-center py-8 space-y-4">
                  <VehicleIcon type={vehicle} size={36} className="mx-auto text-primary-600" />
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">Ride in progress</p>
                    <p className="text-sm text-slate-500 mt-1">{driver?.name} is taking you to your destination</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => setShowChat(true)} className="btn btn-secondary"><MessageSquare size={15} aria-hidden="true" /> Chat</button>
                    <button onClick={() => setShowTracker(true)} className="btn btn-primary">Ride status</button>
                  </div>
                </div>
              )}

              {/* COMPLETED */}
              {step === 'completed' && (
                <div className="text-center py-8 space-y-4">
                  <div className="w-14 h-14 bg-green-50 rounded-full flex items-center justify-center mx-auto border-2 border-green-200">
                    <Check size={24} className="text-green-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">Ride completed!</p>
                    <p className="text-sm text-slate-500 mt-1">Thank you for riding with us</p>
                  </div>
                  <button onClick={() => setShowFeedback(true)} className="btn btn-secondary w-full">Rate your driver</button>
                  <button onClick={() => { setStep('input'); setRideId(null); setDriver(null); setRideData(null) }}
                    className="btn btn-primary w-full">Book another ride</button>
                </div>
              )}
            </div>

            {isShared && vehicle !== 'bike' && (
              <SharedRideList rides={sharedRides} vehicle={vehicle} userId={user?.uid} />
            )}
          </div>

        </div>
      </div>

      {showPayment  && <PaymentModal fare={fare} rideId={rideId} onSuccess={() => { setShowPayment(false); try { updateRideStatus(rideId,'ongoing',{paymentStatus:'paid'}) } catch {} toast('Payment confirmed','success') }} onClose={() => setShowPayment(false)} />}
      {showTracker  && rideId && <RideTrackerModal rideId={rideId} driver={driver} status={step} onClose={() => setShowTracker(false)} />}
      {showChat     && rideId && <ChatModal rideId={rideId} driver={driver} onClose={() => setShowChat(false)} />}
      {showFeedback && rideId && driver && <FeedbackModal rideId={rideId} driverId={rideData?.driverId || ''} driverName={driver?.name} onClose={() => setShowFeedback(false)} />}
    </div>
  )
}
