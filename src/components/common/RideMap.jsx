import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const pin = (kind) => L.divIcon({
  className: 'rm-pin',
  html: `<span class="rm-pin-${kind}"></span>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
})

/**
 * A real OpenStreetMap map. Shows pickup and destination markers and an orange line between them.
 * The line is straight, matching how the app measures distance. It is not a driving route.
 */
export default function RideMap({ center, pickup, destination, interactive = true, padTop = 128, padBottom = 48, className = '' }) {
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
      scrollWheelZoom: false, // never hijack page scrolling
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
    if (pickup) { L.marker([pickup.lat, pickup.lng], { icon: pin('pickup'), keyboard: false }).addTo(group); points.push([pickup.lat, pickup.lng]) }
    if (destination) { L.marker([destination.lat, destination.lng], { icon: pin('dest'), keyboard: false }).addTo(group); points.push([destination.lat, destination.lng]) }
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
