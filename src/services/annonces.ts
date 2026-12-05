import {
  collection, doc, getDoc, getDocs,
  query, where, orderBy, limit, startAfter, serverTimestamp, writeBatch,
  type DocumentSnapshot,
} from 'firebase/firestore'
import { db, auth } from '@/firebase/config'
import type { Annonce, AnnonceFormulaire, PhotoAnnonce } from '@/types/annonce'
import type { AvecId } from '@/types/common'
import type { Statut } from '@/constants/statuts'
import { lireProfil } from '@/services/utilisateurs'

export interface FiltresAnnonces {
  categorieIds?: string[]
  typeTransaction?: 'vente' | 'location'
  villeId?: string
  villeNom?: string
  prixMin?: number
  prixMax?: number
}

const cacheAnnonces = new Map<string, AvecId<Annonce>>()
const cachePhotos = new Map<string, PhotoAnnonce[]>()

export function lireAnnonceCache(id: string): { annonce: AvecId<Annonce>; photos: PhotoAnnonce[] } | null {
  const annonce = cacheAnnonces.get(id)
  if (!annonce) return null
  return { annonce, photos: cachePhotos.get(id) ?? [] }
}

export function mettreAnnonceCache(id: string, annonce: AvecId<Annonce>, photos: PhotoAnnonce[] = []): void {
  cacheAnnonces.set(id, annonce)
  cachePhotos.set(id, photos)
}

export interface ResultatListe {
  annonces: AvecId<Annonce>[]
  curseur: DocumentSnapshot | null
}

function uidConnecte(): string {
  if (!auth.currentUser) throw new Error('Vous devez être connecté')
  return auth.currentUser.uid
}

function validerAnnonce(formulaire: AnnonceFormulaire): void {
  if (formulaire.titre.trim().length < 3) throw new Error('Le titre doit contenir au moins 3 caractères')
  if (formulaire.description.trim().length < 10) throw new Error('La description doit contenir au moins 10 caractères')
  if (!Number.isInteger(formulaire.prix) || formulaire.prix <= 0) throw new Error('Le prix doit être un entier positif')
  if (!formulaire.localisation.villeId) throw new Error('Choisissez une ville')
  if (!formulaire.categorieId) throw new Error('Choisissez une catégorie')
  if (formulaire.typeTransaction === 'location' && !formulaire.periodicite) throw new Error('Choisissez une périodicité pour une location')
  if (formulaire.typeTransaction === 'vente' && formulaire.periodicite) throw new Error('Une vente ne doit pas avoir de périodicité')
}

export async function listerAnnonces(filtres: FiltresAnnonces = {}, curseur?: DocumentSnapshot, pageSize = 12): Promise<ResultatListe> {
  try {
    const contraintes = [where('statut', '==', 'publie')]
    if (filtres.categorieIds?.length) contraintes.push(where('categorieId', 'in', filtres.categorieIds))
    if (filtres.typeTransaction) contraintes.push(where('typeTransaction', '==', filtres.typeTransaction))
    if (filtres.villeId) contraintes.push(where('localisation.villeId', '==', filtres.villeId))
    if (filtres.prixMin !== undefined) contraintes.push(where('prix', '>=', filtres.prixMin))
    if (filtres.prixMax !== undefined) contraintes.push(where('prix', '<=', filtres.prixMax))

    const triPrix = filtres.prixMin !== undefined || filtres.prixMax !== undefined
    let requete = query(collection(db, 'annonces'), ...contraintes, orderBy(triPrix ? 'prix' : 'publieLe', triPrix ? 'asc' : 'desc'), limit(pageSize))
    if (curseur) requete = query(collection(db, 'annonces'), ...contraintes, orderBy(triPrix ? 'prix' : 'publieLe', triPrix ? 'asc' : 'desc'), startAfter(curseur), limit(pageSize))
    const snapshot = await getDocs(requete)
    const annonces = snapshot.docs
      .map((item) => ({ id: item.id, ...(item.data() as Annonce) }))
      .filter((item) => item.statut !== 'supprime')
    annonces.forEach((annonce) => mettreAnnonceCache(annonce.id, annonce))
    return { annonces, curseur: snapshot.docs.at(-1) ?? null }
  } catch (error: unknown) {
    if (error instanceof Error) {
      const code = (error as Error & { code?: string }).code
      if (code === 'permission-denied') throw new Error('Lecture refusée. Réessayez plus tard.')
      if (code === 'failed-precondition' || error.message.includes('index')) throw new Error('Cette liste est temporairement indisponible. Réessayez plus tard.')
      throw new Error('Impossible de charger les annonces. Vérifiez votre connexion.')
    }
    throw new Error('Impossible de charger les annonces')
  }
}

export async function lireAnnonce(id: string): Promise<{ annonce: AvecId<Annonce>; photos: PhotoAnnonce[] }> {
  const annonceDoc = await getDoc(doc(db, 'annonces', id))
  if (!annonceDoc.exists() || annonceDoc.data().statut === 'supprime') throw new Error('Annonce introuvable')
  const annonce = { id: annonceDoc.id, ...(annonceDoc.data() as Annonce) }
  const photosSnapshot = await getDocs(query(collection(db, 'annonces', id, 'photos'), orderBy('ordre', 'asc')))
  const photos = photosSnapshot.docs.map((item) => item.data() as PhotoAnnonce)
  mettreAnnonceCache(id, annonce, photos)
  await lireProfil(annonce.proprietaireId)
  return { annonce, photos }
}

export async function creerAnnonce(formulaire: AnnonceFormulaire, photos: PhotoAnnonce[], miniature: string | null): Promise<string> {
  validerAnnonce(formulaire)
  if (photos.length > 4) throw new Error('Vous ne pouvez ajouter que 4 photos maximum')
  const uid = uidConnecte()
  const profil = await lireProfil(uid)
  const annonceRef = doc(collection(db, 'annonces'))
  const maintenant = serverTimestamp()
  const batch = writeBatch(db)
  const donneesAnnonce = { ...formulaire } as Partial<AnnonceFormulaire> & Record<string, unknown>
  if (formulaire.typeTransaction !== 'location') {
    delete donneesAnnonce.periodicite
  }

  const annonce: Record<string, unknown> = {
    ...donneesAnnonce,
    proprietaireId: uid,
    proprietaireNom: profil?.nom ?? auth.currentUser?.email ?? 'Utilisateur',
    statut: 'publie',
    publieLe: maintenant,
  }
  if (miniature) annonce.miniature = miniature
  batch.set(annonceRef, annonce)
  batch.set(doc(db, 'annonces', annonceRef.id, 'historiqueStatuts', annonceRef.id), { statut: 'publie', creeLe: maintenant, auteurId: uid })
  photos.forEach((photo, index) => {
    batch.set(doc(db, 'annonces', annonceRef.id, 'photos', `photo_${index}`), { donnees: photo.donnees, ordre: index })
  })
  try {
    await batch.commit()
    mettreAnnonceCache(annonceRef.id, { id: annonceRef.id, ...(annonce as unknown as Annonce) }, photos)
    return annonceRef.id
  } catch { throw new Error('Impossible de publier l’annonce') }
}

export async function modifierAnnonce(id: string, formulaire: AnnonceFormulaire, photos: PhotoAnnonce[], miniature: string | null): Promise<void> {
  validerAnnonce(formulaire)
  if (photos.length > 4) throw new Error('Vous ne pouvez ajouter que 4 photos maximum')
  const uid = uidConnecte()
  const existing = await getDoc(doc(db, 'annonces', id))
  if (!existing.exists() || existing.data().proprietaireId !== uid) throw new Error('Vous ne pouvez pas modifier cette annonce')
  const batch = writeBatch(db)
  const donnees: Record<string, unknown> = { ...formulaire, modifieLe: serverTimestamp() }
  if (formulaire.typeTransaction !== 'location') {
    delete donnees.periodicite
  }
  if (miniature) donnees.miniature = miniature
  else delete donnees.miniature
  batch.update(doc(db, 'annonces', id), donnees)
  const anciennes = await getDocs(collection(db, 'annonces', id, 'photos'))
  anciennes.forEach((photo) => batch.delete(photo.ref))
  photos.forEach((photo, index) => batch.set(doc(db, 'annonces', id, 'photos', `photo_${index}`), { donnees: photo.donnees, ordre: index }))
  try {
    await batch.commit()
    const precedente = cacheAnnonces.get(id)
    mettreAnnonceCache(id, { ...precedente, id, ...formulaire, statut: precedente?.statut ?? 'publie', proprietaireId: uid, proprietaireNom: precedente?.proprietaireNom ?? '' } as AvecId<Annonce>, photos)
  } catch { throw new Error('Impossible de modifier l’annonce') }
}

// Annonces de l'utilisateur connecté, hors 'supprime'.
export async function listerMesAnnonces(): Promise<AvecId<Annonce>[]> {
  const uid = uidConnecte()
  const snapshot = await getDocs(query(collection(db, 'annonces'), where('proprietaireId', '==', uid), orderBy('publieLe', 'desc')))
  return snapshot.docs
    .map((item) => ({ id: item.id, ...(item.data() as Annonce) }))
    .filter((item) => item.statut !== 'supprime')
}

export async function changerStatut(id: string, de: Statut, vers: Statut): Promise<void> {
  const uid = uidConnecte()
  const autorise =
    (de === 'publie' && (vers === 'conclu' || vers === 'supprime')) ||
    (de === 'conclu' && (vers === 'publie' || vers === 'supprime'))
  if (!autorise || vers === 'conclu' && de === 'conclu') throw new Error('Cette transition de statut est interdite')
  const annonceRef = doc(db, 'annonces', id)
  const snapshot = await getDoc(annonceRef)
  if (!snapshot.exists() || snapshot.data().proprietaireId !== uid) throw new Error('Vous ne pouvez pas modifier cette annonce')
  const batch = writeBatch(db)
  batch.update(annonceRef, { statut: vers, modifieLe: serverTimestamp(), publieLe: vers === 'publie' ? serverTimestamp() : snapshot.data().publieLe })
  batch.set(doc(collection(db, 'annonces', id, 'historiqueStatuts')), { statut: vers, creeLe: serverTimestamp(), auteurId: uid })
  if (vers === 'supprime') {
    const photos = await getDocs(collection(db, 'annonces', id, 'photos'))
    photos.forEach((photo) => batch.delete(photo.ref))
  }
  try {
    await batch.commit()
    const precedente = cacheAnnonces.get(id)
    if (precedente) mettreAnnonceCache(id, { ...precedente, statut: vers } as AvecId<Annonce>, cachePhotos.get(id) ?? [])
  } catch { throw new Error('Impossible de changer le statut') }
}

// Passe toutes les annonces de l'utilisateur connecté à 'supprime'.
// Appelée par A dans supprimerCompte.
export async function supprimerMesAnnonces(): Promise<void> {
  const uid = uidConnecte()
  const snapshot = await getDocs(query(collection(db, 'annonces'), where('proprietaireId', '==', uid)))
  const batch = writeBatch(db)
  snapshot.docs.forEach((item) => {
    batch.update(item.ref, { statut: 'supprime', modifieLe: serverTimestamp() })
  })
  await batch.commit()
}

import { formaterNombre } from '@/utils/nombres'

export function formaterPrix(prix: number): string {
  return `${formaterNombre(prix)} Ar`
}

export function formaterDateRelative(date: unknown): string {
  if (!date || typeof (date as { toDate?: unknown }).toDate !== 'function') return ''
  const valeur = (date as { toDate: () => Date }).toDate()
  const ecoule = Date.now() - valeur.getTime()
  const minutes = Math.floor(ecoule / 60000)
  if (minutes < 1) return "à l'instant"
  if (minutes < 60) return `il y a ${minutes} min`
  const heures = Math.floor(minutes / 60)
  if (heures < 24) return `il y a ${heures} h`
  const jours = Math.floor(heures / 24)
  if (jours < 30) return `il y a ${jours} j`
  return valeur.toLocaleDateString('fr-FR')
}
