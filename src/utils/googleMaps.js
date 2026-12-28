let loadPromise = null

export const getGoogleMapsKey = () => import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim() || ''

export const hasGoogleMapsKey = () => {
  const key = getGoogleMapsKey()
  return Boolean(key && key !== 'your_google_maps_api_key')
}

/**
 * Dynamically loads the Google Maps JavaScript API (with Places library) once.
 * Resolves to `window.google.maps`, or rejects if no key is configured or loading fails.
 */
export function loadGoogleMaps() {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'))
  if (window.google?.maps) return Promise.resolve(window.google.maps)
  if (!hasGoogleMapsKey()) return Promise.reject(new Error('Missing VITE_GOOGLE_MAPS_API_KEY'))
  if (loadPromise) return loadPromise

  loadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-ridemate-gmaps]')
    if (existing) {
      existing.addEventListener('load', () => window.google?.maps ? resolve(window.google.maps) : reject(new Error('Google Maps unavailable')))
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Maps')))
      return
    }

    const script = document.createElement('script')
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(getGoogleMapsKey())}&libraries=places`
    script.async = true
    script.defer = true
    script.dataset.ridemateGmaps = '1'
    script.onload = () => {
      if (window.google?.maps) resolve(window.google.maps)
      else reject(new Error('Google Maps failed to initialize'))
    }
    script.onerror = () => {
      loadPromise = null
      reject(new Error('Failed to load Google Maps script'))
    }
    document.head.appendChild(script)
  })

  return loadPromise
}
