const formateurNombre = new Intl.NumberFormat('fr-FR')

export function formaterNombre(valeur: number): string {
  return formateurNombre.format(valeur).replace(/[\u00a0\u202f]/g, ' ')
}