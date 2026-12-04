import type { Horodatage } from './common'
import type { Periodicite } from '@/constants/periodicites'
import type { TypeTransaction } from '@/constants/typesTransaction'

// utilisateurs/{uid}/favoris/{annonceId} : copies pour afficher la liste en 1 requête
export interface Favori {
  titre: string
  prix: number
  periodicite?: Periodicite
  villeNom: string
  miniature?: string
  typeTransaction?: TypeTransaction
  categorieId?: string
  creeLe: Horodatage
}
