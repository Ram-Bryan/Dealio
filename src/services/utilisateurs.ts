import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'

import { db } from '@/firebase/config'
import type { Utilisateur } from '@/types/utilisateur'

export async function lireProfil(uid: string): Promise<Utilisateur | null> {
  const instantane = await getDoc(doc(db, 'utilisateurs', uid))
  if (!instantane.exists()) return null

  const donnees = instantane.data()
  if (typeof donnees.nom !== 'string' || typeof donnees.telephone !== 'string') return null

  const profil: Utilisateur = { nom: donnees.nom, telephone: donnees.telephone }
  if (typeof donnees.email === 'string') profil.email = donnees.email
  if (typeof donnees.urlPhoto === 'string') profil.urlPhoto = donnees.urlPhoto
  if (typeof donnees.ville === 'string') profil.ville = donnees.ville
  if (typeof donnees.alertesWhatsApp === 'boolean') {
    profil.alertesWhatsApp = donnees.alertesWhatsApp
  }
  if (typeof donnees.conditionsAcceptees === 'boolean') {
    profil.conditionsAcceptees = donnees.conditionsAcceptees
  }
  if (donnees.typeCompte === 'particulier' || donnees.typeCompte === 'pro') {
    profil.typeCompte = donnees.typeCompte
  }

  return profil
}

export async function mettreAJourProfil(uid: string, profil: Utilisateur): Promise<void> {
  await setDoc(
    doc(db, 'utilisateurs', uid),
    {
      ...profil,
      ...(profil.conditionsAcceptees ? { conditionsAccepteesLe: serverTimestamp() } : {}),
      modifieLe: serverTimestamp(),
    },
    { merge: true },
  )
}
