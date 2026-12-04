import { CircleAlert, MapPin } from 'lucide-react'

export function WeatherSkeleton() {
  return (
    <div className="space-y-5">
      <p role="status" className="sr-only">
        Chargement…
      </p>
      <div aria-hidden className="skeleton h-64 rounded-[2rem] sm:h-72" />
      <div aria-hidden className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="skeleton h-24 rounded-2xl" />
        ))}
      </div>
      <div aria-hidden className="skeleton h-56 rounded-3xl" />
    </div>
  )
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div role="alert" className="panel flex items-center gap-3 p-6 text-sm">
      <CircleAlert className="size-5 shrink-0 text-amber-500" />
      <p>{message}</p>
    </div>
  )
}

export function NotFoundState({ query }: { query: string }) {
  return (
    <div role="alert" className="panel flex flex-col items-start gap-2 p-8">
      <MapPin className="size-6 text-sky-500" />
      <p className="text-lg font-medium">Ville introuvable : {query}</p>
      <p className="text-sm muted">Vérifiez l'orthographe ou essayez une grande ville proche.</p>
    </div>
  )
}
