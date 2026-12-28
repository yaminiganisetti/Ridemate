import { lazy, Suspense } from 'react'
import locations from '../../data/locations.json'

// Map is loaded lazily only when rendered.
const RideMap = lazy(() => import('./RideMap'))

// Default centre comes from the operating-area data (the Nalchangam origin), not a hardcoded city.
const origin = locations.find(l => l.isOrigin) || locations[0]
export const DEFAULT_CENTER = { lat: origin.lat, lng: origin.lng }

export default function MapView({
  pickup,
  destination,
  pickupLabel,
  destinationLabel,
  interactive = true,
  padTop,
  padBottom,
  className = '',
  onMapClick,
  onPickupDrag,
  onDestinationDrag,
  onRouteInfo,
}) {
  return (
    <Suspense fallback={<div className={`skeleton w-full h-full ${className}`} aria-hidden="true" />}>
      <RideMap
        center={DEFAULT_CENTER}
        pickup={pickup}
        destination={destination}
        pickupLabel={pickupLabel}
        destinationLabel={destinationLabel}
        interactive={interactive}
        padTop={padTop}
        padBottom={padBottom}
        className={className}
        onMapClick={onMapClick}
        onPickupDrag={onPickupDrag}
        onDestinationDrag={onDestinationDrag}
        onRouteInfo={onRouteInfo}
      />
    </Suspense>
  )
}
