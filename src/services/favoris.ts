import { collection, deleteDoc, doc, getDoc, getDocs, limit, orderBy, query, serverTimestamp, setDoc, startAfter, DocumentSnapshot } from 'firebase/firestore'
import { db } from '@/firebase/config'
import { auth } from '@/firebase/config'
import type { AvecId } from '@/types/common'
import type { Favori } from '@/types/favori'
import type { Periodicite } from '@/constants/periodicites'

function utilisateur() {
  if (!auth.currentUser) throw new Error('Vous devez être connecté')
  return auth.currentUser
}

export async function ajouterFavori(donnees: { annonceId: string; titre: string; prix: number; periodicite?: Periodicite; villeNom: string; miniature?: string }): Promise<void> {
  const uid = utilisateur().uid
  try {
    await setDoc(doc(db, 'utilisateurs', uid, 'favoris', donnees.annonceId), {
      titre: donnees.titre, prix: donnees.prix, periodicite: donnees.periodicite ?? null,
      villeNom: donnees.villeNom, miniature: donnees.miniature ?? null, creeLe: serverTimestamp(),
    })
  } catch { throw new Error('Impossible d’ajouter cette annonce aux favoris') }
}

export async function retirerFavori(annonceId: string): Promise<void> {
  try { await deleteDoc(doc(db, 'utilisateurs', utilisateur().uid, 'favoris', annonceId)) }
  catch { throw new Error('Impossible de retirer ce favori') }
}

export async function estFavori(annonceId: string): Promise<boolean> {
  if (!auth.currentUser) return false
  const snapshot = await getDoc(doc(db, 'utilisateurs', auth.currentUser.uid, 'favoris', annonceId))
  return snapshot.exists()
}

export async function listerFavoris(pageSize = 12, curseur?: DocumentSnapshot): Promise<{ favoris: AvecId<Favori>[]; curseur: DocumentSnapshot | null }> {
  const uid = utilisateur().uid
  let requete = query(collection(db, 'utilisateurs', uid, 'favoris'), orderBy('creeLe', 'desc'), limit(pageSize))
  if (curseur) requete = query(collection(db, 'utilisateurs', uid, 'favoris'), orderBy('creeLe', 'desc'), startAfter(curseur), limit(pageSize))
  const snapshot = await getDocs(requete)
  return { favoris: snapshot.docs.map((item) => ({ id: item.id, ...(item.data() as Favori) })), curseur: snapshot.docs.at(-1) ?? null }
}
