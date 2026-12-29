import { useEffect, useId, useRef, useState } from 'react'
import { Loader, MapPin } from 'lucide-react'
import { searchLocations } from '../../utils/locationSearch'

/** Text input with local-first place suggestions (same search the booking page uses). */
export default function LocationInput({ value, onChange, onSelect, placeholder, label, leading, trailing, className = '' }) {
  const listId = useId()
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState([])
  const [busy, setBusy] = useState(false)
  const [active, setActive] = useState(-1)
  const timer = useRef(null)
  const wrap = useRef(null)
  const justPicked = useRef(false)

  useEffect(() => {
    if (justPicked.current) { justPicked.current = false; return }
    clearTimeout(timer.current)
    const q = (value || '').trim()
    if (q.length < 2) { setItems([]); setOpen(false); setBusy(false); return }
    setBusy(true)
    timer.current = setTimeout(async () => {
      try { setItems((await searchLocations(q)).slice(0, 6)); setOpen(true); setActive(-1) }
      catch { setItems([]) }
      setBusy(false)
    }, 250)
    return () => clearTimeout(timer.current)
  }, [value])

  useEffect(() => {
    const close = (e) => { if (wrap.current && !wrap.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const pick = (s) => { justPicked.current = true; onChange(s.name); onSelect?.(s); setOpen(false); setItems([]) }

  const onKeyDown = (e) => {
    if (e.key === 'Escape') { setOpen(false); return }
    if (!open || !items.length) return
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(i => (i + 1) % items.length) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(i => (i <= 0 ? items.length - 1 : i - 1)) }
    else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); pick(items[active]) }
  }

  return (
    <div ref={wrap} className={`relative ${className}`}>
      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none flex items-center z-10">{leading}</span>
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        onFocus={() => items.length && setOpen(true)}
        placeholder={placeholder}
        aria-label={label}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        autoComplete="off"
        className="input pl-9 pr-10"
      />
      {busy ? (
        <Loader size={14} className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-slate-400" aria-hidden="true" />
      ) : trailing ? (
        <span className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center z-10">{trailing}</span>
      ) : null}
      {open && items.length > 0 && (
        <ul id={listId} role="listbox" className="absolute left-0 right-0 top-full mt-1 z-30 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-dropdown overflow-hidden animate-slide-down">
          {items.map((s, i) => (
            <li key={`${s.id}-${i}`} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseDown={e => e.preventDefault()}
                onClick={() => pick(s)}
                className={`w-full text-left px-3.5 py-2.5 flex items-start gap-2.5 border-b border-slate-100 dark:border-slate-800 last:border-0 transition-colors ${i === active ? 'bg-slate-100 dark:bg-slate-800' : 'hover:bg-slate-50 dark:hover:bg-slate-800/70'}`}
              >
                <MapPin size={13} className={`mt-1 shrink-0 ${s.source === 'local' ? 'text-primary-600' : 'text-slate-300'}`} aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-slate-800 dark:text-slate-100 truncate">{s.name}</span>
                  {s.tamilName && <span className="block text-xs text-slate-500 truncate">{s.tamilName}</span>}
                  <span className="block text-xs text-slate-400 truncate">{[s.district, s.state].filter(Boolean).join(', ')}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
