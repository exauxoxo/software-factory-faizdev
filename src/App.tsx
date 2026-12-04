import { AppProvider } from '@/components/AppProvider'
import { Shell } from '@/components/layout/Shell'
import { useRoute } from '@/lib/router'
import { Today } from '@/screens/Today'
import { Search } from '@/screens/Search'
import { Place } from '@/screens/Place'
import { Day } from '@/screens/Day'
import { Cities } from '@/screens/Cities'
import { Settings } from '@/screens/Settings'

export default function App() {
  return (
    <AppProvider>
      <Shell>
        <Screens />
      </Shell>
    </AppProvider>
  )
}

function Screens() {
  const route = useRoute()
  switch (route.name) {
    case 'search':
      return <Search />
    case 'cities':
      return <Cities />
    case 'settings':
      return <Settings />
    case 'place':
      return <Place place={route.place} />
    case 'day':
      return <Day place={route.place} date={route.date} />
    default:
      return <Today />
  }
}
