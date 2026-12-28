// Display-only details for each vehicle type. Fares come from FARE_CONFIG in rideService.
// Capacities are the figures shown to riders. Change them here if your fleet differs.
export const VEHICLE_TYPES = ['bike', 'auto', 'car']

export const VEHICLE_META = {
  bike: { capacity: 1, note: 'Solo rides. Shared rides are not available for bikes.' },
  auto: { capacity: 3, note: 'Solo or shared rides.' },
  car:  { capacity: 4, note: 'Solo or shared rides.' },
}

export const capacityLabel = (type) => {
  const n = VEHICLE_META[type]?.capacity
  return n === 1 ? '1 passenger' : `Up to ${n} passengers`
}

export const seatsLabel = (type) => {
  const n = VEHICLE_META[type]?.capacity
  return `${n} seat${n === 1 ? '' : 's'}`
}
