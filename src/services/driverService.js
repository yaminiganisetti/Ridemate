import {
  collection, doc, addDoc, updateDoc, getDocs,
  getDoc, query, where, orderBy, onSnapshot, serverTimestamp, setDoc
} from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { db, storage } from '../firebase/config'
import { SEED_DRIVERS } from '../data/seedDrivers'
import { calculateDistance } from '../utils/mapUtils'

export const DEFAULT_DRIVER_RADIUS_KM = 5

export const registerDriver = async (uid, driverData, licenseFile) => {
  let licenseUrl = ''
  if (licenseFile) {
    const storageRef = ref(storage, `licenses/${uid}/${licenseFile.name}`)
    const snap = await uploadBytes(storageRef, licenseFile)
    licenseUrl = await getDownloadURL(snap.ref)
  }
  await setDoc(doc(db, 'drivers', uid), {
    uid,
    ...driverData,
    licenseUrl,
    status: 'pending',   // pending | approved | rejected
    isOnline: false,
    rating: 0,
    ratingCount: 0,
    totalRides: 0,
    totalEarnings: 0,
    currentLocation: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  // Update user role to driver
  await updateDoc(doc(db, 'users', uid), { role: 'driver' })
}

export const updateDriverStatus = async (driverId, status) => {
  await updateDoc(doc(db, 'drivers', driverId), {
    status, updatedAt: serverTimestamp()
  })
  // Send notification
  await addDoc(collection(db, 'notifications'), {
    userId: driverId,
    type: status === 'approved' ? 'driver_approved' : 'driver_rejected',
    title: status === 'approved' ? 'Application approved' : 'Application Rejected',
    body: status === 'approved'
      ? 'Congratulations! You can now start accepting rides.'
      : 'Your driver application was not approved. Please contact support.',
    read: false,
    createdAt: serverTimestamp(),
  })
}

export const toggleDriverOnline = async (driverId, isOnline) => {
  await updateDoc(doc(db, 'drivers', driverId), {
    isOnline, updatedAt: serverTimestamp()
  })
}

export const updateDriverLocation = async (driverId, lat, lng) => {
  await updateDoc(doc(db, 'drivers', driverId), {
    currentLocation: { lat, lng },
    updatedAt: serverTimestamp(),
  })
}

export const getDriverProfile = async (driverId) => {
  const snap = await getDoc(doc(db, 'drivers', driverId))
  return snap.exists() ? { id: snap.id, ...snap.data() } : null
}

export const getPendingDrivers = async () => {
  const q = query(
    collection(db, 'drivers'),
    where('status', '==', 'pending'),
    orderBy('createdAt', 'desc')
  )
  const snaps = await getDocs(q)
  return snaps.docs.map(d => ({ id: d.id, ...d.data() }))
}

export const getAllDrivers = async () => {
  const snaps = await getDocs(collection(db, 'drivers'))
  return snaps.docs.map(d => ({ id: d.id, ...d.data() }))
}

export const subscribeToDriverLocation = (driverId, callback) => {
  return onSnapshot(doc(db, 'drivers', driverId), (snap) => {
    if (snap.exists()) callback(snap.data().currentLocation)
  })
}

/**
 * Finds approved online drivers (both Firestore and stationed seed drivers)
 * within `serviceRadiusKm` of `pickupCoords`.
 */
export const findNearbyDrivers = async (pickupCoords, vehicleType = null, maxRadiusKm = DEFAULT_DRIVER_RADIUS_KM) => {
  if (!pickupCoords || !Number.isFinite(pickupCoords.lat) || !Number.isFinite(pickupCoords.lng)) {
    return []
  }

  let firestoreDrivers = []
  try {
    firestoreDrivers = await getAllDrivers()
  } catch {
    firestoreDrivers = []
  }

  const seen = new Set(firestoreDrivers.map(d => d.uid || d.id))
  const combined = [
    ...firestoreDrivers,
    ...SEED_DRIVERS.filter(sd => !seen.has(sd.id)),
  ]

  return combined
    .filter(d => d.status === 'approved' && d.isOnline)
    .filter(d => !vehicleType || d.vehicleType === vehicleType)
    .map(d => {
      const loc = d.currentLocation
      if (!loc || !Number.isFinite(loc.lat) || !Number.isFinite(loc.lng)) return null
      const distanceKm = calculateDistance(pickupCoords.lat, pickupCoords.lng, loc.lat, loc.lng)
      const radius = Number(d.serviceRadiusKm) || maxRadiusKm
      if (distanceKm > radius) return null
      return { ...d, distanceKm }
    })
    .filter(Boolean)
    .sort((a, b) => a.distanceKm - b.distanceKm)
}

/**
 * Filters pending ride requests so a driver only sees rides booked within their service radius.
 */
export const filterRidesWithinRadius = (rides, driverLocation, radiusKm = DEFAULT_DRIVER_RADIUS_KM) => {
  if (!driverLocation || !Number.isFinite(driverLocation.lat) || !Number.isFinite(driverLocation.lng)) {
    return []
  }
  return rides
    .map(ride => {
      const p = ride.pickupCoords
      if (!p || !Number.isFinite(p.lat) || !Number.isFinite(p.lng)) return null
      const distanceKm = calculateDistance(driverLocation.lat, driverLocation.lng, p.lat, p.lng)
      const limitKm = Number(ride.serviceRadiusKm) || radiusKm
      if (distanceKm > limitKm) return null
      return { ...ride, driverDistanceKm: distanceKm }
    })
    .filter(Boolean)
    .sort((a, b) => a.driverDistanceKm - b.driverDistanceKm)
}
