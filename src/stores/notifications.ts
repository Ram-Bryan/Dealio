import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { listerNotifications, supprimerNotification, ecouterNotifications } from '@/services/notifications'
import { notifierAnnonceSignalee } from '@/services/notificationsSysteme'
import type { AvecId } from '@/types/common'
import type { Notification } from '@/types/notification'
import { useAuthStore } from '@/stores/auth'

export const useNotificationsStore = defineStore('notifications', () => {
  const notifications = ref<AvecId<Notification>[]>([])
  const nombre = ref(0)
  const chargement = ref(false)
  const auth = useAuthStore()
  let arreterEcoute: (() => void) | undefined
  let utilisateurEcoute = ''
  let premiereLectureServeur = false
  let evenementsTraites = new Map<string, string>()

  function cleEvenement(notification: AvecId<Notification>): string {
    const horodatage = notification.creeLe as { seconds?: number; nanoseconds?: number; toMillis?: () => number }
    if (typeof horodatage?.toMillis === 'function') return String(horodatage.toMillis())
    return `${horodatage?.seconds ?? ''}:${horodatage?.nanoseconds ?? ''}`
  }

  function arreter(): void {
    arreterEcoute?.()
    arreterEcoute = undefined
    utilisateurEcoute = ''
    premiereLectureServeur = false
    evenementsTraites.clear()
    notifications.value = []
    nombre.value = 0
    chargement.value = false
  }

  function demarrer(uid: string): void {
    arreter()
    utilisateurEcoute = uid
    chargement.value = true
    evenementsTraites = new Map()

    arreterEcoute = ecouterNotifications(uid, (liste, changements, depuisServeur) => {
      if (uid !== utilisateurEcoute) return
      notifications.value = liste

      if (!premiereLectureServeur) {
        if (!depuisServeur) return
        premiereLectureServeur = true
        nombre.value = liste.length
        chargement.value = false
        liste.forEach((notification) => {
          evenementsTraites.set(notification.id, cleEvenement(notification))
        })
        return
      }

      chargement.value = false
      if (!depuisServeur) return

      for (const changement of changements) {
        if (changement.type === 'removed') {
          nombre.value = Math.max(0, nombre.value - 1)
          evenementsTraites.delete(changement.notification.id)
          continue
        }

        if (changement.type !== 'added' && changement.type !== 'modified') continue
        const cle = cleEvenement(changement.notification)
        if (evenementsTraites.get(changement.notification.id) === cle) continue

        evenementsTraites.set(changement.notification.id, cle)
        nombre.value += 1

        if (changement.notification.type === 'annonce_signalee') {
          void notifierAnnonceSignalee(changement.notification, cle).catch((error: unknown) => {
            console.warn('[notifications]', error)
          })
        }
      }
    }, (error) => {
      if (uid !== utilisateurEcoute) return
      chargement.value = false
      console.warn('[notifications] Écoute Firestore interrompue', error)
    })
  }

  async function charger(): Promise<void> {
    if (!auth.estConnecte) {
      notifications.value = []
      nombre.value = 0
      return
    }

    chargement.value = true
    try {
      notifications.value = await listerNotifications()
    } finally {
      chargement.value = false
    }
  }

  function marquerCommeVues(): void {
    nombre.value = 0
  }

  async function supprimer(id: string): Promise<void> {
    await supprimerNotification(id)
  }

  watch(() => auth.utilisateur?.uid, (uid) => {
    if (uid) demarrer(uid)
    else arreter()
  }, { immediate: true })

  return { notifications, nombre, chargement, charger, marquerCommeVues, supprimer }
})
