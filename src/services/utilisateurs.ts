import type { Utilisateur } from '@/types/utilisateur'

// Lit utilisateurs/{uid}. Renvoie null si le profil n'existe pas.
export async function lireProfil(_uid: string): Promise<Utilisateur | null> {
  return null
}
