export const TYPES_NOTIFICATION = {
  annonce_signalee: { libelle: 'Votre annonce a été signalée' },
} as const

export type TypeNotification = keyof typeof TYPES_NOTIFICATION