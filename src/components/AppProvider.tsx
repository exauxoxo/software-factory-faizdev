import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Place } from '@/lib/weather'
import { AppContext, EMPTY_STATE, STORAGE_KEY, loadState, samePlace, saveState, type Persisted } from '@/lib/app-state'

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Persisted>(loadState)

  useEffect(() => {
    saveState(state)
  }, [state])

  const setActive = useCallback((active: Place | null) => setState((s) => ({ ...s, active })), [])

  const removeFavourite = useCallback(
    (place: Place) => setState((s) => ({ ...s, favourites: s.favourites.filter((p) => !samePlace(p, place)) })),
    [],
  )

  const toggleFavourite = useCallback(
    (place: Place) =>
      setState((s) =>
        s.favourites.some((p) => samePlace(p, place))
          ? { ...s, favourites: s.favourites.filter((p) => !samePlace(p, place)) }
          : { ...s, favourites: [place, ...s.favourites] },
      ),
    [],
  )

  const addRecent = useCallback(
    (place: Place) =>
      setState((s) => ({ ...s, recents: [place, ...s.recents.filter((p) => !samePlace(p, place))].slice(0, 6) })),
    [],
  )

  const clearRecents = useCallback(() => setState((s) => ({ ...s, recents: [] })), [])

  const setUnits = useCallback((units: Persisted['units']) => setState((s) => ({ ...s, units })), [])

  const reset = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Stockage bloqué : on réinitialise quand même la session.
    }
    setState(EMPTY_STATE)
  }, [])

  const value = useMemo(
    () => ({
      ...state,
      setActive,
      toggleFavourite,
      removeFavourite,
      addRecent,
      clearRecents,
      setUnits,
      reset,
    }),
    [state, setActive, toggleFavourite, removeFavourite, addRecent, clearRecents, setUnits, reset],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
