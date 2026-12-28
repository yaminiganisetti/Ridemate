import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { hasGoogleMapsKey, loadGoogleMaps } from '../../utils/googleMaps'

const MAP_STYLES = [
  { featureType: 'poi.business', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
]

const leafletPin = (kind) => L.divIcon({
  className: 'rm-pin',
  html: `<span class="rm-pin-${kind}"></span>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
})

function LeafletFallbackMap({ center, pickup, destination, interactive, padTop, padBottom, className }) {
  const elRef = useRef(null)
  const mapRef = useRef(null)
  const groupRef = useRef(null)

  useEffect(() => {
    const map = L.map(elRef.current, {
      center: [center.lat, center.lng],
      zoom: 13,
      zoomControl: interactive,
      dragging: interactive,
      touchZoom: interactive,
      doubleClickZoom: interactive,
      keyboard: interactive,
      scrollWheelZoom: false,
      boxZoom: false,
      attributionControl: false,
    })
    L.control.attribution({ prefix: false }).addTo(map)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
    }).addTo(map)
    groupRef.current = L.layerGroup().addTo(map)
    mapRef.current = map

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => map.invalidateSize()) : null
    ro?.observe(elRef.current)
    return () => { ro?.disconnect(); map.remove(); mapRef.current = null }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const map = mapRef.current
    const group = groupRef.current
    if (!map || !group) return
    group.clearLayers()
    const points = []
    if (pickup) { L.marker([pickup.lat, pickup.lng], { icon: leafletPin('pickup'), keyboard: false }).addTo(group); points.push([pickup.lat, pickup.lng]) }
    if (destination) { L.marker([destination.lat, destination.lng], { icon: leafletPin('dest'), keyboard: false }).addTo(group); points.push([destination.lat, destination.lng]) }
    if (points.length === 2) {
      L.polyline(points, { color: '#F97316', weight: 4, opacity: 0.95, lineCap: 'round', className: 'rm-route' }).addTo(group)
      map.fitBounds(points, { paddingTopLeft: [56, padTop], paddingBottomRight: [56, padBottom], maxZoom: 15 })
    } else if (points.length === 1) {
      map.setView(points[0], 14)
    } else {
      map.setView([center.lat, center.lng], 13)
    }
  }, [pickup?.lat, pickup?.lng, destination?.lat, destination?.lng, center.lat, center.lng, padTop, padBottom]) // eslint-disable-line react-hooks/exhaustive-deps

  return <div ref={elRef} className={`rm-map ${className}`} role="region" aria-label="Map" />
}

function GoogleRideMap({ center, pickup, destination, interactive, padTop, padBottom, className, onError }) {
  const elRef = useRef(null)
  const mapRef = useRef(null)
  const markersRef = useRef([])
  const polylineRef = useRef(null)
  const rendererRef = useRef(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    loadGoogleMaps()
      .then((gmaps) => {
        if (cancelled || !elRef.current) return
        const map = new gmaps.Map(elRef.current, {
          center,
          zoom: 13,
          disableDefaultUI: true,
          zoomControl: interactive,
          draggable: interactive,
          gestureHandling: interactive ? 'cooperative' : 'none',
          scrollwheel: false,
          styles: MAP_STYLES,
        })
        rendererRef.current = new gmaps.DirectionsRenderer({
          map,
          suppressMarkers: true,
          preserveViewport: true,
          polylineOptions: {
            strokeColor: '#F97316',
            strokeOpacity: 0.95,
            strokeWeight: 4,
          },
        })
        mapRef.current = map
        setReady(true)
      })
      .catch(() => {
        if (!cancelled) onError?.()
      })

    return () => {
      cancelled = true
      markersRef.current.forEach(m => m.setMap(null))
      markersRef.current = []
      polylineRef.current?.setMap(null)
      rendererRef.current?.setMap(null)
      mapRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!ready || !mapRef.current || !window.google?.maps) return
    const gmaps = window.google.maps
    const map = mapRef.current

    // Clear previous overlays
    markersRef.current.forEach(m => m.setMap(null))
    markersRef.current = []
    polylineRef.current?.setMap(null)
    polylineRef.current = null
    rendererRef.current?.setDirections({ routes: [] })

    if (pickup) {
      markersRef.current.push(new gmaps.Marker({
        position: pickup,
        map,
        title: 'Pickup',
        icon: {
          path: gmaps.SymbolPath.CIRCLE,
          scale: 8,
          fillColor: '#FFFFFF',
          fillOpacity: 1,
          strokeColor: '#F97316',
          strokeWeight: 4,
        },
      }))
    }

    if (destination) {
      markersRef.current.push(new gmaps.Marker({
        position: destination,
        map,
        title: 'Destination',
        icon: {
          path: gmaps.SymbolPath.CIRCLE,
          scale: 8,
          fillColor: '#EA580C',
          fillOpacity: 1,
          strokeColor: '#FFFFFF',
          strokeWeight: 3,
        },
      }))
    }

    if (pickup && destination) {
      const bounds = new gmaps.LatLngBounds()
      bounds.extend(pickup)
      bounds.extend(destination)
      map.fitBounds(bounds, { top: padTop, bottom: padBottom, left: 48, right: 48 })

      const directions = new gmaps.DirectionsService()
      directions.route(
        {
          origin: pickup,
          destination,
          travelMode: gmaps.TravelMode.DRIVING,
        },
        (result, status) => {
          if (status === 'OK' && result && rendererRef.current) {
            rendererRef.current.setDirections(result)
            if (result.routes?.[0]?.bounds) {
              map.fitBounds(result.routes[0].bounds, { top: padTop, bottom: padBottom, left: 48, right: 48 })
            }
          } else if (mapRef.current) {
            // Fallback straight line if Directions API isn't enabled on the key
            polylineRef.current = new gmaps.Polyline({
              path: [pickup, destination],
              geodesic: true,
              strokeColor: '#F97316',
              strokeOpacity: 0.95,
              strokeWeight: 4,
              map: mapRef.current,
            })
          }
        }
      )
    } else if (pickup || destination) {
      map.setCenter(pickup || destination)
      map.setZoom(14)
    } else {
      map.setCenter(center)
      map.setZoom(13)
    }
  }, [ready, pickup?.lat, pickup?.lng, destination?.lat, destination?.lng, center.lat, center.lng, padTop, padBottom]) // eslint-disable-line react-hooks/exhaustive-deps

  return <div ref={elRef} className={`rm-map ${className}`} role="region" aria-label="Google Map" />
}

/**
 * Renders Google Maps when VITE_GOOGLE_MAPS_API_KEY is configured,
 * and falls back to OpenStreetMap (Leaflet) if the key is missing or fails to load.
 */
export default function RideMap(props) {
  const [useFallback, setUseFallback] = useState(!hasGoogleMapsKey())

  if (useFallback) {
    return <LeafletFallbackMap {...props} />
  }
  return <GoogleRideMap {...props} onError={() => setUseFallback(true)} />
}
