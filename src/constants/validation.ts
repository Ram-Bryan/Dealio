export const NOM_LONGUEUR = { min: 2, max: 80 } as const
export const MOT_DE_PASSE_LONGUEUR_MIN = 6
export const MOT_DE_PASSE_LONGUEUR_FORTE = 9
export const PREFIXES_MOBILES_MG = ['32', '33', '34', '37', '38'] as const

export const LIBELLES_FORCE_MOT_DE_PASSE = [
  'Requis',
  `Court (min ${String(MOT_DE_PASSE_LONGUEUR_MIN)})`,
  'Moyen',
  'Excellent',
] as const

export const MESSAGES_VALIDATION = {
  nomRequis: 'Saisissez votre nom complet.',
  nomTropCourt: `Le nom doit contenir au moins ${String(NOM_LONGUEUR.min)} caractères.`,
  nomTropLong: `Le nom ne peut pas dépasser ${String(NOM_LONGUEUR.max)} caractères.`,
  emailRequis: 'Saisissez votre adresse email.',
  emailInvalide: 'Saisissez une adresse email valide.',
  telephoneRequis: 'Saisissez votre numéro de téléphone.',
  telephoneInvalide: 'Saisissez un numéro malgache valide (ex. 034 12 345 67).',
  motDePasseRequis: 'Saisissez un mot de passe.',
  motDePasseCourt: `Le mot de passe doit contenir au moins ${String(MOT_DE_PASSE_LONGUEUR_MIN)} caractères.`,
  conditionsRequises: 'Vous devez accepter les conditions d’utilisation.',
  erreurInconnue: 'Une erreur est survenue. Réessayez.',
} as const
