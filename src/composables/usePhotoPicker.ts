import { ref } from 'vue'
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'
import { Capacitor } from '@capacitor/core'
import type { PhotoAnnonce } from '@/types/annonce'
import { compresserImage, creerMiniature, tailleDataUrl } from '@/utils/image'
import { demanderPermissionPhoto, selectionnerImageNavigateur } from '@/utils/photoPermissions'

export interface PhotoPicker {
  photos: ReturnType<typeof ref<PhotoAnnonce[]>>
  miniature: ReturnType<typeof ref<string | null>>
  ajouterDepuisCamera: () => Promise<void>
  ajouterDepuisGalerie: () => Promise<void>
  retirer: (ordre: number) => void
  deplacer: (de: number, vers: number) => void
  reinitialiser: (existantes?: PhotoAnnonce[]) => void
}

export function usePhotoPicker(): PhotoPicker {
  const photos = ref<PhotoAnnonce[]>([])
  const miniature = ref<string | null>(null)

  async function mettreMiniature() {
    miniature.value = photos.value[0] ? await creerMiniature(photos.value[0].donnees) : null
  }

  async function ajouterDepuisFichier(): Promise<void> {
    if (photos.value.length >= 4) throw new Error('Maximum 4 photos')

    const resultat = await new Promise<string | null>((resolve) => {
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = 'image/jpeg,image/png,image/webp'
      input.onchange = () => {
        const fichier = input.files?.[0]
        if (!fichier) return resolve(null)
        const lecteur = new FileReader()
        lecteur.onload = () => resolve(typeof lecteur.result === 'string' ? lecteur.result : null)
        lecteur.readAsDataURL(fichier)
      }
      input.click()
    })

    if (!resultat) return
    await ajouterDataUrl(resultat)
  }

  async function ajouter(source: CameraSource) {
    if (photos.value.length >= 4) throw new Error('Maximum 4 photos')

    if (!Capacitor.isNativePlatform()) {
      const dataUrl = await selectionnerImageNavigateur(source === CameraSource.Camera ? 'camera' : 'photos')
      if (!dataUrl) return
      await ajouterDataUrl(dataUrl)
      return
    }

    await demanderPermissionPhoto(source === CameraSource.Camera ? 'camera' : 'photos')

    const prise = await Camera.getPhoto({ source, resultType: CameraResultType.DataUrl, quality: 60, width: 800 })
    if (!prise.dataUrl) return
    await ajouterDataUrl(prise.dataUrl)
  }

  async function ajouterDataUrl(dataUrl: string) {
    const data = await compresserImage(dataUrl)
    if (tailleDataUrl(data) > 400000) throw new Error('Une photo est trop volumineuse')
    photos.value.push({ donnees: data, ordre: photos.value.length })
    await mettreMiniature()
  }

  function retirer(ordre: number) {
    photos.value = photos.value.filter((photo) => photo.ordre !== ordre).map((photo, index) => ({ ...photo, ordre: index }))
    void mettreMiniature()
  }

  function deplacer(de: number, vers: number) {
    if (vers < 0 || vers >= photos.value.length) return
    const copie = [...photos.value].sort((a, b) => a.ordre - b.ordre)
    const [photo] = copie.splice(de, 1)
    copie.splice(vers, 0, photo)
    photos.value = copie.map((item, index) => ({ ...item, ordre: index }))
    void mettreMiniature()
  }

  function reinitialiser(existantes: PhotoAnnonce[] = []) {
    photos.value = existantes.slice(0, 4).map((photo, index) => ({ donnees: photo.donnees, ordre: index }))
    void mettreMiniature()
  }

  return {
    photos, miniature,
    ajouterDepuisCamera: () => ajouter(CameraSource.Camera),
    ajouterDepuisGalerie: () => Capacitor.isNativePlatform() ? ajouter(CameraSource.Photos) : ajouterDepuisFichier(),
    retirer, deplacer, reinitialiser,
  }
}
