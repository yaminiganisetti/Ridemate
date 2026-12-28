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

function LeafletFallbackMap({
  center,
  pickup,
  destination,
  pickupLabel,
  destinationLabel,
  interactive,
  padTop,
  padBottom,
  className,
  onMapClick,
  onPickupDrag,
  onDestinationDrag,
}) {
  const elRef = useRef(null)
  const mapRef = useRef(null)
  const groupRef = useRef(null)
  const clickCbRef = useRef(onMapClick)
  const pickupDragRef = useRef(onPickupDrag)
  const destDragRef = useRef(onDestinationDrag)

  clickCbRef.current = onMapClick
  pickupDragRef.current = onPickupDrag
  destDragRef.current = onDestinationDrag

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
    map.on('click', (e) => {
      clickCbRef.current?.({ lat: e.latlng.lat, lng: e.latlng.lng })
    })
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
    if (pickup) {
      const m = L.marker([pickup.lat, pickup.lng], {
        icon: leafletPin('pickup'),
        keyboard: false,
        draggable: Boolean(interactive && pickupDragRef.current),
      }).addTo(group)
      if (pickupLabel) m.bindPopup(`<strong>Pickup</strong><br/>${pickupLabel}`)
      if (interactive && pickupDragRef.current) {
        m.on('dragend', () => {
          const p = m.getLatLng()
          pickupDragRef.current?.({ lat: p.lat, lng: p.lng })
        })
      }
      points.push([pickup.lat, pickup.lng])
    }
    if (destination) {
      const m = L.marker([destination.lat, destination.lng], {
        icon: leafletPin('dest'),
        keyboard: false,
        draggable: Boolean(interactive && destDragRef.current),
      }).addTo(group)
      if (destinationLabel) m.bindPopup(`<strong>Destination</strong><br/>${destinationLabel}`)
      if (interactive && destDragRef.current) {
        m.on('dragend', () => {
          const p = m.getLatLng()
          destDragRef.current?.({ lat: p.lat, lng: p.lng })
        })
      }
      points.push([destination.lat, destination.lng])
    }
    if (points.length === 2) {
      L.polyline(points, { color: '#F97316', weight: 4, opacity: 0.95, lineCap: 'round', className: 'rm-route' }).addTo(group)
      map.fitBounds(points, { paddingTopLeft: [56, padTop], paddingBottomRight: [56, padBottom], maxZoom: 15 })
    } else if (points.length === 1) {
      map.setView(points[0], 14)
    } else {
      map.setView([center.lat, center.lng], 13)
    }
  }, [pickup?.lat, pickup?.lng, destination?.lat, destination?.lng, pickupLabel, destinationLabel, center.lat, center.lng, padTop, padBottom, interactive]) // eslint-disable-line react-hooks/exhaustive-deps

  return <div ref={elRef} className={`rm-map ${onMapClick ? 'cursor-crosshair' : ''} ${className}`} role="region" aria-label="Map" />
}

function GoogleRideMap({
  center,
  pickup,
  destination,
  pickupLabel,
  destinationLabel,
  interactive,
  padTop,
  padBottom,
  className,
  onMapClick,
  onPickupDrag,
  onDestinationDrag,
  onRouteInfo,
  onError,
}) {
  const elRef = useRef(null)
  const mapRef = useRef(null)
  const markersRef = useRef([])
  const infoWindowRef = useRef(null)
  const polylineRef = useRef(null)
  const rendererRef = useRef(null)
  const [ready, setReady] = useState(false)

  const clickCbRef = useRef(onMapClick)
  const pickupDragRef = useRef(onPickupDrag)
  const destDragRef = useRef(onDestinationDrag)
  const routeInfoRef = useRef(onRouteInfo)

  clickCbRef.current = onMapClick
  pickupDragRef.current = onPickupDrag
  destDragRef.current = onDestinationDrag
  routeInfoRef.current = onRouteInfo

  useEffect(() => {
    let cancelled = false
    let clickListener = null
    loadGoogleMaps()
      .then((gmaps) => {
        if (cancelled || !elRef.current) return
        const map = new gmaps.Map(elRef.current, {
          center,
          zoom: 13,
          disableDefaultUI: true,
          zoomControl: interactive,
          fullscreenControl: interactive,
          draggable: interactive,
          gestureHandling: interactive ? 'cooperative' : 'none',
          scrollwheel: false,
          clickableIcons: false,
          draggableCursor: clickCbRef.current ? 'crosshair' : undefined,
          styles: MAP_STYLES,
        })
        infoWindowRef.current = new gmaps.InfoWindow()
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
        clickListener = map.addListener('click', (e) => {
          if (e.latLng) {
            clickCbRef.current?.({ lat: e.latLng.lat(), lng: e.latLng.lng() })
          }
        })
        mapRef.current = map
        setReady(true)
      })
      .catch(() => {
        if (!cancelled) onError?.()
      })

    return () => {
      cancelled = true
      clickListener?.remove?.()
      infoWindowRef.current?.close?.()
      markersRef.current.forEach(m => m.setMap(null))
      markersRef.current = []
      polylineRef.current?.setMap(null)
      rendererRef.current?.setMap(null)
      mapRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!ready || !mapRef.current) return
    mapRef.current.setOptions({
      draggableCursor: onMapClick ? 'crosshair' : undefined,
    })
  }, [ready, onMapClick])

  useEffect(() => {
    if (!ready || !mapRef.current || !window.google?.maps) return
    const gmaps = window.google.maps
    const map = mapRef.current

    markersRef.current.forEach(m => m.setMap(null))
    markersRef.current = []
    polylineRef.current?.setMap(null)
    polylineRef.current = null
    rendererRef.current?.setDirections({ routes: [] })
    infoWindowRef.current?.close?.()

    const addMarker = (position, kind, label, onDrag) => {
      const marker = new gmaps.Marker({
        position,
        map,
        title: kind === 'pickup' ? 'Pickup (drag to adjust)' : 'Destination (drag to adjust)',
        draggable: Boolean(interactive && onDrag),
        animation: gmaps.Animation.DROP,
        icon: {
          path: gmaps.SymbolPath.CIRCLE,
          scale: 9,
          fillColor: kind === 'pickup' ? '#FFFFFF' : '#EA580C',
          fillOpacity: 1,
          strokeColor: kind === 'pickup' ? '#F97316' : '#FFFFFF',
          strokeWeight: kind === 'pickup' ? 4 : 3,
        },
      })
      if (label) {
        marker.addListener('click', () => {
          infoWindowRef.current?.setContent(
            `<div style="font-family:Inter,sans-serif;font-size:12px;line-height:1.4;max-width:200px">` +
            `<div style="font-weight:600;color:#1C1917;margin-bottom:2px">${kind === 'pickup' ? 'Pickup' : 'Destination'}</div>` +
            `<div style="color:#57534E">${label.replace(/</g, '&lt;')}</div>` +
            `</div>`
          )
          infoWindowRef.current?.open(map, marker)
        })
      }
      if (interactive && onDrag) {
        marker.addListener('dragend', (e) => {
          if (e.latLng) onDrag({ lat: e.latLng.lat(), lng: e.latLng.lng() })
        })
      }
      markersRef.current.push(marker)
    }

    if (pickup) addMarker(pickup, 'pickup', pickupLabel, pickupDragRef.current)
    if (destination) addMarker(destination, 'dest', destinationLabel, destDragRef.current)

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
            const leg = result.routes?.[0]?.legs?.[0]
            if (leg?.distance?.value && leg?.duration?.value) {
              routeInfoRef.current?.({
                distanceKm: Math.max(leg.distance.value / 1000, 0.5),
                durationMin: Math.max(Math.round(leg.duration.value / 60), 1),
                distanceText: leg.distance.text,
                durationText: leg.duration.text,
                source: 'google',
              })
            }
          } else if (mapRef.current) {
            routeInfoRef.current?.(null)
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
      routeInfoRef.current?.(null)
      map.setCenter(pickup || destination)
      map.setZoom(14)
    } else {
      routeInfoRef.current?.(null)
      map.setCenter(center)
      map.setZoom(13)
    }
  }, [ready, pickup?.lat, pickup?.lng, destination?.lat, destination?.lng, pickupLabel, destinationLabel, center.lat, center.lng, padTop, padBottom, interactive]) // eslint-disable-line react-hooks/exhaustive-deps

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
