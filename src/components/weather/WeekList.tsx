import { describe } from '@/lib/weather-codes'
import { formatTemp, type Units } from '@/lib/units'
import { shortWeekday } from '@/lib/format'
import { href } from '@/lib/router'
import type { Forecast, Place } from '@/lib/weather'

export function WeekList({
  daily,
  units,
  place,
  title = 'Cette semaine',
}: {
  daily: Forecast['daily']
  units: Units
  place: Place
  title?: string
}) {
  const low = Math.min(...daily.temperature_2m_min)
  const high = Math.max(...daily.temperature_2m_max)
  const span = Math.max(high - low, 1)

  return (
    <section className="panel p-5 sm:p-6">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold">{title}</h2>
        <span className="text-xs muted">7 jours</span>
      </div>
      <ul aria-label="Prévisions sur 7 jours" className="divide-y divide-slate-900/5 dark:divide-white/5">
        {daily.time.map((date, index) => {
          const { label, Icon } = describe(daily.weather_code[index])
          const min = daily.temperature_2m_min[index]
          const max = daily.temperature_2m_max[index]
          const left = ((min - low) / span) * 100
          const width = Math.max(((max - min) / span) * 100, 6)
          return (
            <li key={date}>
              <a
                href={href.day(place, date)}
                className="focus-ring group grid grid-cols-[3.25rem_1.5rem_1fr_auto] items-center gap-3 rounded-xl px-1 py-3 transition-colors hover:bg-slate-900/5 sm:grid-cols-[3.5rem_1.75rem_7rem_1fr_auto] dark:hover:bg-white/5"
              >
                <span className="text-sm muted">{shortWeekday(date)}</span>
                <Icon className="size-5 transition-transform group-hover:scale-110" aria-label={label} />
                <span className="hidden truncate text-sm muted sm:block">{label}</span>
                <span className="relative hidden h-1.5 rounded-full bg-slate-900/10 sm:block dark:bg-white/10">
                  <span
                    className="absolute inset-y-0 rounded-full bg-linear-to-r from-sky-400 to-amber-300"
                    style={{ left: `${left}%`, width: `${width}%` }}
                  />
                </span>
                <span className="text-right text-sm tabular-nums">
                  <span className="muted">{formatTemp(min, units, false)}</span>
                  <span className="mx-1 muted">/</span>
                  <span className="font-semibold">{formatTemp(max, units, false)}</span>
                </span>
              </a>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
