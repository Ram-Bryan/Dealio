export const STATUTS = {
  publie: { libelle: 'Publiée', affichageListe: true },
  conclu: { libelle: 'Conclue', affichageListe: false },
  supprime: { libelle: 'Supprimée', affichageListe: false },
} as const

export type Statut = keyof typeof STATUTS

export const STATUTS_IDS = Object.keys(STATUTS) as Statut[]
