import { Capacitor } from '@capacitor/core'
import { FirebaseAuthentication } from '@capacitor-firebase/authentication'
import {
  GoogleAuthProvider,
  signInWithCredential,
  signInWithPopup,
  type User as FirebaseUser,
} from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { auth, db } from '@/firebase/config'
import { normaliserTelephone } from '@/utils/telephone'

const provider = new GoogleAuthProvider()
provider.setCustomParameters({ prompt: 'select_account' })

export async function connecterGoogle(telephone?: string, paysTelephone?: string): Promise<FirebaseUser | null> {
  const telephoneE164: string | undefined = telephone
    ? normaliserTelephone(telephone, (paysTelephone || 'MG') as import('libphonenumber-js/max').CountryCode) ?? undefined
    : undefined
  if (telephone && !telephoneE164) throw new Error('Numéro de téléphone invalide')

  try {
    if (Capacitor.isNativePlatform()) {
      // 1. Connexion native : ouvre le sélecteur de compte Google d'Android
      const resultat = await FirebaseAuthentication.signInWithGoogle({
        useCredentialManager: true,
      })

      // 2. Avec skipNativeAuth, resultat.user est vide : on lit le jeton
      const idToken = resultat.credential?.idToken
      if (!idToken) throw new Error('Google n’a pas retourné le jeton d’identification.')

      // 3. Connexion dans le SDK web : c'est lui que lit le reste de l'app
      const credential = GoogleAuthProvider.credential(idToken)
      const sessionWeb = await signInWithCredential(auth, credential)

      await synchroniserProfilFirebase(sessionWeb.user, telephoneE164, paysTelephone)
      return sessionWeb.user
    }

    // Navigateur (dev)
    const resultat = await signInWithPopup(auth, provider)
    await synchroniserProfilFirebase(resultat.user, telephoneE164, paysTelephone)
    return resultat.user
  } catch (error: unknown) {
    console.error('[connecterGoogle]', error) // garde le code brut visible dans chrome://inspect
    throw new Error(traduireErreurGoogle(error))
  }
}

async function synchroniserProfilFirebase(user: FirebaseUser, telephone?: string, paysTelephone?: string): Promise<void> {
  const profilRef = doc(db, 'utilisateurs', user.uid)
  const snapshot = await getDoc(profilRef)
  const existant = snapshot.exists() ? snapshot.data() : {}

  await setDoc(
    profilRef,
    {
      nom: existant.nom || user.displayName || 'Utilisateur Google',
      email: user.email || '',
      telephone: telephone || existant.telephone || '',
      paysTelephone: telephone ? paysTelephone : existant.paysTelephone || '',
      urlPhoto: user.photoURL || existant.urlPhoto || '',
    },
    { merge: true },
  )
}

function traduireErreurGoogle(error: unknown): string {
  const code =
    error instanceof Error && 'code' in error
      ? String((error as Error & { code: string }).code)
      : ''

  if (code.includes('popup-blocked'))
    return 'Autorisez les fenêtres contextuelles pour continuer avec Google.'
  if (code.includes('popup-closed-by-user'))
    return 'La fenêtre Google a été fermée avant la connexion.'
  if (code.includes('cancelled-popup-request'))
    return 'Une autre fenêtre de connexion est déjà ouverte.'
  if (code.includes('unauthorized-domain'))
    return 'Ce domaine n’est pas autorisé dans Firebase Authentication.'
  if (code.includes('argument-error'))
    return 'Configuration Google invalide. Vérifiez le fournisseur Google dans Firebase.'
  if (code.includes('auth/'))
    return 'Échec de l’authentification Google. Vérifiez Firebase Authentication.'

  return 'Impossible de se connecter avec Google. Réessayez.'
}
