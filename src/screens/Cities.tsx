import { ArrowUpRight, MapPin, Plus, Trash2 } from 'lucide-react'
import { useApp } from '@/lib/app-state'
import { useForecast } from '@/lib/use-forecast'
import type { Place } from '@/lib/weather'
import { describe } from '@/lib/weather-codes'
import { formatTemp, type Units } from '@/lib/units'
import { href } from '@/lib/router'

export function Cities() {
  const { favourites, removeFavourite } = useApp()

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] muted">Collection</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Mes villes</h1>
          <p className="mt-1 text-sm muted">Les lieux que vous suivez, d'un coup d'œil.</p>
        </div>
        <a
          href={href.search}
          className="focus-ring inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Plus className="size-4" aria-hidden />
          Ajouter une ville
        </a>
      </header>

      {favourites.length === 0 ? (
        <div className="panel flex flex-col items-start gap-3 p-8">
          <span className="grid size-12 place-items-center rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-300">
            <MapPin className="size-6" aria-hidden />
          </span>
          <h2 className="text-lg font-semibold">Aucune ville suivie</h2>
          <p className="max-w-md text-sm muted">
            Ajoutez vos villes depuis la recherche, ou touchez l'étoile sur une prévision.
          </p>
          <a href={href.search} className="focus-ring mt-1 rounded-lg text-sm font-medium text-sky-600 hover:underline dark:text-sky-300">
            Chercher une ville
          </a>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {favourites.map((place) => (
            <CityCard key={`${place.latitude},${place.longitude}`} place={place} onRemove={() => removeFavourite(place)} />
          ))}
        </ul>
      )}
    </div>
  )
}

function CityCard({ place, onRemove }: { place: Place; onRemove: () => void }) {
  const { units } = useApp()
  const state = useForecast(place)

  return (
    <li className="panel relative overflow-hidden">
      <a href={href.place(place)} className="focus-ring block p-5 pr-14">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-medium">{place.name}</p>
            <p className="text-xs muted">{place.country || 'Lieu'}</p>
          </div>
          <ArrowUpRight className="size-4 shrink-0 text-slate-400" aria-hidden />
        </div>
        <CitySummary state={state} units={units} />
      </a>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Retirer ${place.name}`}
        className="focus-ring absolute bottom-4 right-4 grid size-9 place-items-center rounded-xl text-slate-400 transition-colors hover:bg-red-500/10 hover:text-red-500"
      >
        <Trash2 className="size-4" aria-hidden />
      </button>
    </li>
  )
}

function CitySummary({
  state,
  units,
}: {
  state: ReturnType<typeof useForecast>
  units: Units
}) {
  if (state.status === 'loading') {
    return <div aria-hidden className="skeleton mt-5 h-14 rounded-xl" />
  }
  if (state.status === 'error') {
    return <p className="mt-5 text-sm muted">Prévisions indisponibles.</p>
  }
  const { label, Icon } = describe(state.forecast.current.weather_code)
  return (
    <div className="mt-5 flex items-end justify-between gap-3">
      <div>
        <p className="text-3xl font-light tabular-nums">{formatTemp(state.forecast.current.temperature_2m, units)}</p>
        <p className="text-xs muted">{label}</p>
      </div>
      <Icon className="size-10 opacity-80" strokeWidth={1.25} aria-hidden />
    </div>
  )
}
