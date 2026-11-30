import {
  MOT_DE_PASSE_LONGUEUR_FORTE,
  MOT_DE_PASSE_LONGUEUR_MIN,
} from '@/constants/validation'

export type ForceMotDePasse = 0 | 1 | 2 | 3

export function calculerForceMotDePasse(motDePasse: string): ForceMotDePasse {
  if (!motDePasse) return 0
  if (motDePasse.length < MOT_DE_PASSE_LONGUEUR_MIN) return 1

  const withVariety = /\p{N}/u.test(motDePasse) || /[^\p{L}\p{N}\s]/u.test(motDePasse)
  const estFort = motDePasse.length >= MOT_DE_PASSE_LONGUEUR_FORTE && withVariety

  return estFort ? 3 : 2
}
