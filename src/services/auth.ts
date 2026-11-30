import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, sendPasswordResetEmail, onAuthStateChanged } from 'firebase/auth'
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
    'auth/weak-password': 'Le mot de passe doit contenir au moins 6 caractères.',
    'auth/too-many-requests': 'Trop de tentatives. Réessayez plus tard.',
  }
  return messages[code] ?? 'Une erreur d’authentification est survenue.'
}

export async function inscrire(email: string, motDePasse: string, nom: string, telephone: string): Promise<User> {
  const tel = normaliserTelephone(telephone)
  if (!tel) throw new Error('Numéro de téléphone invalide')
  try {
    const resultat = await createUserWithEmailAndPassword(auth, email.trim(), motDePasse)
    try {
      await setDoc(doc(db, 'utilisateurs', resultat.user.uid), { nom: nom.trim(), email: email.trim(), telephone: tel })
    } catch {
      throw new Error('Compte créé, mais le profil n’a pas pu être enregistré.')
    }
    return resultat.user
  } catch (error: unknown) {
    if (error instanceof Error && 'code' in error) throw new Error(traduireErreurAuth(String((error as Error & { code: string }).code)))
    throw error
  }
}

export async function connecter(email: string, motDePasse: string): Promise<User> {
  try {
    const resultat = await signInWithEmailAndPassword(auth, email.trim(), motDePasse)
    await lireProfilUtilisateur(resultat.user.uid)
    return resultat.user
  } catch (error: unknown) {
    if (error instanceof Error && 'code' in error) throw new Error(traduireErreurAuth(String((error as Error & { code: string }).code)))
    throw error
  }
}

export async function lireProfilUtilisateur(uid: string): Promise<Utilisateur | null> {
  const snapshot = await getDoc(doc(db, 'utilisateurs', uid))
  return snapshot.exists() ? (snapshot.data() as Utilisateur) : null
}

export async function deconnecter(): Promise<void> { await signOut(auth) }
export async function envoyerResetMotDePasse(email: string): Promise<void> {
  try { await sendPasswordResetEmail(auth, email.trim()) }
  catch (error: unknown) { if (error instanceof Error && 'code' in error) throw new Error(traduireErreurAuth(String((error as Error & { code: string }).code))); throw error }
}
export function ecouterSession(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback)
}
