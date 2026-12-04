import { Capacitor } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
import { Preferences } from '@capacitor/preferences'
import { alertController } from '@ionic/vue'
import type { Router } from 'vue-router'
import type { Notification } from '@/types/notification'

const CANAL_ID = 'dealio-annonces'
const CLE_PERMISSION_NE_PLUS_DEMANDER = 'notification-systeme-ne-plus-demander-v2'
const CLE_PERMISSION_REPORT_SESSION = 'notification-systeme-report-session-v1'
let ouvrirListeNotifications: (() => void) | undefined
let creationCanal: Promise<void> | undefined

async function assurerCanalAndroid(): Promise<void> {
  if (Capacitor.getPlatform() !== 'android') return
  creationCanal ??= (async () => {
    const { channels } = await LocalNotifications.listChannels()
    if (!channels.some((channel) => channel.id === CANAL_ID)) {
      await LocalNotifications.createChannel({
        id: CANAL_ID,
        name: 'Signalements d’annonces',
        description: 'Alertes lorsque vos annonces sont signalées',
        importance: 5,
        vibration: true,
        lights: true,
        lightColor: '#2563eb',
      })
    }
  })()
  try {
    await creationCanal
  } catch (error) {
    creationCanal = undefined
    throw error
  }
}

export async function initialiserNavigationNotifications(router: Router): Promise<void> {
  ouvrirListeNotifications = () => { void router.push('/notifications') }
  if (!Capacitor.isNativePlatform()) return

  try {
    await LocalNotifications.addListener('localNotificationActionPerformed', () => {
      ouvrirListeNotifications?.()
    })
    await assurerCanalAndroid()
  } catch (error) {
    console.warn('[notifications] Initialisation native indisponible', error)
  }
}

async function permissionNotificationsAccordee(): Promise<boolean> {
  if (Capacitor.isNativePlatform()) {
    return (await LocalNotifications.checkPermissions()).display === 'granted'
  }
  return 'Notification' in window && window.Notification.permission === 'granted'
}

export async function proposerPermissionNotifications(): Promise<void> {
  if (!Capacitor.isNativePlatform() && !('Notification' in window)) return

  try {
    if (await permissionNotificationsAccordee()) return

    const permission = Capacitor.isNativePlatform()
      ? (await LocalNotifications.checkPermissions()).display
      : window.Notification.permission
    if (permission === 'denied') return

    const nePlusDemander = await Preferences.get({ key: CLE_PERMISSION_NE_PLUS_DEMANDER })
    if (nePlusDemander.value === 'true' || sessionStorage.getItem(CLE_PERMISSION_REPORT_SESSION) === 'true') return

    const alerte = await alertController.create({
      header: 'Rester informé',
      message: 'Dealio peut vous prévenir lorsqu’une de vos annonces est signalée. Vous pourrez toujours consulter vos notifications dans l’application si vous refusez.',
      buttons: [
        {
          text: 'Pas maintenant',
          role: 'cancel',
          handler: () => { sessionStorage.setItem(CLE_PERMISSION_REPORT_SESSION, 'true') },
        },
        {
          text: 'Activer',
          handler: () => { void demanderPermissionSysteme() },
        },
        {
          text: 'Ne plus demander',
          handler: () => { void Preferences.set({ key: CLE_PERMISSION_NE_PLUS_DEMANDER, value: 'true' }) },
        },
      ],
    })
    await alerte.present()
  } catch (error) {
    console.warn('[notifications] Permission indisponible', error)
  }
}

async function demanderPermissionSysteme(): Promise<void> {
  let accordee = false
  if (Capacitor.isNativePlatform()) {
    accordee = (await LocalNotifications.requestPermissions()).display === 'granted'
  } else {
    accordee = await window.Notification.requestPermission() === 'granted'
  }

  if (accordee) await assurerCanalAndroid()
}

function identifiantLocal(cleEvenement: string): number {
  let hash = 0
  for (const caractere of cleEvenement) {
    hash = (hash * 31 + caractere.charCodeAt(0)) | 0
  }
  return (hash & 0x7fffffff) || 1
}

export async function notifierAnnonceSignalee(
  notification: Notification,
  cleEvenement: string,
): Promise<void> {
  const titre = notification.annonceTitre?.trim() || 'votre annonce'
  const title = 'Annonce signalée'
  const body = `Votre annonce « ${titre} » a été signalée`

  if (Capacitor.isNativePlatform()) {
    if (!(await permissionNotificationsAccordee())) return
    await assurerCanalAndroid()
    await LocalNotifications.schedule({
      notifications: [{
        id: identifiantLocal(cleEvenement),
        title,
        body,
        channelId: CANAL_ID,
        smallIcon: 'ic_stat_dealio',
        iconColor: '#2563eb',
        foreground: true,
        autoCancel: true,
        extra: { route: '/notifications' },
      }],
    })
    return
  }

  if (!('Notification' in window) || window.Notification.permission !== 'granted') return
  const webNotification = new window.Notification(title, {
    body,
    icon: '/icon-app.png',
    tag: `dealio-${notification.annonceId}-${cleEvenement}`,
  })
  webNotification.onclick = () => {
    window.focus()
    ouvrirListeNotifications?.()
    webNotification.close()
  }
}
