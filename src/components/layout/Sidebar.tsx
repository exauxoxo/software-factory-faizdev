import { CloudSun } from 'lucide-react'
import { cn } from '@/lib/utils'
import { href, type Route } from '@/lib/router'
import { NAV } from '@/lib/nav'

export function Sidebar({ route }: { route: Route }) {
  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-8 border-r border-slate-900/10 p-6 lg:flex dark:border-white/10">
      <a href={href.today} className="focus-ring flex items-center gap-3 rounded-2xl" aria-label="Ciel, accueil">
        <span className="grid size-10 place-items-center rounded-2xl bg-linear-to-br from-sky-400 to-indigo-600 text-white shadow-lg shadow-indigo-500/30">
          <CloudSun className="size-5" />
        </span>
        <span>
          <span className="block text-lg font-semibold tracking-tight">Ciel</span>
          <span className="block text-[11px] uppercase tracking-[0.22em] muted">Météo</span>
        </span>
      </a>

      <nav aria-label="Navigation principale">
        <ul className="flex flex-col gap-1">
          {NAV.map(({ href: to, label, match, Icon }) => {
            const active = route.name === match
            return (
              <li key={to}>
                <a
                  href={to}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'focus-ring group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                    active
                      ? 'bg-sky-500/15 text-sky-700 dark:bg-white/10 dark:text-white'
                      : 'text-slate-600 hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-300/80 dark:hover:bg-white/5 dark:hover:text-white',
                  )}
                >
                  <Icon className={cn('size-4 transition-transform group-hover:scale-110', active && 'text-sky-600 dark:text-sky-300')} />
                  {label}
                </a>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="mt-auto flex flex-col gap-4">
        <p className="text-[11px] leading-relaxed muted">
          Données Open-Meteo
          <br />
          Prototype Ciel
        </p>
      </div>
    </aside>
  )
}
