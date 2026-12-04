import { Star } from 'lucide-react'
import type { Place } from '@/lib/weather'

export function FavouriteButton({ place, active, onToggle }: { place: Place; active: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={active}
      aria-label={active ? `Retirer ${place.name} des favoris` : `Ajouter ${place.name} aux favoris`}
      className="focus-ring grid size-11 shrink-0 place-items-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition-colors hover:bg-white/20"
    >
      <Star className={active ? 'size-5 fill-amber-300 text-amber-300' : 'size-5'} aria-hidden />
    </button>
  )
}
