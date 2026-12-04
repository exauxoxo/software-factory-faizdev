import { useState } from 'react'
import { Database, RotateCcw, Thermometer, Wind } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useApp } from '@/lib/app-state'
import { cn } from '@/lib/utils'

function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <span className="text-sm font-medium">{label}</span>
      <div className="flex gap-1 rounded-xl border border-slate-900/10 bg-slate-900/5 p-1 dark:border-white/10 dark:bg-white/5">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
            className={cn(
              'focus-ring rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
              value === option.value
                ? 'bg-white text-slate-900 shadow-sm dark:bg-white/15 dark:text-white'
                : 'muted hover:text-foreground',
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export function Settings() {
  const { units, setUnits, reset } = useApp()
  const [confirming, setConfirming] = useState(false)

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <header>
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] muted">Préférences</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Réglages</h1>
        <p className="mt-1 text-sm muted">Adaptez Ciel à votre façon de lire la météo.</p>
      </header>

      <section className="panel p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <Thermometer className="size-4 text-sky-500" aria-hidden />
          Unités
        </h2>
        <div className="mt-2 divide-y divide-slate-900/5 dark:divide-white/5">
          <Choice
            label="Température"
            value={units.temp}
            onChange={(temp) => setUnits({ ...units, temp })}
            options={[
              { value: 'c', label: 'Celsius' },
              { value: 'f', label: 'Fahrenheit' },
            ]}
          />
          <Choice
            label="Vent"
            value={units.wind}
            onChange={(wind) => setUnits({ ...units, wind })}
            options={[
              { value: 'kmh', label: 'km/h' },
              { value: 'mph', label: 'mph' },
            ]}
          />
        </div>
      </section>

      <section className="panel p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <Database className="size-4 text-indigo-500" aria-hidden />
          Données
        </h2>
        <p className="mt-2 text-sm muted">
          Prévisions fournies par Open-Meteo, mises en cache dix minutes. Lieux suivis et préférences restent sur cet
          appareil.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button
            variant={confirming ? 'destructive' : 'outline'}
            onClick={() => {
              if (confirming) {
                reset()
                setConfirming(false)
              } else {
                setConfirming(true)
              }
            }}
          >
            <RotateCcw className="size-4" aria-hidden />
            {confirming ? 'Confirmer la réinitialisation' : 'Réinitialiser mes données'}
          </Button>
          {confirming && (
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="focus-ring rounded-lg px-2 py-1.5 text-sm muted hover:text-foreground"
            >
              Annuler
            </button>
          )}
        </div>
      </section>

      <section className="panel p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <Wind className="size-4 text-slate-400" aria-hidden />
          À propos
        </h2>
        <p className="mt-2 text-sm muted">
          Ciel, prototype d'interface météo. React, Vite et Tailwind. Aucun compte, aucun pistage.
        </p>
      </section>
    </div>
  )
}
