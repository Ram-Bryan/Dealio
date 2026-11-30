import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const { envoyerReset } = vi.hoisted(() => ({ envoyerReset: vi.fn() }))

vi.mock('@/stores/auth', () => ({
  useAuthStore: () => ({ envoyerResetMotDePasse: envoyerReset }),
}))

import { MESSAGES_VALIDATION } from '@/constants/validation'
import { useMotDePasseOublie } from './useMotDePasseOublie'

describe('useMotDePasseOublie', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    envoyerReset.mockResolvedValue(undefined)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('envoie le lien et affiche la confirmation', async () => {
    const { champs, enCours, envoye, erreur, modifierChamp, soumettre } = useMotDePasseOublie()
    modifierChamp('email', ' Nom@Exemple.MG ')

    await soumettre()

    expect(champs.email).toBe(' Nom@Exemple.MG ')
    expect(envoyerReset).toHaveBeenCalledWith('nom@exemple.mg')
    expect(envoye.value).toBe(true)
    expect(enCours.value).toBe(false)
    expect(erreur.value).toBeNull()
  })

  it('affiche le message Firebase et reste sur le formulaire', async () => {
    envoyerReset.mockRejectedValue(new Error('Connexion réseau indisponible. Réessayez.'))
    const { enCours, envoye, erreur, modifierChamp, soumettre } = useMotDePasseOublie()
    modifierChamp('email', 'nom@exemple.mg')

    await soumettre()

    expect(erreur.value).toBe('Connexion réseau indisponible. Réessayez.')
    expect(envoye.value).toBe(false)
    expect(enCours.value).toBe(false)
  })

  it('utilise un message générique pour une erreur inconnue', async () => {
    envoyerReset.mockRejectedValue('erreur')
    const { erreur, modifierChamp, soumettre } = useMotDePasseOublie()
    modifierChamp('email', 'nom@exemple.mg')

    await soumettre()

    expect(erreur.value).toBe(MESSAGES_VALIDATION.erreurInconnue)
  })

  it('ne lance qu’un envoi sur un double appui', async () => {
    let terminer!: () => void
    envoyerReset.mockReturnValue(new Promise<void>((resolve) => {
      terminer = resolve
    }))
    const { enCours, modifierChamp, soumettre } = useMotDePasseOublie()
    modifierChamp('email', 'nom@exemple.mg')

    const premiere = soumettre()
    void soumettre()
    expect(enCours.value).toBe(true)
    expect(envoyerReset).toHaveBeenCalledTimes(1)

    terminer()
    await premiere
  })

  it('n’envoie rien pour un email invalide', async () => {
    vi.stubGlobal('document', { getElementById: () => null })
    const { erreurs, modifierChamp, soumettre } = useMotDePasseOublie()
    modifierChamp('email', 'pas-un-email')

    await soumettre()

    expect(erreurs.email).toBe(MESSAGES_VALIDATION.emailInvalide)
    expect(envoyerReset).not.toHaveBeenCalled()
  })
})
