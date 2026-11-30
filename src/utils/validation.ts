import {
  MESSAGES_VALIDATION,
  MOT_DE_PASSE_LONGUEUR_MIN,
  NOM_LONGUEUR,
} from '@/constants/validation'

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validerNom(valeur: string): string | null {
  const nom = valeur.trim()

  if (!nom) return MESSAGES_VALIDATION.nomRequis
  if (nom.length < NOM_LONGUEUR.min) return MESSAGES_VALIDATION.nomTropCourt
  if (nom.length > NOM_LONGUEUR.max) return MESSAGES_VALIDATION.nomTropLong

  return null
}

export function validerEmail(valeur: string): string | null {
  const email = valeur.trim()

  if (!email) return MESSAGES_VALIDATION.emailRequis
  if (!REGEX_EMAIL.test(email)) return MESSAGES_VALIDATION.emailInvalide

  return null
}

export function validerMotDePasse(valeur: string): string | null {
  if (!valeur) return MESSAGES_VALIDATION.motDePasseRequis
  if (valeur.length < MOT_DE_PASSE_LONGUEUR_MIN) return MESSAGES_VALIDATION.motDePasseCourt

  return null
}

export function validerMotDePasseSaisi(valeur: string): string | null {
  if (!valeur.trim()) return MESSAGES_VALIDATION.motDePasseRequis

  return null
}

export function validerConditions(acceptee: boolean): string | null {
  return acceptee ? null : MESSAGES_VALIDATION.conditionsRequises
}
