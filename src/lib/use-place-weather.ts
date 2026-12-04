import { useCallback, useEffect, useRef, useState } from 'react'
import { geocode, type Forecast, type Place } from '@/lib/weather'
import { placeKey, useApp } from '@/lib/app-state'
import { cachedForecast } from '@/lib/use-forecast'

export type PlaceState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'notfound'; query: string }
  | { status: 'ok'; place: Place; forecast: Forecast }

const DEFAULT_PLACE = 'Paris'

export function usePlaceWeather() {
  const { active, setActive } = useApp()
  const [state, setState] = useState<PlaceState>({ status: 'loading' })
  const request = useRef(0)
  const loaded = useRef<string | null>(null)
  const booted = useRef(false)

  const fail = (id: number, error: unknown) => {
    if (id === request.current) {
      setState({ status: 'error', message: error instanceof Error ? error.message : 'Erreur inconnue.' })
    }
  }

  const loadPlace = useCallback(async (place: Place) => {
    const id = ++request.current
    setState({ status: 'loading' })
    try {
      const forecast = await cachedForecast(place.latitude, place.longitude)
      if (id !== request.current) return
      loaded.current = placeKey(place)
      setState({ status: 'ok', place, forecast })
    } catch (error) {
      fail(id, error)
    }
  }, [])

  const search = useCallback(
    async (name: string) => {
      const id = ++request.current
      setState({ status: 'loading' })
      try {
        const place = await geocode(name)
        if (id !== request.current) return
        if (!place) {
          setState({ status: 'notfound', query: name })
          return
        }
        const forecast = await cachedForecast(place.latitude, place.longitude)
        if (id !== request.current) return
        loaded.current = placeKey(place)
        setState({ status: 'ok', place, forecast })
        setActive(place)
      } catch (error) {
        fail(id, error)
      }
    },
    [setActive],
  )

  const locate = useCallback(() => {
    if (!navigator.geolocation) {
      setState({ status: 'error', message: 'Géolocalisation indisponible sur cet appareil.' })
      return
    }
    const id = ++request.current
    setState({ status: 'loading' })
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const place: Place = {
          name: 'Ma position',
          country: '',
          latitude: coords.latitude,
          longitude: coords.longitude,
        }
        cachedForecast(place.latitude, place.longitude)
          .then((forecast) => {
            if (id !== request.current) return
            loaded.current = placeKey(place)
            setState({ status: 'ok', place, forecast })
            setActive(place)
          })
          .catch((error: unknown) => fail(id, error))
      },
      () => {
        if (id === request.current) {
          setState({ status: 'error', message: 'Position indisponible. Autorisez la géolocalisation.' })
        }
      },
    )
  }, [setActive])

  useEffect(() => {
    if (!booted.current) {
      booted.current = true
      if (active) void loadPlace(active)
      else void search(DEFAULT_PLACE)
      return
    }
    if (active && loaded.current !== placeKey(active)) void loadPlace(active)
  }, [active, loadPlace, search])

  return { state, search, locate }
}
