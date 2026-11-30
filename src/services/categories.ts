import { collection, getDocs, query, orderBy } from 'firebase/firestore'
import { db } from '@/firebase/config'
import type { AvecId } from '@/types/common'
import type { Categorie } from '@/types/categorie'

let cache: AvecId<Categorie>[] | null = null

export async function listerCategories(): Promise<AvecId<Categorie>[]> {
  if (cache) return cache
  try {
    const snapshot = await getDocs(query(collection(db, 'categories'), orderBy('libelle')))
    cache = snapshot.docs.map((doc) => ({ id: doc.id, ...(doc.data() as Categorie) }))
    return cache.sort((a, b) => {
      if (a.libelle === 'Autre') return 1
      if (b.libelle === 'Autre') return -1
      return a.libelle.localeCompare(b.libelle)
    })
  } catch {
    throw new Error('Impossible de charger les catégories')
  }
}
