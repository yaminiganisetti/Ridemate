import { Bike, Car, CarTaxiFront } from 'lucide-react'

// Lucide has no auto-rickshaw glyph, so autos use the taxi icon.
const ICONS = { bike: Bike, auto: CarTaxiFront, car: Car }

export default function VehicleIcon({ type, size = 18, className = '' }) {
  const Icon = ICONS[type] || Car
  return <Icon size={size} className={className} aria-hidden="true" />
}
