import { beforeEach, describe, expect, it, vi } from 'vitest'

const { remplacer, deconnecterService } = vi.hoisted(() => ({
  remplacer: vi.fn(),
  deconnecterService: vi.fn(),
}))

vi.mock('vue-router', () => ({ useRouter: () => ({ replace: remplacer }) }))
vi.mock('@/stores/auth', () => ({ useAuthStore: () => ({ deconnecter: deconnecterService }) }))

import { MESSAGES_VALIDATION } from '@/constants/validation'
import { useDeconnexion } from './useDeconnexion'

describe('useDeconnexion', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    remplacer.mockResolvedValue(undefined)
  })

  it('déconnecte puis redirige vers la connexion', async () => {
    deconnecterService.mockResolvedValue(undefined)
    const { enCours, erreur, deconnecter } = useDeconnexion()

    await deconnecter()

    expect(deconnecterService).toHaveBeenCalledTimes(1)
    expect(remplacer).toHaveBeenCalledWith('/connexion')
    expect(enCours.value).toBe(false)
    expect(erreur.value).toBeNull()
  })

  it('affiche un message lisible et ne redirige pas en cas d’erreur', async () => {
    deconnecterService.mockRejectedValue(new Error('Connexion réseau indisponible. Réessayez.'))
    const { enCours, erreur, deconnecter } = useDeconnexion()

    await deconnecter()

    expect(remplacer).not.toHaveBeenCalled()
    expect(erreur.value).toBe('Connexion réseau indisponible. Réessayez.')
    expect(enCours.value).toBe(false)
  })

  it('ne lance qu’une déconnexion sur un double appui', async () => {
    let terminer!: () => void
    deconnecterService.mockReturnValue(new Promise<void>((resolve) => {
      terminer = resolve
    }))
    const { enCours, deconnecter } = useDeconnexion()

    const premiere = deconnecter()
    void deconnecter()
    expect(enCours.value).toBe(true)
    expect(deconnecterService).toHaveBeenCalledTimes(1)

    terminer()
    await premiere
  })

  it('utilise un message générique pour une erreur inconnue', async () => {
    deconnecterService.mockRejectedValue('erreur')
    const { erreur, deconnecter } = useDeconnexion()

    await deconnecter()

    expect(erreur.value).toBe(MESSAGES_VALIDATION.erreurInconnue)
  })
})
