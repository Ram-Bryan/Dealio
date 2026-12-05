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
    header: source === 'camera' ? 'Autoriser la caméra' : 'Autoriser les photos',
    message: source === 'camera'
      ? 'Dealio utilise la caméra uniquement lorsque vous prenez une photo pour une annonce ou votre profil.'
      : 'Dealio accède à vos photos uniquement lorsque vous choisissez une image pour une annonce ou votre profil.',
    buttons: [
      {
        text: 'Pas maintenant',
        role: 'cancel',
        handler: () => { void sessionStorage.setItem(cle(source, 'session'), 'true') },
      },
      {
        text: 'Autoriser',
        role: 'confirm',
      },
    ],
  })
  await alerte.present()
  const { role } = await alerte.onDidDismiss()
  return role === 'confirm'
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

export function selectionnerImageNavigateur(source: PermissionPhoto): Promise<string | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/jpeg,image/png,image/webp'
    if (source === 'camera') input.capture = 'environment'

    input.onchange = () => {
      const fichier = input.files?.[0]
      if (!fichier) {
        resolve(null)
        return
      }

      const lecteur = new FileReader()
      lecteur.onload = () => resolve(typeof lecteur.result === 'string' ? lecteur.result : null)
      lecteur.onerror = () => resolve(null)
      lecteur.readAsDataURL(fichier)
    }

    input.oncancel = () => resolve(null)
    input.click()
  })
}
