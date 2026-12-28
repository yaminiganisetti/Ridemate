import { useState } from 'react'
import VehicleIcon from './VehicleIcon'

// Looks for /images/vehicles/<type>.webp, then .jpg, then .png (put your own licensed photos in public/images/vehicles).
// If none exists the slot shows a plain icon, so nothing ever renders broken.
const EXTENSIONS = ['jpg', 'webp', 'png']

export default function VehicleImage({ type, label, className = '', iconSize = 40 }) {
  const [attempt, setAttempt] = useState(0)
  const hasPhoto = attempt < EXTENSIONS.length

  return (
    <div className={`relative overflow-hidden bg-slate-100 dark:bg-slate-800 flex items-center justify-center ${className}`}>
      {hasPhoto ? (
        <img
          src={`/images/vehicles/${type}.${EXTENSIONS[attempt]}`}
          alt={label || type}
          loading="lazy"
          decoding="async"
          onError={() => setAttempt(a => a + 1)}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      ) : (
        <VehicleIcon type={type} size={iconSize} className="text-primary-500" />
      )}
    </div>
  )
}
