import type { Annonce } from '@/types/annonce'
import type { AvecId } from '@/types/common'
import type { Statut } from '@/constants/statuts'

// Applique la règle de transition, écrit statut + historiqueStatuts dans un batch.
// Au passage à 'supprime', supprime aussi les photos. Lève une Error française si interdit.
export async function changerStatut(
  _annonceId: string,
  _de: Statut,
  _vers: Statut,
): Promise<void> {}

// Annonces de l'utilisateur connecté, hors 'supprime'.
export async function listerMesAnnonces(): Promise<AvecId<Annonce>[]> {
  return []
}

// Passe toutes les annonces de l'utilisateur connecté à 'supprime'.
// Appelée par A dans supprimerCompte.
export async function supprimerMesAnnonces(): Promise<void> {}
