import { doc, getDoc, updateDoc, collection, getDocs, writeBatch } from 'firebase/firestore'
import { deleteUser, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth'
import { db, auth } from '@/firebase/config'
import type { Utilisateur } from '@/types/utilisateur'
import { normaliserTelephone } from '@/utils/telephone'
import { supprimerMesAnnonces } from '@/services/annonces'

export async function lireProfil(uid: string): Promise<Utilisateur | null> {
  try {
    const snapshot = await getDoc(doc(db, 'utilisateurs', uid))
    return snapshot.exists() ? (snapshot.data() as Utilisateur) : null
  } catch { throw new Error('Impossible de charger le profil') }
}

export async function mettreAJourProfil(donnees: { nom: string; telephone: string; paysTelephone?: string; urlPhoto?: string }): Promise<void> {
  if (!auth.currentUser) throw new Error('Vous devez être connecté')
  const telephone = normaliserTelephone(donnees.telephone, (donnees.paysTelephone || 'MG') as import('libphonenumber-js/max').CountryCode)
  if (!telephone) throw new Error('Numéro de téléphone invalide')
  if (donnees.nom.trim().length < 2) throw new Error('Le nom doit contenir au moins 2 caractères')
  try {
    await updateDoc(doc(db, 'utilisateurs', auth.currentUser.uid), {
      nom: donnees.nom.trim(), telephone,
      ...(donnees.paysTelephone ? { paysTelephone: donnees.paysTelephone } : {}),
      ...(donnees.urlPhoto ? { urlPhoto: donnees.urlPhoto } : {}),
    })
  } catch { throw new Error('Impossible de mettre à jour le profil') }
}

export async function supprimerCompte(motDePasse?: string): Promise<void> {
  const user = auth.currentUser
  if (!user) throw new Error('Vous devez être connecté')
  try {
    await supprimerMesAnnonces()
    const uid = user.uid
    const batch = writeBatch(db)
    const favoris = await getDocs(collection(db, 'utilisateurs', uid, 'favoris'))
    favoris.forEach((item) => batch.delete(item.ref))
    const notifications = await getDocs(collection(db, 'utilisateurs', uid, 'notifications'))
    notifications.forEach((item) => batch.delete(item.ref))
    batch.delete(doc(db, 'utilisateurs', uid))
    await batch.commit()
  } catch { throw new Error('Impossible de préparer la suppression du compte') }
  try {
    await deleteUser(user)
  } catch (error: unknown) {
    const code = error instanceof Error && 'code' in error ? String((error as Error & { code: string }).code) : ''
    if (code === 'auth/requires-recent-login') {
      if (!motDePasse || !user.email) throw new Error('Session ancienne : ressaisissez votre mot de passe')
      await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, motDePasse))
      await deleteUser(user)
      return
    }
    throw new Error('Impossible de supprimer définitivement le compte')
  }
}
