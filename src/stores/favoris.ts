import { defineStore } from 'pinia'
import { ref } from 'vue'
import { Timestamp } from 'firebase/firestore'
import type { AvecId } from '@/types/common'
import type { Favori } from '@/types/favori'
import type { Periodicite } from '@/constants/periodicites'
import type { TypeTransaction } from '@/constants/typesTransaction'
import {
  ajouterFavori,
  retirerFavori,
  estFavori,
  listerFavoris,
} from '@/services/favoris'

export interface DonneesFavori {
  annonceId: string
  titre: string
  prix: number
  periodicite?: Periodicite
  villeNom: string
  miniature?: string
  typeTransaction?: TypeTransaction
  categorieId?: string
}

export const useFavorisStore = defineStore('favoris', () => {
  const favoris = ref<AvecId<Favori>[]>([])
  const etats = ref<Record<string, boolean>>({})
  const chargement = ref(false)
  const operations = new Set<string>()

  async function synchroniserAnnonce(annonceId: string): Promise<void> {
    if (!annonceId) return
    try {
      etats.value[annonceId] = await estFavori(annonceId)
    } catch {
      etats.value[annonceId] = false
    }
  }

  async function chargerListe(): Promise<void> {
    chargement.value = true
    try {
      const resultat = await listerFavoris()
      favoris.value = resultat.favoris
      resultat.favoris.forEach((favori) => { etats.value[favori.id] = true })
    } finally {
      chargement.value = false
    }
  }

  async function basculer(donnees: DonneesFavori): Promise<void> {
    const id = donnees.annonceId
    if (operations.has(id)) return

    operations.add(id)
    const ancienEtat = Boolean(etats.value[id])
    const nouvelEtat = !ancienEtat
    etats.value[id] = nouvelEtat

    if (nouvelEtat) {
      favoris.value = [
        {
          id,
          titre: donnees.titre,
          prix: donnees.prix,
          periodicite: donnees.periodicite,
          villeNom: donnees.villeNom,
          miniature: donnees.miniature,
          typeTransaction: donnees.typeTransaction,
          categorieId: donnees.categorieId,
          creeLe: Timestamp.now(),
        },
        ...favoris.value.filter((favori) => favori.id !== id),
      ]
    } else {
      favoris.value = favoris.value.filter((favori) => favori.id !== id)
    }

    try {
      if (nouvelEtat) {
        await ajouterFavori(donnees)
      } else {
        await retirerFavori(id)
      }
    } catch {
      etats.value[id] = ancienEtat
      if (ancienEtat) await chargerListe()
      else favoris.value = favoris.value.filter((favori) => favori.id !== id)
    } finally {
      operations.delete(id)
    }
  }

  async function retirer(id: string): Promise<void> {
    if (operations.has(id)) return
    operations.add(id)
    const copie = [...favoris.value]
    etats.value[id] = false
    favoris.value = favoris.value.filter((favori) => favori.id !== id)

    try {
      await retirerFavori(id)
    } catch {
      favoris.value = copie
      etats.value[id] = true
      throw new Error('Impossible de retirer ce favori')
    } finally {
      operations.delete(id)
    }
  }

  function reinitialiser(): void {
    favoris.value = []
    etats.value = {}
  }

  return {
    favoris,
    etats,
    chargement,
    synchroniserAnnonce,
    chargerListe,
    basculer,
    retirer,
    reinitialiser,
  }
})
