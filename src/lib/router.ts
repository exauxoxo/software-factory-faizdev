import { useEffect, useState } from 'react'
import type { Place } from '@/lib/weather'

export type Route =
  | { name: 'today' }
  | { name: 'search' }
  | { name: 'cities' }
  | { name: 'settings' }
  | { name: 'place'; place: Place }
  | { name: 'day'; place: Place; date: string }

function toPlace(params: URLSearchParams): Place | null {
  const latitude = Number(params.get('lat'))
  const longitude = Number(params.get('lon'))
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null
  return {
    name: params.get('name') || 'Lieu',
    country: params.get('country') || '',
    latitude,
    longitude,
  }
}

export function parseHash(hash: string): Route {
  const [path, query = ''] = (hash.replace(/^#/, '') || '/').split('?')
  const params = new URLSearchParams(query)
  const place = toPlace(params)
  const date = params.get('date')

  if (path === '/recherche') return { name: 'search' }
  if (path === '/villes') return { name: 'cities' }
  if (path === '/parametres') return { name: 'settings' }
  if (path === '/lieu' && place) return { name: 'place', place }
  if (path === '/jour' && place && date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return { name: 'day', place, date }
  }
  return { name: 'today' }
}

const placeQuery = (place: Place) =>
  new URLSearchParams({
    lat: String(place.latitude),
    lon: String(place.longitude),
    name: place.name,
    country: place.country,
  }).toString()

export const href = {
  today: '#/',
  search: '#/recherche',
  cities: '#/villes',
  settings: '#/parametres',
  place: (place: Place) => `#/lieu?${placeQuery(place)}`,
  day: (place: Place, date: string) => `#/jour?${placeQuery(place)}&date=${date}`,
}

export function navigate(target: string) {
  window.location.hash = target
}

export const routeKey = (route: Route) => {
  if (route.name === 'place') return `place-${route.place.latitude}-${route.place.longitude}`
  if (route.name === 'day') return `day-${route.place.latitude}-${route.place.longitude}-${route.date}`
  return route.name
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(window.location.hash))

  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return route
}
