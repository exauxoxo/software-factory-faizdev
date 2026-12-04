import { describe } from '@/lib/weather-codes'
import { formatTemp, type Units } from '@/lib/units'
import { clock } from '@/lib/format'
import type { Hour } from '@/lib/weather'

export function HourlyStrip({
  hours,
  units,
  title = 'Prochaines heures',
  label = 'Prévisions horaires',
}: {
  hours: Hour[]
  units: Units
  title?: string
  label?: string
}) {
  return (
    <section className="panel p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold">{title}</h2>
        <span className="text-xs muted">{hours.length} créneaux</span>
      </div>
      <ul aria-label={label} className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {hours.map((hour) => {
          const { label: condition, Icon } = describe(hour.weatherCode)
          const rain = hour.precipitationProbability
          return (
            <li
              key={hour.time}
              className="tile flex min-w-[3.75rem] snap-start flex-col items-center gap-2 px-2.5 py-3 transition-colors hover:border-sky-400/40"
            >
              <span className="text-xs muted tabular-nums">{clock(hour.time)}</span>
              <Icon className="size-6" aria-label={condition} />
              <span className="text-sm font-semibold tabular-nums">{formatTemp(hour.temperature, units, false)}</span>
              <span className={rain !== undefined && rain >= 20 ? 'text-[11px] text-sky-500' : 'text-[11px] text-transparent'}>
                {rain ?? 0}%
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
