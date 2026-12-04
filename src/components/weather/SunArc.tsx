import { clock } from '@/lib/format'

const minutes = (iso: string) => {
  const [hours, mins] = clock(iso).split(':').map(Number)
  return hours * 60 + mins
}

export function SunArc({ sunrise, sunset, now }: { sunrise?: string; sunset?: string; now: string }) {
  if (!sunrise || !sunset) return null
  const rise = minutes(sunrise)
  const set = minutes(sunset)
  const progress = Math.min(Math.max((minutes(now) - rise) / Math.max(set - rise, 1), 0), 1)
  const angle = Math.PI * (1 - progress)
  const x = 100 + 90 * Math.cos(angle)
  const y = 90 - 90 * Math.sin(angle)

  return (
    <section className="panel p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2 text-xs muted">
        <span>Lever {clock(sunrise)}</span>
        <h2 className="text-sm font-semibold text-foreground">Course du soleil</h2>
        <span>Coucher {clock(sunset)}</span>
      </div>
      <svg
        viewBox="0 0 200 100"
        className="mt-3 w-full"
        role="img"
        aria-label={`Soleil levé à ${clock(sunrise)}, couché à ${clock(sunset)}`}
      >
        <path
          d="M10 90 A90 90 0 0 1 190 90"
          fill="none"
          strokeWidth="2"
          strokeDasharray="3 4"
          className="stroke-slate-900/15 dark:stroke-white/15"
        />
        <circle cx={x} cy={y} r="5.5" className="fill-amber-400" />
      </svg>
    </section>
  )
}
