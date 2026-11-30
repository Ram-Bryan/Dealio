import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { compterNotifications, listerNotifications, supprimerNotification } from '@/services/notifications'
import type { AvecId } from '@/types/common'
import type { Notification } from '@/types/notification'
import { useAuthStore } from '@/stores/auth'

export const useNotificationsStore = defineStore('notifications', () => {
  const notifications = ref<AvecId<Notification>[]>([])
  const nombre = ref(0)
  const chargement = ref(false)

  async function charger(): Promise<void> {
    const auth = useAuthStore()
    if (!auth.estConnecte) {
      notifications.value = []
      nombre.value = 0
      return
    }

    chargement.value = true
    try {
      notifications.value = await listerNotifications()
      nombre.value = 0
    } finally {
      chargement.value = false
    }
  }

  async function actualiserNombre(): Promise<void> {
    const auth = useAuthStore()
    if (!auth.estConnecte) {
      nombre.value = 0
      return
    }
    try {
      nombre.value = await compterNotifications()
    } catch {
      nombre.value = 0
    }
  }

  function marquerCommeVues(): void {
    nombre.value = 0
  }

  async function supprimer(id: string): Promise<void> {
    await supprimerNotification(id)
    notifications.value = notifications.value.filter((notification) => notification.id !== id)
    nombre.value = notifications.value.length
  }

  const auth = useAuthStore()
  watch(() => auth.estConnecte, (connecte) => {
    if (connecte) void actualiserNombre()
    else {
      notifications.value = []
      nombre.value = 0
    }
  }, { immediate: true })

  return { notifications, nombre, chargement, charger, actualiserNombre, marquerCommeVues, supprimer }
})
