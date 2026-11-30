import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  RecaptchaVerifier,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
  signOut,
  type ConfirmationResult,
  type User,
} from 'firebase/auth'
import { doc, serverTimestamp, setDoc } from 'firebase/firestore'

import { MESSAGES_VALIDATION } from '@/constants/validation'
import { auth, db } from '@/firebase/config'
import type { Utilisateur } from '@/types/utilisateur'
import { lireProfil } from './utilisateurs'

export interface DonneesInscription {
  nom: string
  email: string
  telephone: string
  motDePasse: string
}

export interface ResultatInscription {
  utilisateur: User
  profilIncomplet: boolean
}

export interface ResultatConnexion {
  utilisateur: User
  profil: Utilisateur | null
  profilIncomplet: boolean
}

const IDENTIFIANTS_INCORRECTS = 'Email ou mot de passe incorrect.'

const MESSAGES_FIREBASE: Record<string, string> = {
  'auth/email-already-in-use': 'Cette adresse email est déjà utilisée.',
  'auth/invalid-email': MESSAGES_VALIDATION.emailInvalide,
  'auth/weak-password': MESSAGES_VALIDATION.motDePasseCourt,
  'auth/invalid-credential': IDENTIFIANTS_INCORRECTS,
  'auth/user-not-found': IDENTIFIANTS_INCORRECTS,
  'auth/wrong-password': IDENTIFIANTS_INCORRECTS,
  'auth/user-disabled': 'Ce compte est désactivé. Contactez le support.',
  'auth/invalid-phone-number': 'Saisissez un numéro malgache valide.',
  'auth/invalid-verification-code': 'Code SMS incorrect. Réessayez.',
  'auth/code-expired': 'Ce code a expiré. Demandez-en un nouveau.',
  'auth/missing-verification-code': 'Saisissez le code reçu par SMS.',
  'auth/captcha-check-failed': 'La vérification de sécurité a échoué. Réessayez.',
  'auth/popup-closed-by-user': 'Connexion Google annulée.',
  'auth/cancelled-popup-request': 'Une connexion Google est déjà en cours.',
  'auth/popup-blocked': 'Autorisez les fenêtres surgissantes pour continuer.',
  'auth/account-exists-with-different-credential': 'Un compte existe déjà avec cette adresse email.',
  'auth/network-request-failed': 'Connexion réseau indisponible. Réessayez.',
  'auth/too-many-requests': 'Trop de tentatives. Réessayez plus tard.',
  'auth/operation-not-allowed': 'Ce mode de connexion est indisponible.',
}

function codeFirebase(erreur: unknown): string | null {
  if (!(erreur instanceof Error) || !('code' in erreur)) return null

  return typeof erreur.code === 'string' ? erreur.code : null
}

export function traduireErreurAuth(erreur: unknown): string {
  const code = codeFirebase(erreur)
  if (!code) return MESSAGES_VALIDATION.erreurInconnue

  return MESSAGES_FIREBASE[code] ?? MESSAGES_VALIDATION.erreurInconnue
}

async function enregistrerProfil(uid: string, profil: Utilisateur): Promise<boolean> {
  try {
    await setDoc(doc(db, 'utilisateurs', uid), { ...profil, creeLe: serverTimestamp() })
    return false
  } catch {
    return true
  }
}

export async function inscrire(donnees: DonneesInscription): Promise<ResultatInscription> {
  const identifiants = await createUserWithEmailAndPassword(
    auth,
    donnees.email,
    donnees.motDePasse,
  )
  const profil: Utilisateur = {
    nom: donnees.nom,
    email: donnees.email,
    telephone: donnees.telephone,
  }
  const profilIncomplet = await enregistrerProfil(identifiants.user.uid, profil)

  return { utilisateur: identifiants.user, profilIncomplet }
}

export async function connecter(email: string, motDePasse: string): Promise<ResultatConnexion> {
  const identifiants = await signInWithEmailAndPassword(auth, email, motDePasse)
  const profil = await lireProfil(identifiants.user.uid)

  return { utilisateur: identifiants.user, profil, profilIncomplet: profil === null }
}

export async function envoyerResetMotDePasse(email: string): Promise<void> {
  try {
    await sendPasswordResetEmail(auth, email)
  } catch (erreur) {
    // Ne révèle pas l’existence d’un compte : le message de confirmation reste identique.
    if (codeFirebase(erreur) === 'auth/user-not-found') return
    throw erreur
  }
}

export async function deconnecter(): Promise<void> {
  await signOut(auth)
}

export function creerVerificateurRecaptcha(container: HTMLElement | string): RecaptchaVerifier {
  return new RecaptchaVerifier(auth, container, { size: 'invisible' })
}

export async function envoyerCodeTelephone(
  telephone: string,
  verificateur: RecaptchaVerifier,
): Promise<ConfirmationResult> {
  return signInWithPhoneNumber(auth, telephone, verificateur)
}

export async function connecterAvecTelephone(
  resultat: ConfirmationResult,
  code: string,
): Promise<ResultatConnexion> {
  await resultat.confirm(code)
  const utilisateur = auth.currentUser
  if (!utilisateur) throw new Error('La connexion n’a pas pu être finalisée. Réessayez.')

  const profil = await lireProfil(utilisateur.uid)
  return { utilisateur, profil, profilIncomplet: profil === null }
}

export async function connecterAvecGoogle(): Promise<ResultatConnexion> {
  const fournisseur = new GoogleAuthProvider()
  fournisseur.setCustomParameters({ prompt: 'select_account' })
  const identifiants = await signInWithPopup(auth, fournisseur)
  const utilisateur = identifiants.user
  const profil = await lireProfil(utilisateur.uid)
  if (profil) return { utilisateur, profil, profilIncomplet: false }

  const profilGoogle: Utilisateur = {
    nom: utilisateur.displayName ?? utilisateur.email?.split('@')[0] ?? 'Utilisateur',
    email: utilisateur.email ?? undefined,
    telephone: '',
    urlPhoto: utilisateur.photoURL ?? undefined,
  }
  const echec = await enregistrerProfil(utilisateur.uid, profilGoogle)
  return { utilisateur, profil: echec ? null : profilGoogle, profilIncomplet: true }
}
