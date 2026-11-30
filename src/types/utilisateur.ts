export type TypeCompte = 'particulier' | 'pro'

export interface Utilisateur {
  nom: string
  email?: string
  telephone: string // format +261...
  urlPhoto?: string
  typeCompte?: TypeCompte
  ville?: string
  alertesWhatsApp?: boolean
  conditionsAcceptees?: boolean
}
