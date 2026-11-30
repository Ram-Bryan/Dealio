import { doc, getDoc } from 'firebase/firestore'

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

  return profil
}
