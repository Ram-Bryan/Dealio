export function nomLocaliteAffiche(villeNom: string): string {
  const nomCourt = villeNom.replace(/\s*\([^)]*\)\s*$/, '').trim()
  return nomCourt || villeNom
}