import type { Ref } from 'vue'
import type { PhotoAnnonce } from '@/types/annonce'

export interface PhotoPicker {
  photos: Ref<PhotoAnnonce[]> // data URL + ordre, 4 maximum, déjà compressées
  miniature: Ref<string | null> // data URL 320x240 de la première photo
  ajouterDepuisCamera: () => Promise<void>
  ajouterDepuisGalerie: () => Promise<void>
  retirer: (ordre: number) => void
  deplacer: (de: number, vers: number) => void
  reinitialiser: (existantes?: PhotoAnnonce[]) => void // pour la modification
}

export function usePhotoPicker(): PhotoPicker {
  throw new Error('Non implémenté')
}
