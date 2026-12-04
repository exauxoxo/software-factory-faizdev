import { useEffect, useState } from 'react'
import { getForecast, type Forecast, type Place } from '@/lib/weather'

interface Entry {
  at: number
  forecast: Forecast
}

const TTL = 10 * 60 * 1000
const CACHE = new Map<string, Entry>()
const key = (latitude: number, longitude: number) => `${latitude.toFixed(3)},${longitude.toFixed(3)}`

export function clearForecastCache() {
  CACHE.clear()
}

export async function cachedForecast(latitude: number, longitude: number): Promise<Forecast> {
  const k = key(latitude, longitude)
  const hit = CACHE.get(k)
  if (hit && Date.now() - hit.at < TTL) return hit.forecast
  const forecast = await getForecast(latitude, longitude)
  CACHE.set(k, { at: Date.now(), forecast })
  return forecast
}

export type ForecastState =
  | { status: 'loading' }
  | { status: 'ok'; forecast: Forecast }
  | { status: 'error'; message: string }

export function useForecast(place: Place | null): ForecastState {
  const [state, setState] = useState<ForecastState>({ status: 'loading' })

  useEffect(() => {
    if (!place) return
    let alive = true
    setState({ status: 'loading' })
    cachedForecast(place.latitude, place.longitude)
      .then((forecast) => alive && setState({ status: 'ok', forecast }))
      .catch((error: unknown) => {
        if (alive) setState({ status: 'error', message: error instanceof Error ? error.message : 'Erreur inconnue.' })
      })
    return () => {
      alive = false
    }
  }, [place])

  return state
}
