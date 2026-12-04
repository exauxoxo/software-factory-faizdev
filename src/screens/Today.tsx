import { useState, type FormEvent } from 'react'
import { ArrowRight, Cloud, CloudRain, Gauge, LocateFixed, Search, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { WeatherHero } from '@/components/weather/Hero'
import { HourlyStrip } from '@/components/weather/HourlyStrip'
import { WeekList } from '@/components/weather/WeekList'
import { MetricGrid } from '@/components/weather/MetricGrid'
import { WeatherSkeleton, ErrorState, NotFoundState } from '@/components/weather/States'
import { FavouriteButton } from '@/components/weather/FavouriteButton'
import { useApp, samePlace } from '@/lib/app-state'
import { usePlaceWeather } from '@/lib/use-place-weather'
import { nextHours, type Forecast, type Place } from '@/lib/weather'
import { uvLabel } from '@/lib/weather-codes'
import { href } from '@/lib/router'

export function Today() {
  const { state, search, locate } = usePlaceWeather()
  const [query, setQuery] = useState('')
  const loading = state.status === 'loading'

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const name = query.trim()
    if (name) void search(name)
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
      <div className="flex items-center gap-2">
        <form role="search" onSubmit={onSubmit} className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 muted" aria-hidden />
            <Input
              aria-label="Ville"
              placeholder="Rechercher une ville"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-11 rounded-xl bg-white/70 pl-9 backdrop-blur dark:bg-white/5"
            />
          </div>
          <Button type="submit" disabled={loading} className="h-11 rounded-xl px-3 sm:px-4">
            <Search className="size-4" aria-hidden />
            <span className="sr-only sm:not-sr-only">Rechercher</span>
          </Button>
        </form>
        <Button
          type="button"
          variant="outline"
          onClick={locate}
          disabled={loading}
          aria-label="Ma position"
          title="Ma position"
          className="h-11 shrink-0 rounded-xl border-slate-900/10 bg-white/70 px-3 backdrop-blur dark:border-white/10 dark:bg-white/5"
        >
          <LocateFixed className="size-4" aria-hidden />
        </Button>
      </div>

      {state.status === 'loading' && <WeatherSkeleton />}
      {state.status === 'error' && <ErrorState message={state.message} />}
      {state.status === 'notfound' && <NotFoundState query={state.query} />}
      {state.status === 'ok' && <Dashboard place={state.place} forecast={state.forecast} />}
    </div>
  )
}

function Dashboard({ place, forecast }: { place: Place; forecast: Forecast }) {
  const { units, favourites, toggleFavourite } = useApp()
  const { current, daily, hourly } = forecast
  const rain = hourly.precipitation_probability?.[0]
  const uv = hourly.uv_index?.[0]

  return (
    <>
      <WeatherHero
        place={place}
        current={current}
        units={units}
        min={daily.temperature_2m_min[0]}
        max={daily.temperature_2m_max[0]}
        actions={
          <FavouriteButton
            place={place}
            active={favourites.some((item) => samePlace(item, place))}
            onToggle={() => toggleFavourite(place)}
          />
        }
      />

      <MetricGrid
        items={[
          { label: 'Pluie', value: rain === undefined ? '—' : `${rain} %`, hint: 'Risque maintenant', Icon: CloudRain },
          {
            label: 'Indice UV',
            value: uv === undefined ? '—' : `${Math.round(uv)}`,
            hint: uv === undefined ? undefined : uvLabel(uv),
            Icon: Sun,
          },
          { label: 'Nuages', value: current.cloud_cover === undefined ? '—' : `${Math.round(current.cloud_cover)} %`, Icon: Cloud },
          {
            label: 'Pression',
            value: current.surface_pressure === undefined ? '—' : `${Math.round(current.surface_pressure)} hPa`,
            Icon: Gauge,
          },
        ]}
      />

      <HourlyStrip hours={nextHours(forecast)} units={units} />
      <WeekList daily={daily} units={units} place={place} />

      <a
        href={href.place(place)}
        className="focus-ring group flex items-center justify-between rounded-2xl border border-slate-900/10 bg-white/60 px-5 py-4 text-sm font-medium backdrop-blur transition-colors hover:border-sky-400/40 hover:bg-white/80 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
      >
        Prévisions détaillées pour {place.name}
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </a>
    </>
  )
}
