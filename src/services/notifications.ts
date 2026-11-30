import { collection, deleteDoc, doc, getDocs, getCountFromServer, orderBy, query } from 'firebase/firestore'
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

export async function compterNotifications(): Promise<number> {
  const snapshot = await getCountFromServer(collection(db, 'utilisateurs', uid(), 'notifications'))
  return snapshot.data().count
}

export async function supprimerNotification(notificationId: string): Promise<void> {
  await deleteDoc(doc(db, 'utilisateurs', uid(), 'notifications', notificationId))
}
