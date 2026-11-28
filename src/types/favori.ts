import type { Horodatage } from './common'
import type { Periodicite } from '@/constants/periodicites'

// utilisateurs/{uid}/favoris/{annonceId} : copies pour afficher la liste en 1 requête
export interface Favori {
  titre: string
  prix: number
  periodicite?: Periodicite
  villeNom: string
  miniature?: string
  creeLe: Horodatage
}