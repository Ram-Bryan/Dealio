import { collection, deleteDoc, doc, getDocs, onSnapshot, orderBy, query, type DocumentChangeType, type Unsubscribe } from 'firebase/firestore'
import { auth, db } from '@/firebase/config'
import type { AvecId } from '@/types/common'
import type { Notification } from '@/types/notification'

function uid(): string {
  if (!auth.currentUser) throw new Error('Vous devez être connecté')
  return auth.currentUser.uid
}

export async function listerNotifications(): Promise<AvecId<Notification>[]> {
  const snapshot = await getDocs(query(collection(db, 'utilisateurs', uid(), 'notifications'), orderBy('creeLe', 'desc')))
  return snapshot.docs.map((item) => ({ id: item.id, ...(item.data() as Notification) }))
}

export interface ChangementNotification {
  type: DocumentChangeType
  notification: AvecId<Notification>
}

export function ecouterNotifications(
  utilisateurId: string,
  recevoir: (
    notifications: AvecId<Notification>[],
    changements: ChangementNotification[],
    depuisServeur: boolean,
  ) => void,
  erreur: (error: Error) => void,
): Unsubscribe {
  const collectionNotifications = collection(db, 'utilisateurs', utilisateurId, 'notifications')
  const requete = query(collectionNotifications, orderBy('creeLe', 'desc'))

  return onSnapshot(requete, { includeMetadataChanges: true }, (snapshot) => {
    const notifications = snapshot.docs.map((item) => ({
      id: item.id,
      ...(item.data() as Notification),
    }))
    const changements = snapshot.docChanges().map((changement) => ({
      type: changement.type,
      notification: {
        id: changement.doc.id,
        ...(changement.doc.data() as Notification),
      },
    }))

    recevoir(notifications, changements, !snapshot.metadata.fromCache)
  }, erreur)
}

export async function supprimerNotification(notificationId: string): Promise<void> {
  await deleteDoc(doc(db, 'utilisateurs', uid(), 'notifications', notificationId))
}
