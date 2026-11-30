export const normaliserTexte = (texte: string): string =>
  texte.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();