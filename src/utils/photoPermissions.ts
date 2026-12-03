import { Camera } from '@capacitor/camera'
import { Capacitor } from '@capacitor/core'

export type PermissionPhoto = 'camera' | 'photos'

export async function demanderPermissionPhoto(source: PermissionPhoto): Promise<void> {
  if (!Capacitor.isNativePlatform()) return

  const permissions = await Camera.checkPermissions()
  if (permissions[source] === 'granted' || (source === 'photos' && permissions.photos === 'limited')) return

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