import { CalendarDays, MapPin, Search, Settings } from 'lucide-react'
import { href } from '@/lib/router'

export const NAV = [
  { href: href.today, label: "Aujourd'hui", match: 'today', Icon: CalendarDays },
  { href: href.search, label: 'Recherche', match: 'search', Icon: Search },
  { href: href.cities, label: 'Villes', match: 'cities', Icon: MapPin },
  { href: href.settings, label: 'Réglages', match: 'settings', Icon: Settings },
] as const
