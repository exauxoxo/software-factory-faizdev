import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface Metric {
  label: string
  value: string
  hint?: string
  Icon: LucideIcon
}

export function MetricGrid({ items, columns = 4 }: { items: Metric[]; columns?: 3 | 4 }) {
  return (
    <ul className={cn('grid grid-cols-2 gap-3', columns === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-4')}>
      {items.map(({ label, value, hint, Icon }) => (
        <li key={label} className="tile p-4">
          <span className="flex items-center gap-2 text-xs muted">
            <Icon className="size-4" aria-hidden />
            {label}
          </span>
          <p className="mt-2 text-xl font-semibold tabular-nums">{value}</p>
          {hint && <p className="mt-0.5 text-[11px] muted">{hint}</p>}
        </li>
      ))}
    </ul>
  )
}
