import { ArrowLeft, CloudRain, Sun, Sunrise, Sunset, Wind } from 'lucide-react'
import { useForecast } from '@/lib/use-forecast'
import { dayHours, type Forecast, type Place } from '@/lib/weather'
import { describe, gradient } from '@/lib/weather-codes'
import { formatTemp, formatWind, type Units } from '@/lib/units'
import { capitalize, clock, longDate } from '@/lib/format'
import { WeatherSkeleton, ErrorState } from '@/components/weather/States'
import { MetricGrid } from '@/components/weather/MetricGrid'
import { useApp } from '@/lib/app-state'
import { href } from '@/lib/router'

export function Day({ place, date }: { place: Place; date: string }) {
  const state = useForecast(place)

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
      <a
        href={href.place(place)}
        className="focus-ring inline-flex w-fit items-center gap-2 rounded-lg text-sm muted hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Retour aux prévisions
      </a>
      {state.status === 'loading' && <WeatherSkeleton />}
      {state.status === 'error' && <ErrorState message={state.message} />}
      {state.status === 'ok' && <DayContent place={place} date={date} forecast={state.forecast} />}
    </div>
  )
}

function DayContent({ place, date, forecast }: { place: Place; date: string; forecast: Forecast }) {
  const { units } = useApp()
  const index = forecast.daily.time.indexOf(date)

  if (index === -1) {
    return (
      <div className="panel p-8">
        <p className="text-lg font-medium">Journée indisponible</p>
        <p className="mt-1 text-sm muted">Cette date sort de la fenêtre de prévisions de sept jours.</p>
      </div>
    )
  }

  const { label, category, Icon } = describe(forecast.daily.weather_code[index])
  const hours = dayHours(forecast, date)

  return (
    <>
      <header className={`relative overflow-hidden rounded-[2rem] p-6 text-white shadow-xl sm:p-8 ${gradient(category, true)}`}>
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_18%_10%,rgba(255,255,255,0.32),transparent_50%)]" />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-white/70">{place.name}</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">{longDate(date)}</h1>
            <p className="mt-2 text-lg">{label}</p>
            <p className="mt-1 text-sm text-white/75">
              Min {formatTemp(forecast.daily.temperature_2m_min[index], units)} · Max{' '}
              {formatTemp(forecast.daily.temperature_2m_max[index], units)}
            </p>
          </div>
          <Icon className="size-20 animate-floaty drop-shadow-xl sm:size-24" strokeWidth={1} aria-hidden />
        </div>
      </header>

      <DayMetrics forecast={forecast} index={index} units={units} />

      <section className="panel p-5 sm:p-6">
        <h2 className="mb-3 text-sm font-semibold">{capitalize('heure par heure')}</h2>
        <ul aria-label={`Heures du ${longDate(date)}`} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {hours.map((hour) => {
            const info = describe(hour.weatherCode)
            return (
              <li key={hour.time} className="tile flex items-center gap-3 p-3">
                <info.Icon className="size-5 shrink-0" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block text-xs muted tabular-nums">{clock(hour.time)}</span>
                  <span className="text-sm font-semibold tabular-nums">{formatTemp(hour.temperature, units)}</span>
                </span>
                <span className="text-[11px] text-sky-500 tabular-nums">{hour.precipitationProbability ?? 0}%</span>
              </li>
            )
          })}
        </ul>
        {hours.length === 0 && <p className="text-sm muted">Aucune donnée horaire pour cette journée.</p>}
      </section>
    </>
  )
}

function DayMetrics({ forecast, index, units }: { forecast: Forecast; index: number; units: Units }) {
  const { daily } = forecast
  const rain = daily.precipitation_probability_max?.[index]
  const uv = daily.uv_index_max?.[index]
  const wind = daily.wind_speed_10m_max?.[index]
  return (
    <MetricGrid
      columns={3}
      items={[
        { label: 'Pluie', value: rain === undefined ? '—' : `${rain} %`, hint: 'Risque maximum', Icon: CloudRain },
        { label: 'UV max', value: uv === undefined ? '—' : `${Math.round(uv)}`, Icon: Sun },
        { label: 'Vent max', value: wind === undefined ? '—' : formatWind(wind, units), Icon: Wind },
        { label: 'Lever', value: daily.sunrise?.[index] ? clock(daily.sunrise[index]) : '—', Icon: Sunrise },
        { label: 'Coucher', value: daily.sunset?.[index] ? clock(daily.sunset[index]) : '—', Icon: Sunset },
        { label: 'Durée du jour', value: dayLength(daily.sunrise?.[index], daily.sunset?.[index]), Icon: Sun },
      ]}
    />
  )
}

function dayLength(sunrise?: string, sunset?: string): string {
  if (!sunrise || !sunset) return '—'
  const toMinutes = (iso: string) => {
    const [hours, mins] = clock(iso).split(':').map(Number)
    return hours * 60 + mins
  }
  const total = toMinutes(sunset) - toMinutes(sunrise)
  return `${Math.floor(total / 60)} h ${String(total % 60).padStart(2, '0')}`
}
