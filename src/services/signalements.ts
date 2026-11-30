import { doc, serverTimestamp, runTransaction } from 'firebase/firestore'
import { auth, db } from '@/firebase/config'

export async function signalerAnnonce(annonceId: string, motifBrut: string): Promise<void> {
  const motif = motifBrut.trim()
  if (motif.length < 5 || motif.length > 500) throw new Error('Le motif doit contenir entre 5 et 500 caractères.')
  if (!auth.currentUser) throw new Error('Vous devez être connecté pour signaler')
  const annonceRef = doc(db, 'annonces', annonceId)
  const signalementRef = doc(db, 'signalements', `${annonceId}_${auth.currentUser.uid}`)
  try {
    await runTransaction(db, async (transaction) => {
      const annonce = await transaction.get(annonceRef)
      if (!annonce.exists()) throw new Error('Cette annonce n’existe plus.')
      if (annonce.data().proprietaireId === auth.currentUser?.uid) throw new Error('Vous ne pouvez pas signaler votre propre annonce.')
      const dejaSignale = await transaction.get(signalementRef)
      if (dejaSignale.exists()) throw new Error('Vous avez déjà signalé cette annonce.')
      transaction.set(signalementRef, {
        annonceId, signaleurId: auth.currentUser!.uid, motif,
        traite: false, creeLe: serverTimestamp(),
      })
      const notificationRef = doc(db, 'utilisateurs', annonce.data().proprietaireId, 'notifications', `${annonceId}_signalee`)
      const notification = await transaction.get(notificationRef)
      if (!notification.exists()) {
        transaction.set(notificationRef, {
          type: 'annonce_signalee', annonceId,
          annonceTitre: annonce.data().titre, creeLe: serverTimestamp(),
        })
      }
    })
  } catch (error) {
    if (error instanceof Error) throw error
    throw new Error('Impossible d’envoyer le signalement')
  }
}
