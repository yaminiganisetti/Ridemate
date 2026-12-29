import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Car, DollarSign, Star, Check, X, Loader, TrendingUp, Zap, Search, ClipboardList, XCircle } from 'lucide-react'
import { SITE } from '../../config/site'
import { useAuth } from '../../context/AuthContext'
import { getDriverProfile, toggleDriverOnline, updateDriverLocation, filterRidesWithinRadius, DEFAULT_DRIVER_RADIUS_KM } from '../../services/driverService'
import { getDriverRides, getPendingRides, updateRideStatus } from '../../services/rideService'
import { getCurrentLocation } from '../../utils/mapUtils'
import { formatDate, STATUS_COLORS, STATUS_LABELS } from '../../utils/helpers'
import VehicleIcon from '../../components/common/VehicleIcon'
import { createNotification } from '../../services/notificationService'

export default function DriverDashboard() {
  const { user } = useAuth()
  const [driver, setDriver] = useState(null)
  const [rides, setRides] = useState([])
  const [pendingRides, setPendingRides] = useState([])
  const [loading, setLoading] = useState(true)
  const [togglingOnline, setTogglingOnline] = useState(false)
  const [searchParams, setSearchParams] = useSearchParams()
  const urlTab = searchParams.get('tab')
  const tab = ['requests', 'active', 'history', 'earnings'].includes(urlTab) ? urlTab : 'requests'
  const setTab = (t) => setSearchParams(t === 'requests' ? {} : { tab: t })
  const [actionLoading, setActionLoading] = useState(null)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      const [driverData, rideData, pending] = await Promise.all([
        getDriverProfile(user.uid),
        getDriverRides(user.uid),
        getPendingRides(),
      ])
      let loc = driverData?.currentLocation
      if (!loc) {
        try {
          loc = await getCurrentLocation()
          await updateDriverLocation(user.uid, loc.lat, loc.lng)
        } catch {
          loc = null
        }
      }
      setDriver(driverData ? { ...driverData, currentLocation: loc } : null)
      setRides(rideData)
      setPendingRides(filterRidesWithinRadius(pending, loc, driverData?.serviceRadiusKm || DEFAULT_DRIVER_RADIUS_KM))
    } catch (e) { console.error(e); setError('Failed to load dashboard') }
    setLoading(false)
  }, [user])

  useEffect(() => { load() }, [load])

  const handleToggleOnline = async () => {
    if (!driver) return
    setTogglingOnline(true)
    try {
      const nextOnline = !driver.isOnline
      await toggleDriverOnline(user.uid, nextOnline)
      let loc = driver.currentLocation
      if (nextOnline) {
        try {
          loc = await getCurrentLocation()
          await updateDriverLocation(user.uid, loc.lat, loc.lng)
        } catch {}
      }
      setDriver(d => ({ ...d, isOnline: nextOnline, currentLocation: loc }))
    } catch (e) { console.error(e) }
    setTogglingOnline(false)
  }

  const handleAccept = async (ride) => {
    setActionLoading(ride.id)
    try {
      await updateRideStatus(ride.id, 'accepted', {
        driverId: user.uid,
        driverInfo: {
          uid: user.uid,
          name: driver?.name,
          rating: driver?.rating,
          vehicle: `${driver?.vehicleModel} · ${driver?.vehicleNumber}`,
        }
      })
      await createNotification(ride.userId, 'ride_accepted', 'Driver accepted your ride',
        `${driver?.name} has accepted your ride.`)
      setPendingRides(p => p.filter(r => r.id !== ride.id))
      setRides(r => [{ ...ride, status: 'accepted', driverId: user.uid }, ...r])
    } catch (e) { console.error(e) }
    setActionLoading(null)
  }

  const handleReject = async (ride) => {
    setActionLoading(ride.id + '_reject')
    try {
      await updateRideStatus(ride.id, 'searching')
      setPendingRides(p => p.filter(r => r.id !== ride.id))
    } catch (e) { console.error(e) }
    setActionLoading(null)
  }

  const handleComplete = async (ride) => {
    setActionLoading(ride.id + '_complete')
    try {
      await updateRideStatus(ride.id, 'completed')
      await createNotification(ride.userId, 'ride_completed', 'Ride completed',
        'Your ride has been completed. Rate your driver!')
      setRides(r => r.map(rd => rd.id === ride.id ? { ...rd, status: 'completed' } : rd))
    } catch (e) { console.error(e) }
    setActionLoading(null)
  }

  const completedRides = rides.filter(r => r.status === 'completed')
  const totalEarnings = completedRides.reduce((s, r) => s + (r.fare || 0), 0)
  const todayEarnings = completedRides
    .filter(r => {
      const d = r.createdAt?.toDate?.() || new Date(r.createdAt)
      return d.toDateString() === new Date().toDateString()
    })
    .reduce((s, r) => s + (r.fare || 0), 0)

  if (driver?.status === 'pending') return <PendingApproval />
  if (driver?.status === 'rejected') return <RejectedState />

  const TABS = [
    { id: 'requests', label: `Requests${pendingRides.length > 0 ? ` (${pendingRides.length})` : ''}` },
    { id: 'active', label: 'Active Rides' },
    { id: 'history', label: 'History' },
    { id: 'earnings', label: 'Earnings' },
  ]

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header card */}
      <div className="card p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-primary-100 rounded-2xl flex items-center justify-center text-3xl">
            <VehicleIcon type={driver?.vehicleType} size={18} className="text-primary-600" />
          </div>
          <div>
            <h2 className="font-display font-bold text-lg text-slate-900">{driver?.name}</h2>
            <p className="text-sm text-slate-400">{driver?.vehicleModel} · {driver?.vehicleNumber}</p>
            <div className="flex items-center gap-3 mt-1">
              <div className="flex items-center gap-1">
                <Star size={14} className="fill-primary-500 text-primary-500" aria-hidden="true" />
                <span className="text-sm font-semibold text-slate-700">{driver?.rating?.toFixed(1) || 'N/A'}</span>
              </div>
              <span className="text-xs text-slate-400">({driver?.ratingCount || 0} ratings)</span>
            </div>
          </div>
        </div>
        {/* Online toggle */}
        <div className="flex flex-col items-center gap-1.5">
          <button type="button" role="switch" aria-checked={!!driver?.isOnline} aria-label="Available for rides" onClick={handleToggleOnline} disabled={togglingOnline}
            className={`relative w-16 h-8 rounded-full transition-colors duration-300 ${driver?.isOnline ? 'bg-emerald-500' : 'bg-slate-300'}`}>
            {togglingOnline
              ? <Loader size={14} className="absolute inset-0 m-auto text-white animate-spin" />
              : <div className={`w-6 h-6 bg-white rounded-full absolute top-1 transition-transform ${driver?.isOnline ? 'translate-x-9' : 'translate-x-1'}`} />
            }
          </button>
          <span className={`text-xs font-semibold ${driver?.isOnline ? 'text-emerald-600' : 'text-slate-400'}`}>
            {driver?.isOnline ? 'Online' : 'Offline'}
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Today's Earnings", value: `₹${todayEarnings}`, icon: Zap, color: 'bg-amber-50 text-amber-600 dark:bg-amber-900/30' },
          { label: 'Total Earnings', value: `₹${totalEarnings}`, icon: DollarSign, color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30' },
          { label: 'Total Rides', value: completedRides.length, icon: Car, color: 'bg-primary-50 text-primary-600 dark:bg-primary-900/30' },
          { label: 'Avg Rating', value: driver?.rating?.toFixed(1) || 'N/A', icon: Star, color: 'bg-slate-100 text-slate-600 dark:bg-slate-800' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-4">
            <div className={`w-8 h-8 ${color} rounded-xl flex items-center justify-center mb-2.5`}>
              <Icon size={16} />
            </div>
            <p className="font-bold text-xl text-slate-900 dark:text-white tabular-nums">{value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="card overflow-hidden">
        <div className="flex border-b border-slate-100 overflow-x-auto">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex-1 min-w-max py-3.5 px-4 text-sm font-semibold whitespace-nowrap transition-colors ${
                tab === t.id ? 'text-primary-600 border-b-2 border-primary-500 bg-primary-50/30' : 'text-slate-500 hover:text-slate-800'
              }`}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-5">
          {/* Ride Requests */}
          {tab === 'requests' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-400 font-medium">
                {driver?.isOnline ? 'Showing nearby ride requests' : 'Go online to receive requests'}
              </p>
              {loading ? (
                <div className="space-y-3">{[1,2].map(i => <div key={i} className="skeleton h-24 rounded-2xl" />)}</div>
              ) : pendingRides.length === 0 ? (
                <div className="text-center py-12">
                  <Search size={36} className="mx-auto mb-3 text-slate-300" aria-hidden="true" />
                  <p className="font-semibold text-slate-700">No pending requests</p>
                  <p className="text-sm text-slate-400 mt-1">
                    {driver?.isOnline ? 'Waiting for new ride requests…' : 'Toggle online to start receiving requests'}
                  </p>
                </div>
              ) : (
                pendingRides.map(ride => (
                  <RideRequestCard key={ride.id} ride={ride}
                    onAccept={() => handleAccept(ride)}
                    onReject={() => handleReject(ride)}
                    accepting={actionLoading === ride.id}
                    rejecting={actionLoading === ride.id + '_reject'}
                  />
                ))
              )}
            </div>
          )}

          {/* Active */}
          {tab === 'active' && (
            <div className="space-y-3">
              {loading ? (
                <div className="space-y-2">{[1,2].map(i=><div key={i} className="skeleton h-24 rounded-2xl"/>)}</div>
              ) : rides.filter(r => ['accepted', 'ongoing'].includes(r.status)).length === 0 ? (
                <div className="text-center py-12">
                  <Car size={36} className="mx-auto mb-3 text-slate-300" aria-hidden="true" />
                  <p className="font-semibold text-slate-700">No active rides</p>
                  <p className="text-sm text-slate-400 mt-1">Accept a ride request to see it here</p>
                </div>
              ) : (
                rides.filter(r => ['accepted', 'ongoing'].includes(r.status)).map(ride => (
                  <ActiveRideCard key={ride.id} ride={ride}
                    onComplete={() => handleComplete(ride)}
                    completing={actionLoading === ride.id + '_complete'}
                  />
                ))
              )}
            </div>
          )}

          {/* History */}
          {tab === 'history' && (
            <div className="space-y-3">
              {loading ? (
                <div className="space-y-2">{[1,2,3].map(i => <div key={i} className="skeleton h-16 rounded-xl" />)}</div>
              ) : rides.filter(r => r.status === 'completed').length === 0 ? (
                <div className="text-center py-12">
                  <ClipboardList size={36} className="mx-auto mb-3 text-slate-300" aria-hidden="true" />
                  <p className="font-semibold text-slate-700">No completed rides yet</p>
                </div>
              ) : (
                rides.filter(r => r.status === 'completed').map(ride => (
                  <div key={ride.id} className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl">
                    <span className="text-xl"><VehicleIcon type={ride.vehicle} size={18} className="text-primary-600" /></span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">{ride.pickup} → {ride.destination}</p>
                      <p className="text-xs text-slate-400">{formatDate(ride.createdAt)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-emerald-600 text-sm">+₹{ride.fare}</p>
                      <p className="text-xs text-slate-400">{ride.distance}km</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Earnings */}
          {tab === 'earnings' && (
            <div className="space-y-5">
              <div className="bg-gradient-to-br from-emerald-500 to-primary-600 rounded-2xl p-6 text-white">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingUp size={18} className="text-emerald-200" />
                  <span className="text-emerald-100 text-sm">Total Earnings</span>
                </div>
                <p className="font-display font-bold text-4xl">₹{totalEarnings}</p>
                <p className="text-emerald-200 text-sm mt-1">{completedRides.length} rides completed</p>
              </div>

              {/* Weekly breakdown (demo) */}
              <div>
                <h4 className="font-display font-semibold text-slate-800 mb-3 text-sm">Recent Transactions</h4>
                {loading ? (
                  <div className="space-y-2">{[1,2,3].map(i=><div key={i} className="skeleton h-12 rounded-xl"/>)}</div>
                ) : completedRides.slice(0, 10).length === 0 ? (
                  <div className="text-center py-8 text-slate-400">
                    <p className="text-sm font-medium">No earnings yet</p>
                    <p className="text-xs mt-1">Complete rides to see your earnings here</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {completedRides.slice(0, 10).map(ride => (
                      <div key={ride.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                        <div>
                          <p className="text-sm font-medium text-slate-800 truncate max-w-[200px]">
                            {ride.pickup} → {ride.destination}
                          </p>
                          <p className="text-xs text-slate-400">{formatDate(ride.createdAt)}</p>
                        </div>
                        <span className="font-bold text-emerald-600">+₹{ride.fare}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function RideRequestCard({ ride, onAccept, onReject, accepting, rejecting }) {
  const km = Number(ride.distanceKm)
  return (
    <article className="border border-slate-200/80 bg-white rounded-2xl overflow-hidden shadow-xs" aria-label="New ride request">
      <div className="flex items-center justify-between gap-3 px-5 py-3 bg-slate-50 border-b border-slate-200/80">
        <span className="text-sm font-semibold text-slate-900">
          New ride request{Number.isFinite(ride.driverDistanceKm) ? ` · ${ride.driverDistanceKm.toFixed(1)} km away` : ''}
        </span>
        <span className="flex items-center gap-2">
          <VehicleIcon type={ride.vehicleType || ride.vehicle} size={16} className="text-primary-600" />
          <span className="text-xs font-semibold text-slate-700 capitalize">{ride.vehicleType || ride.vehicle}</span>
          {ride.isShared && <span className="badge badge-brand">Shared</span>}
        </span>
      </div>

      <div className="p-5">
        <div className="relative pl-6 space-y-4">
          <span aria-hidden="true" className="absolute left-[5px] top-2 bottom-2 w-px bg-slate-200" />
          <div className="relative">
            <span aria-hidden="true" className="absolute -left-6 top-1 w-[11px] h-[11px] rounded-full border-2 border-green-600 bg-white" />
            <p className="text-[11px] uppercase tracking-wide text-slate-500">Pickup</p>
            <p className="text-sm font-semibold text-slate-900">{ride.pickup}</p>
          </div>
          <div className="relative">
            <span aria-hidden="true" className="absolute -left-6 top-1 w-[11px] h-[11px] rounded-sm bg-primary-600" />
            <p className="text-[11px] uppercase tracking-wide text-slate-500">Destination</p>
            <p className="text-sm font-semibold text-slate-900">{ride.destination}</p>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-slate-50 border border-slate-100 px-4 py-3">
            <dt className="text-[11px] uppercase tracking-wide text-slate-500">Distance</dt>
            <dd className="text-lg font-bold text-slate-900">{Number.isFinite(km) && km > 0 ? `${km} km` : 'N/A'}</dd>
          </div>
          <div className="rounded-xl bg-primary-50/60 border border-primary-200/60 px-4 py-3">
            <dt className="text-[11px] uppercase tracking-wide text-primary-700">Fare</dt>
            <dd className="text-lg font-bold text-primary-700">₹{ride.fare}</dd>
          </div>
        </dl>

        <div className="mt-5 flex gap-3">
          <button onClick={onReject} disabled={rejecting || accepting}
            className="btn btn-secondary flex-1">
            {rejecting ? <Loader size={14} className="animate-spin" aria-hidden="true" /> : <X size={14} aria-hidden="true" />} Reject
          </button>
          <button onClick={onAccept} disabled={accepting || rejecting}
            className="btn btn-primary btn-lg flex-[2]">
            {accepting ? <Loader size={15} className="animate-spin" aria-hidden="true" /> : <Check size={15} aria-hidden="true" />} Accept ride
          </button>
        </div>
      </div>
    </article>
  )
}

function ActiveRideCard({ ride, onComplete, completing }) {
  return (
    <div className="border-2 border-primary-200 bg-primary-50/40 rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-2 h-2 bg-primary-500 rounded-full animate-pulse" />
        <span className="text-xs font-semibold text-primary-700">Active Ride</span>
        <span className={`ml-auto text-xs px-2 py-0.5 rounded-md font-medium ${STATUS_COLORS[ride.status]}`}>
          {STATUS_LABELS[ride.status]}
        </span>
      </div>
      <p className="text-sm font-semibold text-slate-800 mb-1">{ride.pickup} → {ride.destination}</p>
      <p className="text-xs text-slate-400 mb-1">{ride.userName} · {ride.userPhone}</p>
      <div className="flex items-center justify-between mt-3">
        <span className="font-bold text-primary-600">₹{ride.fare}</span>
        <button onClick={onComplete} disabled={completing}
          className="flex items-center gap-1.5 bg-emerald-500 text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-emerald-600 transition-colors disabled:opacity-50">
          {completing ? <Loader size={13} className="animate-spin" /> : <Check size={13} />} Complete
        </button>
      </div>
    </div>
  )
}

function PendingApproval() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-sm">
        <div className="text-6xl mb-4">⏳</div>
        <h2 className="font-display font-bold text-2xl text-slate-900 mb-2">Pending Approval</h2>
        <p className="text-slate-400 text-sm">Your driver application is being reviewed. You'll be notified once approved.</p>
      </div>
    </div>
  )
}

function RejectedState() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-sm">
        <XCircle size={44} className="mx-auto mb-4 text-red-500" aria-hidden="true" />
        <h2 className="font-display font-bold text-2xl text-slate-900 mb-2">Application Not Approved</h2>
        <p className="text-slate-400 text-sm mb-5">Your application was not approved.</p>
        {SITE.supportEmail && (
          <a href={`mailto:${SITE.supportEmail}`} className="btn btn-primary inline-block">Contact support</a>
        )}
      </div>
    </div>
  )
}
