import { beforeEach, describe, expect, it, vi } from 'vitest'

const { envoyerLien, creerCompte, ecrireProfil } = vi.hoisted(() => ({
  envoyerLien: vi.fn(),
  creerCompte: vi.fn(),
  ecrireProfil: vi.fn(),
}))

vi.mock('@/firebase/config', () => ({ auth: { currentUser: null }, db: {} }))
vi.mock('firebase/auth', async () => {
  const module = await vi.importActual<typeof import('firebase/auth')>('firebase/auth')
  return {
    ...module,
    createUserWithEmailAndPassword: creerCompte,
    sendPasswordResetEmail: envoyerLien,
  }
})
vi.mock('firebase/firestore', async () => {
  const module = await vi.importActual<typeof import('firebase/firestore')>('firebase/firestore')
  return {
    ...module,
    doc: vi.fn(() => ({})),
    serverTimestamp: vi.fn(() => ({})),
    setDoc: ecrireProfil,
  }
})

import { auth } from '@/firebase/config'
import { envoyerResetMotDePasse, inscrire, traduireErreurAuth } from './auth'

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

describe('inscrire', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    creerCompte.mockResolvedValue({ user: { uid: 'uid-1' } })
    ecrireProfil.mockResolvedValue(undefined)
  })

  it('laisse remonter une erreur d’écriture du profil', async () => {
    const erreur = Object.assign(new Error('accès refusé'), { code: 'permission-denied' })
    ecrireProfil.mockRejectedValue(erreur)

    await expect(inscrire({
      nom: 'Andry Rakoto',
      email: 'andry@exemple.mg',
      telephone: '+261341234567',
      motDePasse: 'motdepasse',
      typeCompte: 'particulier',
      ville: 'Antananarivo (Analamanga)',
      alertesWhatsApp: false,
      conditionsAcceptees: true,
    })).rejects.toBe(erreur)
  })
})

describe('traduireErreurAuth', () => {
  it('traduit les codes Firestore réels et préfixés', () => {
    const attendu =
      'Connexion Google réussie, mais Firestore refuse l’accès au profil. Vérifiez les règles Firestore.'
    const refus = (code: string): Error => Object.assign(new Error('refus'), { code })

    expect(traduireErreurAuth(refus('permission-denied'))).toBe(attendu)
    expect(traduireErreurAuth(refus('firestore/permission-denied'))).toBe(attendu)
  })
})
