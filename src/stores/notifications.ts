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
  const lues = ref<Record<string, boolean>>({})
  const auth = useAuthStore()
  let arreterEcoute: (() => void) | undefined
  let utilisateurEcoute = ''
  let premiereLectureServeur = false
  let evenementsTraites = new Map<string, string>()
  let idsVus = new Set<string>()

  function cleIdsVus(uid: string): string {
    return `notifications-vues:${uid}`
  }

  function lireIdsVus(uid: string): Set<string> {
    try {
      const valeur = localStorage.getItem(cleIdsVus(uid))
      if (!valeur) return new Set()
      const ids = JSON.parse(valeur)
      return new Set(Array.isArray(ids) ? ids.filter((id): id is string => typeof id === 'string') : [])
    } catch {
      return new Set()
    }
  }

  function enregistrerIdsVus(uid: string): void {
    try {
      localStorage.setItem(cleIdsVus(uid), JSON.stringify([...idsVus]))
    } catch {
      // Le badge reste fonctionnel dans la session si le stockage local est indisponible.
    }
    synchroniserLues()
  }

  function synchroniserLues(): void {
    const prochain: Record<string, boolean> = {}
    idsVus.forEach((id) => { prochain[id] = true })
    lues.value = prochain
  }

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
    idsVus.clear()
    lues.value = {}
  }

  function demarrer(uid: string): void {
    arreter()
    utilisateurEcoute = uid
    chargement.value = true
    evenementsTraites = new Map()
    idsVus = lireIdsVus(uid)
    synchroniserLues()

    arreterEcoute = ecouterNotifications(uid, (liste, changements, depuisServeur) => {
      if (uid !== utilisateurEcoute) return
      notifications.value = liste

      if (!premiereLectureServeur) {
        if (!depuisServeur) return
        premiereLectureServeur = true
        nombre.value = liste.filter((notification) => !idsVus.has(notification.id)).length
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
          idsVus.delete(changement.notification.id)
          if (!idsVus.has(changement.notification.id)) {
            nombre.value = Math.max(0, nombre.value - 1)
          }
          evenementsTraites.delete(changement.notification.id)
          enregistrerIdsVus(uid)
          continue
        }

        if (changement.type !== 'added' && changement.type !== 'modified') continue
        const cle = cleEvenement(changement.notification)
        if (evenementsTraites.get(changement.notification.id) === cle) continue

        evenementsTraites.set(changement.notification.id, cle)
        if (!idsVus.has(changement.notification.id)) {
          nombre.value += 1

          if (changement.notification.type === 'annonce_signalee') {
            void notifierAnnonceSignalee(changement.notification, cle).catch((error: unknown) => {
              console.warn('[notifications]', error)
            })
          }
        }
      }

      idsVus = lireIdsVus(uid)
      synchroniserLues()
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
    notifications.value.forEach((notification) => idsVus.add(notification.id))
    nombre.value = 0
    if (utilisateurEcoute) enregistrerIdsVus(utilisateurEcoute)
    else synchroniserLues()
  }

  function marquerCommeVue(id: string): void {
    if (!id || idsVus.has(id)) return
    idsVus.add(id)
    nombre.value = Math.max(0, nombre.value - 1)
    if (utilisateurEcoute) enregistrerIdsVus(utilisateurEcoute)
    else synchroniserLues()
  }

  async function supprimer(id: string): Promise<void> {
    await supprimerNotification(id)
  }

  watch(() => auth.utilisateur?.uid, (uid) => {
    if (uid) demarrer(uid)
    else arreter()
  }, { immediate: true })

  return { notifications, nombre, chargement, lues, charger, marquerCommeVues, marquerCommeVue, supprimer }
})
