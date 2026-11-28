// Du plus court au plus long (ordre d'affichage du sélecteur)
export const PERIODICITES = {
  heure: { libelle: 'Par heure', suffixe: '/heure' },
  jour: { libelle: 'Par jour', suffixe: '/jour' },
  semaine: { libelle: 'Par semaine', suffixe: '/semaine' },
  mois: { libelle: 'Par mois', suffixe: '/mois' },
} as const

export type Periodicite = keyof typeof PERIODICITES

export const PERIODICITES_IDS = Object.keys(PERIODICITES) as Periodicite[]

export function estPeriodicite(valeur: unknown): valeur is Periodicite {
  return typeof valeur === 'string' && valeur in PERIODICITES
}