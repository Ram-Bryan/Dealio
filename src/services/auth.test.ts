import { beforeEach, describe, expect, it, vi } from 'vitest'

const { envoyerLien } = vi.hoisted(() => ({ envoyerLien: vi.fn() }))

vi.mock('@/firebase/config', () => ({ auth: { currentUser: null }, db: {} }))
vi.mock('firebase/auth', async () => {
  const module = await vi.importActual<typeof import('firebase/auth')>('firebase/auth')
  return { ...module, sendPasswordResetEmail: envoyerLien }
})

import { auth } from '@/firebase/config'
import { envoyerResetMotDePasse, traduireErreurAuth } from './auth'

describe('envoyerResetMotDePasse', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('envoie le lien Firebase à l’adresse demandée', async () => {
    envoyerLien.mockResolvedValue(undefined)

    await envoyerResetMotDePasse('nom@exemple.mg')

    expect(envoyerLien).toHaveBeenCalledWith(auth, 'nom@exemple.mg')
  })

  it('ne révèle pas l’absence de compte', async () => {
    const erreur = Object.assign(new Error('introuvable'), { code: 'auth/user-not-found' })
    envoyerLien.mockRejectedValue(erreur)

    await expect(envoyerResetMotDePasse('inconnu@exemple.mg')).resolves.toBeUndefined()
  })

  it('laisse remonter les autres erreurs Firebase', async () => {
    const erreur = Object.assign(new Error('trop de requêtes'), { code: 'auth/too-many-requests' })
    envoyerLien.mockRejectedValue(erreur)

    await expect(envoyerResetMotDePasse('nom@exemple.mg')).rejects.toBe(erreur)
    expect(traduireErreurAuth(erreur)).toBe('Trop de tentatives. Réessayez plus tard.')
  })
})
