export interface Place {
  name: string
  country: string
  latitude: number
  longitude: number
}

export interface Forecast {
  current: {
    time: string
    temperature_2m: number
    apparent_temperature: number
    relative_humidity_2m: number
    wind_speed_10m: number
    weather_code: number
    is_day: number
    precipitation?: number
    cloud_cover?: number
    surface_pressure?: number
    wind_gusts_10m?: number
    wind_direction_10m?: number
  }
  hourly: {
    time: string[]
    temperature_2m: number[]
    weather_code: number[]
    is_day: number[]
    precipitation_probability?: number[]
    precipitation?: number[]
    uv_index?: number[]
    cloud_cover?: number[]
    wind_speed_10m?: number[]
  }
  daily: {
    time: string[]
    weather_code: number[]
    temperature_2m_max: number[]
    temperature_2m_min: number[]
    sunrise?: string[]
    sunset?: string[]
    precipitation_probability_max?: number[]
    uv_index_max?: number[]
    wind_speed_10m_max?: number[]
  }
}

export interface Hour {
  time: string
  temperature: number
  weatherCode: number
  isDay: boolean
  precipitationProbability?: number
  precipitation?: number
}

const INVALID = 'Réponse invalide du service météo.'

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null

function hasFields(o: unknown, numbers: string[], strings: string[] = []): boolean {
  return (
    isObject(o) && numbers.every((k) => typeof o[k] === 'number') && strings.every((k) => typeof o[k] === 'string')
  )
}

function hasSeries(o: unknown, keys: string[]): boolean {
  if (!isObject(o) || !Array.isArray(o.time) || !o.time.every((t) => typeof t === 'string')) return false
  const length = o.time.length
  return keys.every((k) => {
    const s = o[k]
    return Array.isArray(s) && s.length === length && s.every((n) => typeof n === 'number')
  })
}

function optionalSeries(o: unknown, keys: string[]): boolean {
  if (!isObject(o)) return false
  const length = Array.isArray(o.time) ? o.time.length : -1
  return keys.every((k) => o[k] === undefined || (Array.isArray(o[k]) && (o[k] as unknown[]).length === length))
}

async function getJson(url: string): Promise<unknown> {
  let res: Response
  try {
    res = await fetch(url)
  } catch {
    throw new Error('Impossible de joindre le service météo. Vérifiez votre connexion.')
  }
  if (!res.ok) throw new Error(`Le service météo a renvoyé une erreur (HTTP ${res.status}).`)
  try {
    return await res.json()
  } catch {
    throw new Error(INVALID)
  }
}

export async function searchPlaces(name: string, count = 5): Promise<Place[]> {
  const data = await getJson(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=${count}&language=fr&format=json`,
  )
  if (!isObject(data)) throw new Error(INVALID)
  if (!Array.isArray(data.results)) return []
  return data.results.flatMap((r) => {
    if (!hasFields(r, ['latitude', 'longitude'], ['name'])) return []
    const { name: found, country, latitude, longitude } = r as Record<string, unknown>
    return [
      {
        name: found as string,
        country: typeof country === 'string' ? country : '',
        latitude: latitude as number,
        longitude: longitude as number,
      },
    ]
  })
}

export async function geocode(name: string): Promise<Place | null> {
  const [first] = await searchPlaces(name, 1)
  return first ?? null
}

export async function getForecast(latitude: number, longitude: number): Promise<Forecast> {
  const data = await getJson(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
      '&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day' +
      ',precipitation,cloud_cover,surface_pressure,wind_gusts_10m,wind_direction_10m' +
      '&hourly=temperature_2m,weather_code,is_day,precipitation_probability,precipitation,uv_index,cloud_cover,wind_speed_10m' +
      '&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset' +
      ',precipitation_probability_max,uv_index_max,wind_speed_10m_max' +
      '&timezone=auto&forecast_days=7',
  )
  const valid =
    isObject(data) &&
    hasFields(
      data.current,
      ['temperature_2m', 'apparent_temperature', 'relative_humidity_2m', 'wind_speed_10m', 'weather_code', 'is_day'],
      ['time'],
    ) &&
    hasSeries(data.hourly, ['temperature_2m', 'weather_code', 'is_day']) &&
    optionalSeries(data.hourly, ['precipitation_probability', 'precipitation', 'uv_index', 'cloud_cover', 'wind_speed_10m']) &&
    hasSeries(data.daily, ['weather_code', 'temperature_2m_max', 'temperature_2m_min']) &&
    optionalSeries(data.daily, ['sunrise', 'sunset', 'precipitation_probability_max', 'uv_index_max', 'wind_speed_10m_max'])
  if (!valid) throw new Error(INVALID)
  return data as unknown as Forecast
}

export function nextHours(forecast: Forecast, count = 12): Hour[] {
  const { hourly, current } = forecast
  // current.time can fall on a quarter hour; ISO local times compare correctly as strings.
  const hourStart = `${current.time.slice(0, 13)}:00`
  const start = hourly.time.findIndex((t) => t >= hourStart)
  if (start === -1) return []
  return hourly.time.slice(start, start + count).map((time, i) => {
    const hour: Hour = {
      time,
      temperature: hourly.temperature_2m[start + i],
      weatherCode: hourly.weather_code[start + i],
      isDay: hourly.is_day[start + i] === 1,
    }
    const probability = hourly.precipitation_probability?.[start + i]
    const rain = hourly.precipitation?.[start + i]
    if (probability !== undefined) hour.precipitationProbability = probability
    if (rain !== undefined) hour.precipitation = rain
    return hour
  })
}

export function dayHours(forecast: Forecast, date: string): Hour[] {
  const { hourly } = forecast
  return hourly.time.flatMap((time, i) => {
    if (!time.startsWith(date)) return []
    const hour: Hour = {
      time,
      temperature: hourly.temperature_2m[i],
      weatherCode: hourly.weather_code[i],
      isDay: hourly.is_day[i] === 1,
    }
    const probability = hourly.precipitation_probability?.[i]
    const rain = hourly.precipitation?.[i]
    if (probability !== undefined) hour.precipitationProbability = probability
    if (rain !== undefined) hour.precipitation = rain
    return [hour]
  })
}
