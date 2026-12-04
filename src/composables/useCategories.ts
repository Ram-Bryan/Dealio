import { ref } from 'vue'
import { listerCategories } from '@/services/categories'
import type { AvecId } from '@/types/common'
import type { Categorie } from '@/types/categorie'
import { messageErreurClient } from '@/utils/errors'

const categories = ref<AvecId<Categorie>[]>([])
const chargement = ref(false)
const erreur = ref('')
let chargementEnCours: Promise<void> | null = null

async function charger(force = false): Promise<void> {
  if (!force && categories.value.length) return
  if (chargementEnCours) return chargementEnCours

  chargement.value = true
  erreur.value = ''
  chargementEnCours = (async () => {
    try {
      categories.value = await listerCategories()
    } catch (error) {
      erreur.value = messageErreurClient(error, 'Impossible de charger les catégories')
    } finally {
      chargement.value = false
      chargementEnCours = null
    }
  })()

  return chargementEnCours
}

function nomCategorie(id?: string | null): string {
  if (!id) return ''
  return categories.value.find((categorie) => categorie.id === id)?.libelle ?? ''
}

function iconeCategorie(id?: string | null): string {
  if (!id) return ''
  return categories.value.find((categorie) => categorie.id === id)?.icone ?? ''
}

export function useCategories() {
  return {
    categories,
    chargement,
    erreur,
    charger,
    nomCategorie,
    iconeCategorie,
  }
}
