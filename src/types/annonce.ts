import type { Horodatage } from './common'
import type { Statut } from '@/constants/statuts'
import type { TypeTransaction } from '@/constants/typesTransaction'
import type { Periodicite } from '@/constants/periodicites'

export interface Localisation {
  villeId: string
  villeNom: string
  quartier?: string
}

export interface Annonce {
  proprietaireId: string
  proprietaireNom: string
  titre: string
  description: string
  categorieId: string
  typeTransaction: TypeTransaction
  prix: number // entier (int64)
  periodicite?: Periodicite // location seulement
  localisation: Localisation
  miniature?: string // data URL base64, absente si aucune photo
  statut: Statut
  publieLe: Horodatage
}

// Données fournies par le formulaire de publication
// (statut, publieLe, proprietaire* sont ajoutés par le service)
export type AnnonceFormulaire = Omit<
  Annonce,
  'proprietaireId' | 'proprietaireNom' | 'statut' | 'publieLe' | 'miniature'
>

// annonces/{annonceId}/photos/{photoId}
export interface PhotoAnnonce {
  donnees: string // data URL base64
  ordre: number // entier (int64)
}

// annonces/{annonceId}/historiqueStatuts/{historiqueId}
export interface HistoriqueStatut {
  statut: Statut
  creeLe: Horodatage
  auteurId: string
}