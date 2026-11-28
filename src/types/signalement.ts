import type { Horodatage } from './common'

// signalements/{annonceId}_{uid}
export interface Signalement {
  annonceId: string
  signaleurId: string
  motif: string // texte libre
  traite: boolean
  creeLe: Horodatage
}