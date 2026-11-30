import { MESSAGES_VALIDATION } from '@/constants/validation'

export interface DonneesInscription {
  nom: string
  email: string
  telephone: string
  motDePasse: string
}

export async function inscrire(donnees: DonneesInscription): Promise<void> {
  void donnees
}

export function traduireErreurAuth(erreur: unknown): string {
  if (erreur instanceof Error) return erreur.message

  return MESSAGES_VALIDATION.erreurInconnue
}
