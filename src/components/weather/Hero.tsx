import type { ReactNode } from 'react'
import { MapPin } from 'lucide-react'
import { describe, heroGradient } from '@/lib/weather-codes'
import { formatTemp, formatWind, type Units } from '@/lib/units'
import { cn } from '@/lib/utils'
import type { Forecast, Place } from '@/lib/weather'

interface HeroProps {
  place: Place
  current: Forecast['current']
  units: Units
  min?: number
  max?: number
  eyebrow?: string
  actions?: ReactNode
  small?: boolean
}

export function WeatherHero({ place, current, units, min, max, eyebrow = "Aujourd'hui", actions, small }: HeroProps) {
  const { label, category, Icon } = describe(current.weather_code)
  const day = current.is_day === 1

  return (
    <section
      className={cn(
        'relative overflow-hidden rounded-[2rem] p-6 text-white shadow-2xl shadow-slate-900/25 sm:p-9',
        heroGradient(category, day),
      )}
    >
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_15%_5%,rgba(255,255,255,0.35),transparent_45%)]" />
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_85%_95%,rgba(0,0,0,0.4),transparent_55%)]" />
      <div className="relative flex flex-col gap-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-white/70">{eyebrow}</p>
            <h1 className="mt-1 flex items-center gap-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              <MapPin className="size-5 shrink-0 opacity-80" aria-hidden />
              <span className="truncate">{place.name}</span>
            </h1>
            {place.country && <p className="mt-0.5 text-sm text-white/70">{place.country}</p>}
          </div>
          {actions}
        </div>

        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p
              className={cn(
                'font-extralight leading-[0.85] tracking-tight tabular-nums',
                small ? 'text-6xl' : 'text-[clamp(4rem,13vw,7.5rem)]',
              )}
            >
              {formatTemp(current.temperature_2m, units)}
            </p>
            <p className="mt-3 text-lg font-medium">{label}</p>
            <p className="mt-1 text-sm text-white/75">
              {min !== undefined && max !== undefined
                ? `Min ${formatTemp(min, units)} · Max ${formatTemp(max, units)}`
                : 'Prévisions en cours de chargement'}
            </p>
          </div>

          <div className="relative shrink-0">
            <span className="absolute inset-0 rounded-full bg-white/20 blur-2xl" aria-hidden />
            <Icon className="relative size-20 animate-floaty drop-shadow-2xl sm:size-28" strokeWidth={1} aria-hidden />
          </div>
        </div>

        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/85">
          <li>Ressenti {formatTemp(current.apparent_temperature, units)}</li>
          <li>Humidité {Math.round(current.relative_humidity_2m)} %</li>
          <li>Vent {formatWind(current.wind_speed_10m, units)}</li>
        </ul>
      </div>
    </section>
  )
}
