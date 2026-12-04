import { collection, deleteDoc, doc, getDoc, getDocs, limit, query, serverTimestamp, setDoc, startAfter, type DocumentSnapshot } from 'firebase/firestore'
import { db } from '@/firebase/config'
import { auth } from '@/firebase/config'
import type { AvecId } from '@/types/common'
import type { Favori } from '@/types/favori'
import type { Periodicite } from '@/constants/periodicites'
import type { TypeTransaction } from '@/constants/typesTransaction'

function utilisateur() {
  if (!auth.currentUser) throw new Error('Vous devez être connecté')
  return auth.currentUser
}

export interface DonneesAjoutFavori {
  annonceId: string
  titre: string
  prix: number
  periodicite?: Periodicite
  villeNom: string
  miniature?: string
  typeTransaction?: TypeTransaction
  categorieId?: string
}

export async function ajouterFavori(donnees: DonneesAjoutFavori): Promise<void> {
  const uid = utilisateur().uid
  try {
    await setDoc(doc(db, 'utilisateurs', uid, 'favoris', donnees.annonceId), {
      titre: donnees.titre,
      prix: donnees.prix,
      periodicite: donnees.periodicite ?? null,
      villeNom: donnees.villeNom,
      miniature: donnees.miniature ?? null,
      typeTransaction: donnees.typeTransaction ?? null,
      categorieId: donnees.categorieId ?? null,
      creeLe: serverTimestamp(),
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
  let requete = query(collection(db, 'utilisateurs', uid, 'favoris'), limit(pageSize))
  if (curseur) requete = query(collection(db, 'utilisateurs', uid, 'favoris'), startAfter(curseur), limit(pageSize))
  const snapshot = await getDocs(requete)
  const favoris = snapshot.docs
    .map((item) => ({ id: item.id, ...(item.data() as Favori) }))
    .sort((a, b) => {
      const ta = typeof (a.creeLe as { toMillis?: () => number })?.toMillis === 'function'
        ? (a.creeLe as { toMillis: () => number }).toMillis() : 0
      const tb = typeof (b.creeLe as { toMillis?: () => number })?.toMillis === 'function'
        ? (b.creeLe as { toMillis: () => number }).toMillis() : 0
      return tb - ta
    })
  return { favoris, curseur: snapshot.docs.at(-1) ?? null }
}
