export function cibleRedirectionSure(cible: unknown, parDefaut = '/accueil'): string {
  if (typeof cible !== 'string') return parDefaut
  if (!cible.startsWith('/')) return parDefaut
  if (cible.startsWith('//') || cible.startsWith('/\\')) return parDefaut

  return cible
}
