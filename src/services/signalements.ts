import { doc, getDoc, serverTimestamp, writeBatch } from 'firebase/firestore'
import { auth, db } from '@/firebase/config'

export async function signalerAnnonce(annonceId: string, motifBrut: string): Promise<void> {
  const motif = motifBrut.trim()
  if (motif.length < 5 || motif.length > 500) {
    throw new Error('Le motif doit contenir entre 5 et 500 caractères.')
  }

  if (!auth.currentUser) {
    throw new Error('Vous devez être connecté pour signaler')
  }

  try {
    const annonceSnapshot = await getDoc(doc(db, 'annonces', annonceId))
    if (!annonceSnapshot.exists()) {
      throw new Error('Cette annonce n’existe plus.')
    }

    const annonce = annonceSnapshot.data()
    if (annonce.proprietaireId === auth.currentUser.uid) {
      throw new Error('Vous ne pouvez pas signaler votre propre annonce.')
    }

    const uid = auth.currentUser.uid
    const batch = writeBatch(db)

    batch.set(doc(db, 'signalements', `${annonceId}_${uid}`), {
      annonceId,
      signaleurId: uid,
      motif,
      traite: false,
      creeLe: serverTimestamp(),
    })

    batch.set(doc(db, 'utilisateurs', annonce.proprietaireId, 'notifications', `${annonceId}_signalee`), {
      type: 'annonce_signalee',
      annonceId,
      annonceTitre: annonce.titre,
      creeLe: serverTimestamp(),
    })

    await batch.commit()
  } catch (error: unknown) {
    const firebaseError = error as Error & { code?: string }
    if (import.meta.env.DEV) {
      console.error('[signalerAnnonce]', firebaseError.code, error)
    }

    if (firebaseError.code === 'permission-denied') {
      throw new Error('Vous avez déjà signalé cette annonce.')
    }
    if (error instanceof Error) throw error
    throw new Error('Impossible d’envoyer le signalement')
  }
}
