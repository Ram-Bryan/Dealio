import { beforeEach, describe, expect, it, vi } from 'vitest'

const { remplacer, route, authStore } = vi.hoisted(() => ({
  remplacer: vi.fn(),
  route: { name: 'connexion', query: {} as Record<string, string> },
  authStore: { connecterAvecGoogle: vi.fn(), profilIncomplet: false },
}))

vi.mock('vue-router', () => ({
  useRoute: () => route,
  useRouter: () => ({ replace: remplacer }),
}))
vi.mock('@/stores/auth', () => ({ useAuthStore: () => authStore }))

import { useConnexionGoogle } from './useConnexionGoogle'

describe('useConnexionGoogle', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    remplacer.mockResolvedValue(undefined)
    authStore.connecterAvecGoogle.mockResolvedValue(undefined)
    authStore.profilIncomplet = false
    route.name = 'connexion'
    route.query = {}
  })

  it('connecte puis redirige vers la cible demandée', async () => {
    route.query.redirect = '/mes-annonces'
    const { connecter } = useConnexionGoogle()

    await connecter()

    expect(authStore.connecterAvecGoogle).toHaveBeenCalledTimes(1)
    expect(remplacer).toHaveBeenCalledWith('/mes-annonces')
  })

  it('redirige vers l’accueil depuis l’inscription', async () => {
    route.name = 'inscription'
    const { connecter } = useConnexionGoogle()

    await connecter()

    expect(remplacer).toHaveBeenCalledWith('/accueil')
  })

  it('demande de compléter le profil si le profil Google est incomplet', async () => {
    authStore.profilIncomplet = true
    const { connecter } = useConnexionGoogle()

    await connecter()

    expect(remplacer).toHaveBeenCalledWith({
      name: 'modifier-profil',
      query: { redirect: '/accueil' },
    })
  })

  it('transmet le type de compte choisi lors de la complétion Google', async () => {
    authStore.profilIncomplet = true
    route.name = 'inscription'
    const { connecter } = useConnexionGoogle(() => 'pro')

    await connecter()

    expect(remplacer).toHaveBeenCalledWith({
      name: 'modifier-profil',
      query: { redirect: '/accueil', typeCompte: 'pro' },
    })
  })

  it('affiche le message Google sans rediriger en cas d’erreur', async () => {
    authStore.connecterAvecGoogle.mockRejectedValue(new Error('Connexion Google annulée.'))
    const { enCours, erreur, connecter } = useConnexionGoogle()

    await connecter()

    expect(remplacer).not.toHaveBeenCalled()
    expect(erreur.value).toBe('Connexion Google annulée.')
    expect(enCours.value).toBe(false)
  })

  it('ne lance qu’une connexion sur un double appui', async () => {
    let terminer!: () => void
    authStore.connecterAvecGoogle.mockReturnValue(new Promise<void>((resolve) => {
      terminer = resolve
    }))
    const { enCours, connecter } = useConnexionGoogle()

    const premiere = connecter()
    void connecter()
    expect(enCours.value).toBe(true)
    expect(authStore.connecterAvecGoogle).toHaveBeenCalledTimes(1)

    terminer()
    await premiere
  })
})
