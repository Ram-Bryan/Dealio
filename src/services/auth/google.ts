import { Capacitor } from '@capacitor/core'
import { FirebaseAuthentication } from '@capacitor-firebase/authentication'
import { GoogleAuthProvider, signInWithPopup, type User as FirebaseUser } from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { auth, db } from '@/firebase/config'

const provider = new GoogleAuthProvider()
provider.setCustomParameters({ prompt: 'select_account' })

export async function connecterGoogle(telephone?: string): Promise<FirebaseUser | null> {
  try {
    if (Capacitor.isNativePlatform()) {
      const resultat = await FirebaseAuthentication.signInWithGoogle({
        mode: 'popup',
        useCredentialManager: true,
      })

      if (!resultat.user) return null

      await synchroniserProfilNatif(
        resultat.user.uid,
        resultat.user.displayName,
        resultat.user.email,
        resultat.user.photoUrl,
        telephone || resultat.user.phoneNumber,
      )
      return auth.currentUser
    }

    const resultat = await signInWithPopup(auth, provider)
    await synchroniserProfilFirebase(resultat.user, telephone)
    return resultat.user
  } catch (error: unknown) {
    throw new Error(traduireErreurGoogle(error))
  }
}

async function synchroniserProfilFirebase(user: FirebaseUser, telephone?: string): Promise<void> {
  await synchroniserProfilNatif(user.uid, user.displayName, user.email, user.photoURL, telephone)
}

async function synchroniserProfilNatif(
  uid: string,
  nomGoogle: string | null,
  emailGoogle: string | null,
  photoGoogle: string | null,
  telephone?: string | null,
): Promise<void> {
  const profilRef = doc(db, 'utilisateurs', uid)
  const snapshot = await getDoc(profilRef)
  const existant = snapshot.exists() ? snapshot.data() : {}

  await setDoc(profilRef, {
    nom: existant.nom || nomGoogle || 'Utilisateur Google',
    email: emailGoogle || '',
    telephone: telephone || existant.telephone || '',
    urlPhoto: photoGoogle || existant.urlPhoto || '',
  }, { merge: true })
}

function traduireErreurGoogle(error: unknown): string {
  const code = error instanceof Error && 'code' in error
    ? String((error as Error & { code: string }).code)
    : ''

  if (code.includes('popup-blocked')) return 'Autorisez les fenêtres contextuelles pour continuer avec Google.'
  if (code.includes('popup-closed-by-user')) return 'La fenêtre Google a été fermée avant la connexion.'
  if (code.includes('cancelled-popup-request')) return 'Une autre fenêtre de connexion est déjà ouverte.'
  if (code.includes('unauthorized-domain')) return 'Ce domaine n’est pas autorisé dans Firebase Authentication.'
  if (code.includes('argument-error')) return 'Configuration Google invalide. Vérifiez le fournisseur Google dans Firebase.'
  if (code.includes('auth/')) return 'Échec de l’authentification Google. Vérifiez Firebase Authentication.'

  return 'Impossible de se connecter avec Google. Réessayez.'
}
