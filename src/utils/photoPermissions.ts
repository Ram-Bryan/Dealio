import { Camera } from '@capacitor/camera'
import { Capacitor } from '@capacitor/core'
import { Preferences } from '@capacitor/preferences'
import { alertController } from '@ionic/vue'

export type PermissionPhoto = 'camera' | 'photos'

function cle(source: PermissionPhoto, duree: 'session' | 'permanente'): string {
  return `permission-${source}-${duree}-v1`
}

async function confirmerPermission(source: PermissionPhoto): Promise<boolean> {
  const permanente = await Preferences.get({ key: cle(source, 'permanente') })
  if (permanente.value === 'true' || sessionStorage.getItem(cle(source, 'session')) === 'true') return false

  const alerte = await alertController.create({
    header: source === 'camera' ? 'Accès à la caméra' : 'Accès aux photos',
    message: source === 'camera'
      ? 'Dealio a besoin de la caméra pour prendre une photo de votre annonce ou de votre profil.'
      : 'Dealio a besoin d’accéder à vos photos pour en choisir une pour votre annonce ou votre profil.',
    buttons: [
      { text: 'Pas maintenant', role: 'cancel', handler: () => sessionStorage.setItem(cle(source, 'session'), 'true') },
      { text: 'Autoriser', handler: () => undefined },
      { text: 'Ne plus demander', handler: () => { void Preferences.set({ key: cle(source, 'permanente'), value: 'true' }) } },
    ],
  })
  await alerte.present()
  const { role } = await alerte.onDidDismiss()
  return role !== 'cancel'
}

export async function demanderPermissionPhoto(source: PermissionPhoto): Promise<void> {
  if (!Capacitor.isNativePlatform()) return

  const permissions = await Camera.checkPermissions()
  if (permissions[source] === 'granted' || (source === 'photos' && permissions.photos === 'limited')) return

  if (!await confirmerPermission(source)) throw new Error('Demande de permission annulée.')

  const resultat = await Camera.requestPermissions({ permissions: [source] })
  const autorise = source === 'camera'
    ? resultat.camera === 'granted'
    : resultat.photos === 'granted' || resultat.photos === 'limited'

  if (!autorise) {
    throw new Error(source === 'camera'
      ? 'Autorisez l’accès à la caméra dans les réglages de votre appareil.'
      : 'Autorisez l’accès aux photos dans les réglages de votre appareil.')
  }
}
