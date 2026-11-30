import type { Ville } from '@/types/ville'

let cache: Ville[] | null = null

export async function chargerVilles(): Promise<Ville[]> {
  if (cache) return cache
  const module = await import('@/data/data.json')
  const data = module.default as {
    data: { commune: Array<{ id: string; name_local: string; parent_name_local: string; parent_id: string }> }
  }
  cache = data.data.commune.map((ville) => ({
    id: ville.id,
    nom: ville.name_local,
    district: ville.parent_name_local,
    region: '',
  }))
  return cache
}

export async function rechercherVilles(recherche: string): Promise<Ville[]> {
  const villes = await chargerVilles()
  const nettoyer = (texte: string) => texte.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
  const filtre = nettoyer(recherche)
  return villes.filter((ville) => nettoyer(`${ville.nom} ${ville.district}`).includes(filtre)).slice(0, 30)
}
