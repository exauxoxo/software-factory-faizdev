import { useRef, useState, type FormEvent } from 'react'
import { ArrowUpRight, Clock, Loader2, MapPin, Search as SearchIcon, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useApp } from '@/lib/app-state'
import { searchPlaces, type Place } from '@/lib/weather'
import { href, navigate } from '@/lib/router'

type SearchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'empty'; query: string }
  | { status: 'error'; message: string }
  | { status: 'ok'; places: Place[] }

const SUGGESTIONS = ['Paris', 'Lyon', 'Marseille', 'Bordeaux', 'Genève', 'Tokyo']

export function Search() {
  const { recents, addRecent, clearRecents, setActive } = useApp()
  const [query, setQuery] = useState('')
  const [state, setState] = useState<SearchState>({ status: 'idle' })
  const request = useRef(0)

  const run = async (term: string) => {
    const name = term.trim()
    if (!name) return
    setQuery(name)
    const id = ++request.current
    setState({ status: 'loading' })
    try {
      const places = await searchPlaces(name)
      if (id !== request.current) return
      setState(places.length ? { status: 'ok', places } : { status: 'empty', query: name })
    } catch (error) {
      if (id === request.current) {
        setState({ status: 'error', message: error instanceof Error ? error.message : 'Erreur inconnue.' })
      }
    }
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    void run(query)
  }

  const choose = (place: Place) => {
    addRecent(place)
    setActive(place)
    navigate(href.place(place))
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <header>
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] muted">Explorer</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Trouver un lieu</h1>
        <p className="mt-1 text-sm muted">Une ville, un village, une destination : les prévisions arrivent.</p>
      </header>

      <form role="search" onSubmit={onSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 muted" aria-hidden />
          <Input
            aria-label="Rechercher une ville"
            placeholder="Paris, Tokyo, Saint-Étienne…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-12 rounded-2xl bg-white/70 pl-11 text-base backdrop-blur dark:bg-white/5"
          />
        </div>
        <Button type="submit" disabled={state.status === 'loading'} className="h-12 rounded-2xl px-5">
          Chercher
        </Button>
      </form>

      {state.status === 'loading' && (
        <p role="status" className="flex items-center gap-2 text-sm muted">
          <Loader2 className="size-4 animate-spin" aria-hidden />
          Recherche en cours…
        </p>
      )}
      {state.status === 'error' && (
        <p role="alert" className="panel p-5 text-sm">
          {state.message}
        </p>
      )}
      {state.status === 'empty' && (
        <p role="alert" className="panel p-5 text-sm">
          Aucun lieu trouvé pour « {state.query} ».
        </p>
      )}

      {state.status === 'ok' && (
        <section className="panel divide-y divide-slate-900/5 p-2 dark:divide-white/5">
          <h2 className="px-3 pb-2 pt-2 text-xs font-medium uppercase tracking-[0.18em] muted">Résultats</h2>
          <ul>
            {state.places.map((place) => (
              <li key={`${place.latitude},${place.longitude}`}>
                <button
                  type="button"
                  onClick={() => choose(place)}
                  className="focus-ring group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors hover:bg-slate-900/5 dark:hover:bg-white/5"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-300">
                    <MapPin className="size-4" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{place.name}</span>
                    <span className="block text-xs muted">
                      {place.country || 'Lieu'} · {place.latitude.toFixed(2)}, {place.longitude.toFixed(2)}
                    </span>
                  </span>
                  <ArrowUpRight className="size-4 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {state.status === 'idle' && (
        <>
          {recents.length > 0 && (
            <section>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] muted">
                  <Clock className="size-3.5" aria-hidden />
                  Récents
                </h2>
                <button type="button" onClick={clearRecents} className="focus-ring flex items-center gap-1 rounded-lg text-xs muted hover:text-foreground">
                  <X className="size-3" aria-hidden />
                  Effacer
                </button>
              </div>
              <ul className="flex flex-wrap gap-2">
                {recents.map((place) => (
                  <li key={`${place.latitude},${place.longitude}`}>
                    <button
                      type="button"
                      onClick={() => choose(place)}
                      className="focus-ring rounded-full border border-slate-900/10 bg-white/60 px-3 py-1.5 text-sm backdrop-blur transition-colors hover:border-sky-400/40 dark:border-white/10 dark:bg-white/5"
                    >
                      {place.name}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <h2 className="mb-2 text-xs font-medium uppercase tracking-[0.18em] muted">Suggestions</h2>
            <ul className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((name) => (
                <li key={name}>
                  <button
                    type="button"
                    onClick={() => void run(name)}
                    className="focus-ring rounded-full border border-slate-900/10 bg-white/60 px-3 py-1.5 text-sm backdrop-blur transition-colors hover:border-sky-400/40 dark:border-white/10 dark:bg-white/5"
                  >
                    {name}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  )
}
