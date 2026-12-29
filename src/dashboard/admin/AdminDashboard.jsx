import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Users, Car, DollarSign, TrendingUp, Check, X, Eye, BarChart2, Star, RefreshCw, Loader, Shield, AlertTriangle } from 'lucide-react'
import { getPendingDrivers, getAllDrivers, updateDriverStatus } from '../../services/driverService'
import { getPendingRides } from '../../services/rideService'
import { formatDate, STATUS_COLORS, STATUS_LABELS } from '../../utils/helpers'
import VehicleIcon from '../../components/common/VehicleIcon'
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore'
import { db } from '../../firebase/config'

const TABS = [
  { id: 'overview', label: 'Overview', icon: BarChart2 },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'drivers', label: 'Drivers', icon: Shield },
  { id: 'rides', label: 'Rides', icon: Car },
  { id: 'transactions', label: 'Payments', icon: DollarSign },
  { id: 'analytics', label: 'Reports', icon: TrendingUp },
]

export default function AdminDashboard() {
  const [searchParams, setSearchParams] = useSearchParams()
  const urlTab = searchParams.get('tab')
  const tab = TABS.some(t => t.id === urlTab) ? urlTab : 'overview'
  const setTab = (t) => setSearchParams(t === 'overview' ? {} : { tab: t })
  const [pendingDrivers, setPendingDrivers] = useState([])
  const [allDrivers, setAllDrivers] = useState([])
  const [allUsers, setAllUsers] = useState([])
  const [allRides, setAllRides] = useState([])
  const [allTransactions, setAllTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [actionLoading, setActionLoading] = useState(null)
  const [refreshing, setRefreshing] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [pending, drivers, usersSnap, ridesSnap, txSnap] = await Promise.all([
        getPendingDrivers(),
        getAllDrivers(),
        getDocs(query(collection(db, 'users'), limit(100))),
        getDocs(query(collection(db, 'rides'), orderBy('createdAt', 'desc'), limit(50))),
        getDocs(query(collection(db, 'transactions'), orderBy('createdAt', 'desc'), limit(50))),
      ])
      setPendingDrivers(pending)
      setAllDrivers(drivers)
      setAllUsers(usersSnap.docs.map(d => ({ id: d.id, ...d.data() })))
      setAllRides(ridesSnap.docs.map(d => ({ id: d.id, ...d.data() })))
      setAllTransactions(txSnap.docs.map(d => ({ id: d.id, ...d.data() })))
    } catch (e) { console.error(e); setError('Failed to load data. Please refresh.') }
    setLoading(false)
  }, [])

  useEffect(() => { loadData() }, [loadData])

  const refresh = async () => {
    setRefreshing(true)
    await loadData()
    setRefreshing(false)
  }

  const handleDriverAction = async (driverId, action) => {
    setActionLoading(driverId + action)
    try {
      await updateDriverStatus(driverId, action)
      setPendingDrivers(p => p.filter(d => d.id !== driverId))
      setAllDrivers(d => d.map(dr => dr.id === driverId ? { ...dr, status: action } : dr))
    } catch (e) { console.error(e) }
    setActionLoading(null)
  }

  const approvedDrivers = allDrivers.filter(d => d.status === 'approved')
  const onlineDrivers = approvedDrivers.filter(d => d.isOnline)
  const completedRides = allRides.filter(r => r.status === 'completed')
  const totalRevenue = allTransactions.filter(t => t.status === 'success').reduce((s, t) => s + (t.amount || 0), 0)
  const sharedRides = allRides.filter(r => r.isShared)

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl text-slate-900">Admin Dashboard</h1>
          <p className="text-slate-400 text-sm">Manage drivers, rides, and platform analytics</p>
        </div>
        <button onClick={refresh} disabled={refreshing}
          className="flex items-center gap-2 btn-secondary text-sm py-2">
          <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: allUsers.length, icon: Users, color: 'bg-primary-50 text-primary-600', change: `${pendingDrivers.length} pending drivers` },
          { label: 'Drivers', value: approvedDrivers.length, icon: Shield, color: 'bg-slate-100 text-slate-700', change: `${onlineDrivers.length} online now` },
          { label: 'Total Rides', value: allRides.length, icon: Car, color: 'bg-slate-100 text-slate-700', change: `${completedRides.length} completed` },
          { label: 'Revenue', value: `₹${totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'bg-green-50 text-green-600', change: 'Recorded payments' },
        ].map(({ label, value, icon: Icon, color, change }) => (
          <div key={label} className="card p-5 dark:bg-slate-900 dark:border-slate-800">
            <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center mb-3`}>
              <Icon size={18} />
            </div>
            <p className="font-display font-bold text-2xl text-slate-900">{value}</p>
            <p className="text-xs text-slate-400 mt-0.5">{label}</p>
            <p className="text-xs text-emerald-600 font-medium mt-1">{change}</p>
          </div>
        ))}
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-2xl text-sm text-red-700 mb-4">
          <AlertTriangle size={15} aria-hidden="true" /> {error}
        </div>
      )}
      {/* Tabs */}
      <div className="card overflow-hidden">
        <div className="flex border-b border-slate-100 overflow-x-auto">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setTab(id)}
              className={`flex items-center gap-2 flex-1 min-w-max py-3.5 px-4 text-sm font-semibold whitespace-nowrap transition-colors ${
                tab === id ? 'text-primary-600 border-b-2 border-primary-500 bg-primary-50/30' : 'text-slate-500 hover:text-slate-800'
              }`}>
              <Icon size={14} /> {label}
              {id === 'drivers' && pendingDrivers.length > 0 && (
                <span className="ml-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {pendingDrivers.length}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* Overview */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-5">
                {/* Recent Rides */}
                <div>
                  <h3 className="font-display font-semibold text-slate-800 mb-3 text-sm">Recent Rides</h3>
                  {loading ? (
                    <div className="space-y-2">{[1,2,3].map(i=><div key={i} className="h-12 skeleton rounded-xl"/>)}</div>
                  ) : allRides.slice(0, 5).map(ride => (
                    <div key={ride.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl mb-2">
                      <span className="text-lg"><VehicleIcon type={ride.vehicle} size={18} className="text-primary-600" /></span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-slate-800 truncate">{ride.pickup} → {ride.destination}</p>
                        <p className="text-xs text-slate-400">{formatDate(ride.createdAt)}</p>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-md font-medium ${STATUS_COLORS[ride.status] || 'bg-slate-100 text-slate-500'}`}>
                        {STATUS_LABELS[ride.status] || ride.status}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Driver Status */}
                <div>
                  <h3 className="font-display font-semibold text-slate-800 mb-3 text-sm">Driver Status</h3>
                  <div className="space-y-2">
                    {[
                      { label: 'Approved', count: approvedDrivers.length, color: 'bg-emerald-100 text-emerald-700' },
                      { label: 'Pending Review', count: pendingDrivers.length, color: 'bg-amber-100 text-amber-700' },
                      { label: 'Rejected', count: allDrivers.filter(d => d.status === 'rejected').length, color: 'bg-red-100 text-red-600' },
                      { label: 'Currently Online', count: approvedDrivers.filter(d => d.isOnline).length, color: 'bg-primary-100 text-primary-700' },
                    ].map(({ label, count, color }) => (
                      <div key={label} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                        <span className="text-sm text-slate-700">{label}</span>
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-md ${color}`}>{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Shared ride stats */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5">
                <h3 className="font-display font-semibold text-slate-800 mb-4 text-sm flex items-center gap-2">
                  <Users size={15} className="text-primary-600" /> Shared Ride Analytics
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: 'Total Shared', value: sharedRides.length },
                    { label: 'Completed', value: sharedRides.filter(r => r.status === 'completed').length },
                    { label: 'Active', value: sharedRides.filter(r => ['searching','accepted','ongoing'].includes(r.status)).length },
                  ].map(({ label, value }) => (
                    <div key={label} className="text-center">
                      <p className="font-display font-bold text-2xl text-slate-900">{value}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Users */}
          {tab === 'users' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-slate-900 dark:text-white">Registered Users ({allUsers.length})</h3>
              </div>
              {loading ? (
                <div className="space-y-2">{[1,2,3,4].map(i=><div key={i} className="h-12 skeleton rounded-xl"/>)}</div>
              ) : allUsers.length === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">No registered users found.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Role</th>
                        <th>Joined</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allUsers.map(u => (
                        <tr key={u.id}>
                          <td className="font-medium text-slate-900 dark:text-white">{u.name || 'User'}</td>
                          <td className="text-slate-600 dark:text-slate-300">{u.email || '—'}</td>
                          <td className="text-slate-500">{u.phone || '—'}</td>
                          <td><span className="badge badge-slate capitalize">{u.role || 'user'}</span></td>
                          <td className="text-slate-400 text-xs">{formatDate(u.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Driver Approvals */}
          {tab === 'drivers' && (
            <div className="space-y-4">
              {/* Pending */}
              <div>
                <h3 className="font-display font-semibold text-slate-900 mb-3 flex items-center gap-2">
                  Pending Applications
                  {pendingDrivers.length > 0 && (
                    <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-md font-semibold">
                      {pendingDrivers.length}
                    </span>
                  )}
                </h3>
                {loading ? (
                  <div className="space-y-3">{[1,2].map(i=><div key={i} className="h-28 skeleton rounded-xl"/>)}</div>
                ) : pendingDrivers.length === 0 ? (
                  <div className="text-center py-8 bg-slate-50 rounded-2xl">
                    <Shield size={28} className="mx-auto mb-2 text-slate-300" />
                    <p className="text-slate-500 text-sm font-medium">No pending applications</p>
                  </div>
                ) : (
                  pendingDrivers.map(driver => (
                    <DriverApprovalCard key={driver.id} driver={driver}
                      onApprove={() => handleDriverAction(driver.id, 'approved')}
                      onReject={() => handleDriverAction(driver.id, 'rejected')}
                      approving={actionLoading === driver.id + 'approved'}
                      rejecting={actionLoading === driver.id + 'rejected'}
                    />
                  ))
                )}
              </div>

              {/* All drivers */}
              <div>
                <h3 className="font-display font-semibold text-slate-900 mb-3 mt-6">All Drivers ({allDrivers.length})</h3>
                <div className="overflow-x-auto">
                  <table className="table">
                    <thead>
                      <tr className="text-xs text-slate-400 border-b border-slate-100">
                        <th className="text-left py-2 pr-4">Driver</th>
                        <th className="text-left py-2 pr-4">Vehicle</th>
                        <th className="text-left py-2 pr-4">Status</th>
                        <th className="text-left py-2 pr-4">Rating</th>
                        <th className="text-left py-2">Joined</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-ink-50">
                      {allDrivers.map(d => (
                        <tr key={d.id} className="hover:bg-slate-50/70">
                          <td className="py-3 pr-4">
                            <div>
                              <p className="font-medium text-slate-800">{d.name}</p>
                              <p className="text-xs text-slate-400">{d.email}</p>
                            </div>
                          </td>
                          <td className="py-3 pr-4">
                            <span className="mr-1"><VehicleIcon type={d.vehicleType} size={18} className="text-primary-600" /></span>
                            <span className="text-slate-600">{d.vehicleModel}</span>
                          </td>
                          <td className="py-3 pr-4">
                            <span className={`text-xs px-2 py-1 rounded-md font-semibold ${
                              d.status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                              d.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                              'bg-red-100 text-red-600'
                            }`}>
                              {d.status}
                            </span>
                          </td>
                          <td className="py-3 pr-4">
                            <Star size={12} className="inline -mt-0.5 fill-primary-500 text-primary-500" aria-hidden="true" /> {d.rating?.toFixed(1) || 'N/A'}
                          </td>
                          <td className="py-3 text-slate-400 text-xs">{formatDate(d.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* All Rides */}
          {tab === 'rides' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-semibold text-slate-900">All Rides ({allRides.length})</h3>
                <div className="flex gap-2 text-xs">
                  <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded-lg">
                    {completedRides.length} completed
                  </span>
                  <span className="badge badge-brand">
                    {sharedRides.length} shared
                  </span>
                </div>
              </div>
              {loading ? (
                <div className="space-y-2">{[1,2,3,4].map(i=><div key={i} className="h-16 skeleton rounded-xl"/>)}</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="table">
                    <thead>
                      <tr className="text-xs text-slate-400 border-b border-slate-100">
                        <th className="text-left py-2 pr-4">Route</th>
                        <th className="text-left py-2 pr-4">Vehicle</th>
                        <th className="text-left py-2 pr-4">Fare</th>
                        <th className="text-left py-2 pr-4">Status</th>
                        <th className="text-left py-2">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-ink-50">
                      {allRides.map(ride => (
                        <tr key={ride.id} className="hover:bg-slate-50/70">
                          <td className="py-3 pr-4">
                            <p className="font-medium text-slate-800 truncate max-w-[200px]">
                              {ride.pickup} → {ride.destination}
                            </p>
                            {ride.isShared && <span className="text-xs text-primary-600 font-medium">Shared</span>}
                          </td>
                          <td className="py-3 pr-4">
                            <span><VehicleIcon type={ride.vehicle} size={18} className="text-primary-600" /></span>
                            <span className="ml-1 text-slate-600 capitalize">{ride.vehicle}</span>
                          </td>
                          <td className="py-3 pr-4 font-semibold text-slate-900">₹{ride.fare || 'N/A'}</td>
                          <td className="py-3 pr-4">
                            <span className={`text-xs px-2 py-0.5 rounded-md font-medium ${STATUS_COLORS[ride.status] || 'bg-slate-100 text-slate-500'}`}>
                              {STATUS_LABELS[ride.status] || ride.status}
                            </span>
                          </td>
                          <td className="py-3 text-slate-400 text-xs">{formatDate(ride.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Transactions */}
          {tab === 'transactions' && (
            <div>
              <div className="bg-slate-900 rounded-2xl p-5 text-white mb-5">
                <p className="text-slate-300 text-sm mb-1">Total payments recorded</p>
                <p className="font-display font-bold text-4xl">₹{totalRevenue.toLocaleString()}</p>
                <p className="text-slate-400 text-sm mt-1">
                  {allTransactions.filter(t => t.status === 'success').length} successful transactions
                </p>
              </div>

              {loading ? (
                <div className="space-y-2">{[1,2,3].map(i=><div key={i} className="h-12 skeleton rounded-xl"/>)}</div>
              ) : allTransactions.length === 0 ? (
                <div className="text-center py-10 text-slate-400">
                  <DollarSign size={32} className="mx-auto mb-2 opacity-30" />
                  <p className="text-sm font-medium">No transactions yet</p>
                  <p className="text-xs mt-1">Completed payments will appear here</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="table">
                    <thead>
                      <tr className="text-xs text-slate-400 border-b border-slate-100">
                        <th className="text-left py-2 pr-4">Transaction ID</th>
                        <th className="text-left py-2 pr-4">Amount</th>
                        <th className="text-left py-2 pr-4">Method</th>
                        <th className="text-left py-2 pr-4">Status</th>
                        <th className="text-left py-2">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-ink-50">
                      {allTransactions.map(tx => (
                        <tr key={tx.id} className="hover:bg-slate-50/70">
                          <td className="py-3 pr-4 font-mono text-xs text-slate-500">#{tx.id.slice(-8).toUpperCase()}</td>
                          <td className="py-3 pr-4 font-bold text-slate-900">₹{tx.amount}</td>
                          <td className="py-3 pr-4">
                            <span className="capitalize text-slate-600">{tx.method || 'N/A'}</span>
                          </td>
                          <td className="py-3 pr-4">
                            <span className={`text-xs px-2 py-0.5 rounded-md font-medium ${
                              tx.status === 'success' ? 'bg-emerald-100 text-emerald-700' :
                              tx.status === 'failed' ? 'bg-red-100 text-red-600' :
                              'bg-amber-100 text-amber-700'
                            }`}>{tx.status}</span>
                          </td>
                          <td className="py-3 text-slate-400 text-xs">{formatDate(tx.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Analytics */}
          {tab === 'analytics' && (
            <div className="space-y-5">
              <h3 className="font-display font-semibold text-slate-900">Platform Analytics</h3>

              {/* Vehicle breakdown */}
              <div className="grid md:grid-cols-3 gap-4">
                {['bike', 'auto', 'car'].map(vtype => {
                  const count = allRides.filter(r => r.vehicle === vtype).length
                  const pct = allRides.length > 0 ? Math.round((count / allRides.length) * 100) : 0
                  return (
                    <div key={vtype} className="bg-slate-50 rounded-2xl p-5">
                      <div className="flex items-center gap-2 mb-3">
                        <VehicleIcon type={vtype} size={22} className="text-primary-600" />
                        <span className="font-semibold text-slate-800 capitalize">{vtype}</span>
                      </div>
                      <p className="font-display font-bold text-3xl text-slate-900">{count}</p>
                      <p className="text-xs text-slate-400 mt-1">{pct}% of all rides</p>
                      <div className="mt-3 bg-slate-200 rounded-full h-1.5">
                        <div className="bg-primary-500 h-1.5 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Payment methods */}
              <div className="bg-slate-50 rounded-2xl p-5">
                <h4 className="font-semibold text-slate-800 mb-4 text-sm">Payment Methods Used</h4>
                <div className="space-y-2">
                  {['phonepe', 'gpay', 'paytm', 'razorpay', 'cash'].map(method => {
                    const count = allTransactions.filter(t => t.method === method && t.status === 'success').length
                    const pct = allTransactions.length > 0 ? Math.round((count / allTransactions.length) * 100) : 0
                    return (
                      <div key={method} className="flex items-center gap-3">
                        <span className="text-sm text-slate-700 capitalize w-20">{method}</span>
                        <div className="flex-1 bg-slate-200 rounded-full h-2">
                          <div className="bg-primary-400 h-2 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs text-slate-500 w-8 text-right">{count}</span>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Rating Distribution */}
              <div className="bg-slate-50 rounded-2xl p-5">
                <h4 className="font-semibold text-slate-800 mb-4 text-sm flex items-center gap-2">
                  <Star size={14} className="text-primary-400" /> Driver Rating Distribution
                </h4>
                {allDrivers.filter(d => d.rating > 0).length === 0 ? (
                  <p className="text-sm text-slate-400">No ratings yet</p>
                ) : (
                  <div className="space-y-2">
                    {[5,4,3,2,1].map(star => {
                      const count = allDrivers.filter(d => Math.round(d.rating) === star).length
                      const pct = allDrivers.length > 0 ? Math.round((count / allDrivers.length) * 100) : 0
                      return (
                        <div key={star} className="flex items-center gap-3">
                          <span className="text-xs text-slate-600 w-8 flex items-center gap-0.5">{star}<Star size={10} className="fill-amber-400 text-amber-400" aria-hidden="true" /></span>
                          <div className="flex-1 bg-slate-200 rounded-full h-2">
                            <div className="bg-primary-400 h-2 rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="text-xs text-slate-500 w-6 text-right">{count}</span>
                        </div>
                      )
                    })}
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

function DriverApprovalCard({ driver, onApprove, onReject, approving, rejecting }) {
  const [showLicense, setShowLicense] = useState(false)
  return (
    <div className="border border-amber-200 bg-amber-50/40 rounded-2xl p-5">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center text-2xl shrink-0">
          <VehicleIcon type={driver.vehicleType} size={18} className="text-primary-600" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-semibold text-slate-900">{driver.name}</p>
              <p className="text-xs text-slate-400">{driver.email} · {driver.phone}</p>
              <p className="text-xs text-slate-500 mt-1">
                <span className="capitalize">{driver.vehicleType}</span> · {driver.vehicleModel} · {driver.vehicleNumber}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">License: {driver.licenseNumber}</p>
            </div>
            <span className="text-xs text-slate-400 shrink-0">{formatDate(driver.createdAt)}</span>
          </div>

          {driver.licenseUrl && (
            <div className="mt-3">
              <button onClick={() => setShowLicense(!showLicense)}
                className="flex items-center gap-1.5 text-xs text-primary-600 font-medium hover:underline">
                <Eye size={12} /> {showLicense ? 'Hide' : 'View'} License
              </button>
              {showLicense && (
                <img src={driver.licenseUrl} alt="License" className="mt-2 max-h-32 rounded-xl object-cover border border-slate-200" />
              )}
            </div>
          )}

          <div className="flex gap-2 mt-4">
            <button onClick={onReject} disabled={rejecting || approving}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-red-200 bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-100 transition-colors disabled:opacity-50">
              {rejecting ? <Loader size={12} className="animate-spin" /> : <X size={12} />} Reject
            </button>
            <button onClick={onApprove} disabled={approving || rejecting}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 text-white text-xs font-semibold hover:bg-emerald-600 transition-colors disabled:opacity-50">
              {approving ? <Loader size={12} className="animate-spin" /> : <Check size={12} />} Approve
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
