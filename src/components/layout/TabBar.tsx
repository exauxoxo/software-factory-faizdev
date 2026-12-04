import { cn } from '@/lib/utils'
import { type Route } from '@/lib/router'
import { NAV } from '@/lib/nav'

export function TabBar({ route }: { route: Route }) {
  return (
    <nav
      aria-label="Navigation mobile"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-900/10 bg-white/80 backdrop-blur-xl lg:hidden dark:border-white/10 dark:bg-slate-950/75"
    >
      <ul className="mx-auto flex max-w-md">
        {NAV.map(({ href, label, match, Icon }) => {
          const active = route.name === match
          return (
            <li key={href} className="flex-1">
              <a
                href={href}
                aria-current={active ? 'page' : undefined}
                className="focus-ring flex flex-col items-center gap-1 px-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 text-[11px] font-medium"
              >
                <span
                  className={cn(
                    'grid size-9 place-items-center rounded-xl transition-colors',
                    active ? 'bg-sky-500/15 text-sky-600 dark:bg-white/10 dark:text-sky-300' : 'muted',
                  )}
                >
                  <Icon className="size-5" />
                </span>
                <span className={active ? 'text-slate-900 dark:text-white' : 'muted'}>{label}</span>
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
