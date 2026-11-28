export const TYPES_TRANSACTION = {
  vente: { libelle: 'Vente', libelleConclu: 'Vendue', necessitePeriodicite: false },
  location: { libelle: 'Location', libelleConclu: 'Louée', necessitePeriodicite: true },
} as const

export type TypeTransaction = keyof typeof TYPES_TRANSACTION

export const TYPES_TRANSACTION_IDS = Object.keys(TYPES_TRANSACTION) as TypeTransaction[]

export function estTypeTransaction(valeur: unknown): valeur is TypeTransaction {
  return typeof valeur === 'string' && valeur in TYPES_TRANSACTION
}