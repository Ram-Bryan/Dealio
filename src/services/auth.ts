import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import type { User } from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { auth, db } from '@/firebase/config'
import type { Utilisateur } from '@/types/utilisateur'
import { normaliserTelephone } from '@/utils/telephone'

export function traduireErreurAuth(code: string): string {
  const messages: Record<string, string> = {
    'auth/invalid-credential': 'Email ou mot de passe incorrect.',
    'auth/wrong-password': 'Mot de passe incorrect.',
    'auth/user-not-found': 'Aucun compte ne correspond à cet email.',
    'auth/email-already-in-use': 'Cette adresse email est déjà utilisée.',
    'auth/invalid-email': 'Adresse email invalide.',
    'auth/network-request-failed': 'Connexion réseau indisponible. Réessayez.',
    'auth/operation-not-allowed':
      'La réinitialisation du mot de passe est désactivée dans Firebase.',
    'auth/too-many-requests': 'Trop de tentatives. Réessayez plus tard.',
    'auth/weak-password': 'Le mot de passe doit contenir au moins 6 caractères.',
  }
  return messages[code] ?? 'Une erreur d’authentification est survenue.'
}

export async function envoyerLienReinitialisationMotDePasse(email: string): Promise<void> {
  auth.languageCode = 'fr'
  try {
    await sendPasswordResetEmail(auth, email.trim().toLowerCase())
  } catch (error: unknown) {
    const code =
      error instanceof Error && 'code' in error
        ? String((error as Error & { code: string }).code)
        : ''

    // Même confirmation pour une adresse inconnue afin de ne pas révéler les comptes inscrits.
    if (code === 'auth/user-not-found') return
    if (code) throw new Error(traduireErreurAuth(code))
    throw error
  }
}

export async function inscrire(
  email: string,
  motDePasse: string,
  nom: string,
  telephone: string,
  paysTelephone = 'MG',
): Promise<User> {
  const tel = normaliserTelephone(telephone, paysTelephone as import('libphonenumber-js/max').CountryCode)
  if (!tel) throw new Error('Numéro de téléphone invalide')
  try {
    const resultat = await createUserWithEmailAndPassword(auth, email.trim(), motDePasse)
    try {
      await setDoc(doc(db, 'utilisateurs', resultat.user.uid), {
        nom: nom.trim(),
        email: email.trim(),
        telephone: tel,
        paysTelephone,
      })
    } catch {
      throw new Error('Compte créé, mais le profil n’a pas pu être enregistré.')
    }
    return resultat.user
  } catch (error: unknown) {
    if (error instanceof Error && 'code' in error)
      throw new Error(traduireErreurAuth(String((error as Error & { code: string }).code)))
    throw new Error('Impossible de créer le compte. Réessayez.')
  }
}

export async function connecter(email: string, motDePasse: string): Promise<User> {
  try {
    const resultat = await signInWithEmailAndPassword(auth, email.trim(), motDePasse)
    await lireProfilUtilisateur(resultat.user.uid)
    return resultat.user
  } catch (error: unknown) {
    if (error instanceof Error && 'code' in error)
      throw new Error(traduireErreurAuth(String((error as Error & { code: string }).code)))
    throw new Error('Impossible de se connecter. Réessayez.')
  }
}

export async function lireProfilUtilisateur(uid: string): Promise<Utilisateur | null> {
  const snapshot = await getDoc(doc(db, 'utilisateurs', uid))
  return snapshot.exists() ? (snapshot.data() as Utilisateur) : null
}

export async function deconnecter(): Promise<void> {
  await signOut(auth)
}

export function ecouterSession(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback)
}
