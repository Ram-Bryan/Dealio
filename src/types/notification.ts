import type { Horodatage } from './common'
import type { TypeNotification } from '@/constants/notifications'

// utilisateurs/{uid}/notifications/{annonceId}_signalee
export interface Notification {
  type: TypeNotification
  annonceId: string
  annonceTitre: string
  creeLe: Horodatage
}