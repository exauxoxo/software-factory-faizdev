import { createContext, useContext } from 'react'
import type { Place } from '@/lib/weather'
import { DEFAULT_UNITS, type Units } from '@/lib/units'

export interface AppValue {
  active: Place | null
  favourites: Place[]
  recents: Place[]
  units: Units
  setActive: (place: Place | null) => void
  toggleFavourite: (place: Place) => void
  removeFavourite: (place: Place) => void
  addRecent: (place: Place) => void
  clearRecents: () => void
  setUnits: (units: Units) => void
  reset: () => void
}

export interface Persisted {
  active: Place | null
  favourites: Place[]
  recents: Place[]
  units: Units
}

export const STORAGE_KEY = 'ciel:state'

export const EMPTY_STATE: Persisted = { active: null, favourites: [], recents: [], units: DEFAULT_UNITS }

export const placeKey = (place: Place) => `${place.latitude.toFixed(3)},${place.longitude.toFixed(3)}`

export const samePlace = (a: Place, b: Place) => placeKey(a) === placeKey(b)

const isPlace = (value: unknown): value is Place => {
  if (typeof value !== 'object' || value === null) return false
  const p = value as Record<string, unknown>
  return typeof p.name === 'string' && typeof p.country === 'string' && Number.isFinite(p.latitude) && Number.isFinite(p.longitude)
}

const placeList = (value: unknown): Place[] => (Array.isArray(value) ? value.filter(isPlace) : [])

export function loadState(): Persisted {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY_STATE
    const data: unknown = JSON.parse(raw)
    if (typeof data !== 'object' || data === null) return EMPTY_STATE
    const d = data as Record<string, unknown>
    const units = d.units as Record<string, unknown> | undefined
    return {
      active: isPlace(d.active) ? d.active : null,
      favourites: placeList(d.favourites),
      recents: placeList(d.recents),
      units: {
        temp: units?.temp === 'f' ? 'f' : 'c',
        wind: units?.wind === 'mph' ? 'mph' : 'kmh',
      },
    }
  } catch {
    return EMPTY_STATE
  }
}

export function saveState(state: Persisted) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Stockage bloqué : l'état reste valable pour la session.
  }
}

export const AppContext = createContext<AppValue | null>(null)

export function useApp(): AppValue {
  const value = useContext(AppContext)
  if (!value) throw new Error('useApp doit être utilisé dans AppProvider')
  return value
}
