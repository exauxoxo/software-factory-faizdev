import { useEffect, useState } from 'react'
import { ArrowLeft, Cloud, Droplets, Gauge, Sun, Sunrise, Sunset, Wind } from 'lucide-react'
import { WeatherHero } from '@/components/weather/Hero'
import { HourlyStrip } from '@/components/weather/HourlyStrip'
import { WeekList } from '@/components/weather/WeekList'
import { MetricGrid } from '@/components/weather/MetricGrid'
import { SunArc } from '@/components/weather/SunArc'
import { FavouriteButton } from '@/components/weather/FavouriteButton'
import { WeatherSkeleton, ErrorState } from '@/components/weather/States'
import { useApp, samePlace } from '@/lib/app-state'
import { useForecast } from '@/lib/use-forecast'
import { nextHours, type Forecast, type Place as PlaceType } from '@/lib/weather'
import { windDirection } from '@/lib/weather-codes'
import { formatWind, type Units } from '@/lib/units'
import { clock } from '@/lib/format'
import { cn } from '@/lib/utils'
import { href } from '@/lib/router'

type Tab = 'hours' | 'week' | 'details'

const TABS: { id: Tab; label: string }[] = [
  { id: 'hours', label: 'Heures' },
  { id: 'week', label: '7 jours' },
  { id: 'details', label: 'Détails' },
]

export function Place({ place }: { place: PlaceType }) {
  const { units, favourites, toggleFavourite, setActive } = useApp()
  const state = useForecast(place)
  const [tab, setTab] = useState<Tab>('hours')

  useEffect(() => {
    setActive(place)
  }, [place, setActive])

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
      <a href={href.today} className="focus-ring inline-flex w-fit items-center gap-2 rounded-lg text-sm muted hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden />
        Retour
      </a>

      {state.status === 'loading' && <WeatherSkeleton />}
      {state.status === 'error' && <ErrorState message={state.message} />}
      {state.status === 'ok' && (
        <>
          <WeatherHero
            small
            eyebrow="Prévisions"
            place={place}
            current={state.forecast.current}
            units={units}
            min={state.forecast.daily.temperature_2m_min[0]}
            max={state.forecast.daily.temperature_2m_max[0]}
            actions={
              <FavouriteButton
                place={place}
                active={favourites.some((item) => samePlace(item, place))}
                onToggle={() => toggleFavourite(place)}
              />
            }
          />

          <div className="panel flex gap-1 p-1" role="group" aria-label="Sections de prévisions">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={tab === item.id}
                onClick={() => setTab(item.id)}
                className={cn(
                  'focus-ring flex-1 rounded-2xl px-3 py-2 text-sm font-medium transition-colors',
                  tab === item.id
                    ? 'bg-sky-500/15 text-sky-700 dark:bg-white/10 dark:text-white'
                    : 'muted hover:text-foreground',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          {tab === 'hours' && (
            <HourlyStrip hours={nextHours(state.forecast, 24)} units={units} title="24 prochaines heures" label="Heures à venir" />
          )}
          {tab === 'week' && <WeekList daily={state.forecast.daily} units={units} place={place} title="Prévisions sur 7 jours" />}
          {tab === 'details' && (
            <div className="flex flex-col gap-3">
              <MetricGrid items={details(state.forecast, units)} />
              <SunArc
                sunrise={state.forecast.daily.sunrise?.[0]}
                sunset={state.forecast.daily.sunset?.[0]}
                now={state.forecast.current.time}
              />
            </div>
          )}
        </>
      )}
    </div>
  )
}

function details(forecast: Forecast, units: Units) {
  const { current, daily } = forecast
  const uv = daily.uv_index_max?.[0]
  const rain = daily.precipitation_probability_max?.[0]
  return [
    { label: 'Rafales', value: current.wind_gusts_10m === undefined ? '—' : formatWind(current.wind_gusts_10m, units), Icon: Wind },
    {
      label: 'Direction',
      value: current.wind_direction_10m === undefined ? '—' : windDirection(current.wind_direction_10m),
      hint: 'Vent dominant',
      Icon: Wind,
    },
    { label: 'Pluie', value: rain === undefined ? '—' : `${rain} %`, hint: 'Risque max', Icon: Droplets },
    { label: 'UV max', value: uv === undefined ? '—' : `${Math.round(uv)}`, Icon: Sun },
    {
      label: 'Pression',
      value: current.surface_pressure === undefined ? '—' : `${Math.round(current.surface_pressure)} hPa`,
      Icon: Gauge,
    },
    {
      label: 'Nuages',
      value: current.cloud_cover === undefined ? '—' : `${Math.round(current.cloud_cover)} %`,
      Icon: Cloud,
    },
    { label: 'Lever', value: daily.sunrise?.[0] ? clock(daily.sunrise[0]) : '—', Icon: Sunrise },
    { label: 'Coucher', value: daily.sunset?.[0] ? clock(daily.sunset[0]) : '—', Icon: Sunset },
  ]
}
