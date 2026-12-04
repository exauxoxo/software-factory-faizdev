import type { ReactNode } from 'react'
import { CloudSun } from 'lucide-react'
import { href, routeKey, useRoute } from '@/lib/router'
import { Sky } from '@/components/layout/Sky'
import { Sidebar } from '@/components/layout/Sidebar'
import { TabBar } from '@/components/layout/TabBar'
import { ThemeToggle } from '@/components/ThemeToggle'

export function Shell({ children }: { children: ReactNode }) {
  const route = useRoute()
  return (
    <div className="relative min-h-screen">
      <Sky />
      <div className="mx-auto flex w-full max-w-[1440px]">
        <Sidebar route={route} />
        <main className="min-w-0 flex-1 px-4 pb-28 pt-5 sm:px-6 lg:px-10 lg:pb-16 lg:pt-8">
          <div className="mb-5 flex items-center justify-between gap-3 lg:justify-end">
            <a href={href.today} className="focus-ring flex items-center gap-2 rounded-xl lg:hidden" aria-label="Ciel, accueil">
              <span className="grid size-8 place-items-center rounded-xl bg-linear-to-br from-sky-400 to-indigo-600 text-white shadow-md shadow-indigo-500/30">
                <CloudSun className="size-4" aria-hidden />
              </span>
              <span className="text-base font-semibold tracking-tight">Ciel</span>
            </a>
            <ThemeToggle />
          </div>
          <div key={routeKey(route)} className="animate-rise">
            {children}
          </div>
        </main>
      </div>
      <TabBar route={route} />
    </div>
  )
}
