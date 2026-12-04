import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/App'
import { jsonResponse, makeForecast } from './fixtures'

const PLACES: Record<string, object> = {
  Paris: { name: 'Paris', country: 'France', latitude: 48.85, longitude: 2.35 },
  Tokyo: { name: 'Tokyo', country: 'Japon', latitude: 35.69, longitude: 139.69 },
}

function stubApi() {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      const { searchParams } = new URL(url)
      if (url.startsWith('https://geocoding-api.open-meteo.com/')) {
        const place = PLACES[searchParams.get('name') ?? '']
        return jsonResponse(place ? { results: [place] } : {})
      }
      return jsonResponse(makeForecast('2026-11-24T10:15', searchParams.get('latitude') === '35.69' ? 3.2 : 12.4))
    }),
  )
}

const navLink = (name: string) => screen.getAllByRole('link', { name })[0]

describe('Navigation', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/')
    localStorage.clear()
    stubApi()
  })

  it('T29: le menu mène aux villes puis aux réglages', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByRole('heading', { name: 'Paris' })

    await user.click(navLink('Villes'))
    expect(await screen.findByRole('heading', { name: 'Mes villes' })).toBeInTheDocument()

    await user.click(navLink('Réglages'))
    expect(await screen.findByRole('heading', { name: 'Réglages' })).toBeInTheDocument()
  })

  it('T30: la recherche avancée ouvre la fiche du lieu choisi', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByRole('heading', { name: 'Paris' })

    await user.click(navLink('Recherche'))
    await user.type(await screen.findByRole('textbox', { name: 'Rechercher une ville' }), 'Tokyo')
    await user.click(screen.getByRole('button', { name: 'Chercher' }))
    await user.click(await screen.findByRole('button', { name: /Tokyo/ }))

    expect(await screen.findByRole('heading', { name: 'Tokyo' })).toBeInTheDocument()
    expect(window.location.hash).toContain('/lieu')
  })

  it('T31: un favori apparaît dans Mes villes puis peut être retiré', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByRole('heading', { name: 'Paris' })

    await user.click(screen.getByRole('button', { name: 'Ajouter Paris aux favoris' }))
    await user.click(navLink('Villes'))
    expect(await screen.findByText('Paris')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Retirer Paris' }))
    expect(await screen.findByText('Aucune ville suivie')).toBeInTheDocument()
  })

  it('T32: le réglage Fahrenheit convertit les températures', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByRole('heading', { name: 'Paris' })

    await user.click(navLink('Réglages'))
    await user.click(await screen.findByRole('button', { name: 'Fahrenheit' }))
    await user.click(navLink("Aujourd'hui"))

    expect(await screen.findByText('54°F')).toBeInTheDocument()
  })

  it('T33: une ligne de la semaine ouvre le détail du jour', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByRole('heading', { name: 'Paris' })

    const dayLink = screen.getAllByRole('link').find((link) => link.getAttribute('href')?.startsWith('#/jour'))
    expect(dayLink).toBeDefined()
    await user.click(dayLink as HTMLElement)

    expect(await screen.findByRole('heading', { name: /24 novembre/ })).toBeInTheDocument()
    expect(window.location.hash).toContain('date=2026-11-24')
  })

  it('T34: une route inconnue revient sur Aujourd hui', async () => {
    window.history.replaceState(null, '', '#/inconnue')
    render(<App />)
    expect(await screen.findByRole('heading', { name: 'Paris' })).toBeInTheDocument()
  })
})
