<template>
  <ion-page>
    <ion-header class="app-header">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/profil" text="" />
        </ion-buttons>
        <ion-title>Modifier le profil</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="edit-content">
      <main class="edit-main">
        <ErrorMessage :message="erreur" />

        <section class="edit-card">
          <div class="edit-avatar-wrap">
            <button
              type="button"
              class="edit-avatar"
              :disabled="chargement"
              aria-label="Choisir une photo de profil"
              @click="photoSheetOuvert = true"
            >
              <img v-if="photoProfil" :src="photoProfil" alt="" />
              <span v-else>{{ initiale }}</span>
            </button>
            <span class="edit-avatar__badge" aria-hidden="true">
              <ion-icon :icon="cameraOutline" />
            </span>
          </div>

          <div class="edit-form">
            <FormField
              id="nom"
              v-model="nom"
              label="Nom complet"
              placeholder="Votre nom"
              :error="nomErreur"
              @blur="validerNom"
            />

            <TelephoneInput
              v-model="telephone"
              v-model:indicatif="codePays"
              label="Téléphone"
              :error="telephoneErreur"
              @blur="validerTelephone"
            />
          </div>
        </section>

        <PrimaryButton
          label="Enregistrer"
          size="lg"
          :loading="chargement"
          :disabled="chargement"
          @click="enregistrer"
        />
      </main>

      <ion-action-sheet
        :is-open="photoSheetOuvert"
        header="Photo de profil"
        :buttons="photoSheetButtons"
        @did-dismiss="photoSheetOuvert = false"
      />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import type { CountryCode } from 'libphonenumber-js/max'
import { useRouter } from 'vue-router'
import { Capacitor } from '@capacitor/core'
import {
  IonPage, IonHeader, IonToolbar, IonButtons, IonBackButton,
  IonTitle, IonContent, IonIcon, IonActionSheet,
} from '@ionic/vue'
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'
import { cameraOutline, imageOutline } from 'ionicons/icons'
import FormField from '@/components/FormField.vue'
import TelephoneInput from '@/components/TelephoneInput.vue'
import PrimaryButton from '@/components/PrimaryButton.vue'
import ErrorMessage from '@/components/ErrorMessage.vue'
import { useAuthStore } from '@/stores/auth'
import { mettreAJourProfil } from '@/services/utilisateurs'
import { estAnnulation, messageErreurClient } from '@/utils/errors'
import { analyserTelephone, formaterTelephoneNational, normaliserTelephone } from '@/utils/telephone'
import { compresserImage } from '@/utils/image'
import { demanderPermissionPhoto } from '@/utils/photoPermissions'

const auth = useAuthStore()
const router = useRouter()
const nom = ref('')
const telephone = ref('')
const codePays = ref('MG')
const erreur = ref('')
const nomErreur = ref('')
const telephoneErreur = ref('')
const chargement = ref(false)
const photoProfil = ref('')
const photoSheetOuvert = ref(false)

watch([telephone, codePays], () => {
  telephoneErreur.value = ''
})

const initiale = computed(() =>
  (nom.value || auth.profil?.nom || auth.utilisateur?.email || 'U').charAt(0).toUpperCase(),
)

onMounted(() => {
  nom.value = auth.profil?.nom || auth.utilisateur?.displayName || ''
  photoProfil.value = auth.profil?.urlPhoto || auth.utilisateur?.photoURL || ''
  const profilTelephone = auth.profil?.telephone || ''
  const paysEnregistre = auth.profil?.paysTelephone as CountryCode | undefined
  const formatte = formaterTelephoneNational(profilTelephone, paysEnregistre)
  codePays.value = formatte.pays || 'MG'
  telephone.value = formatte.national
})

function numeroComplet(): string {
  return normaliserTelephone(telephone.value, codePays.value as CountryCode) ?? ''
}

async function selectionnerPhoto(source: CameraSource) {
  photoSheetOuvert.value = false
  erreur.value = ''
  try {
    if (Capacitor.isNativePlatform()) {
      await demanderPermissionPhoto(source === CameraSource.Camera ? 'camera' : 'photos')
    }
    const resultat = await Camera.getPhoto({
      source,
      resultType: CameraResultType.DataUrl,
      quality: 70,
      width: 640,
    })
    if (!resultat.dataUrl) return
    const photo = await compresserImage(resultat.dataUrl, 640)
    if (photo.length >= 400000) throw new Error('La photo est trop volumineuse. Choisissez une image plus légère.')
    photoProfil.value = photo
  } catch (e) {
    if (!estAnnulation(e)) erreur.value = messageErreurClient(e, 'Impossible de charger la photo.')
  }
}

const photoSheetButtons = [
  {
    text: 'Choisir dans la galerie',
    icon: imageOutline,
    handler: () => { void selectionnerPhoto(CameraSource.Photos) },
  },
  {
    text: 'Prendre une photo',
    icon: cameraOutline,
    handler: () => { void selectionnerPhoto(CameraSource.Camera) },
  },
]

async function enregistrer() {
  nomErreur.value = ''
  telephoneErreur.value = ''
  erreur.value = ''

  if (nom.value.trim().length < 2) {
    nomErreur.value = 'Veuillez saisir votre nom.'
    return
  }
  const validationTelephone = analyserTelephone(telephone.value, codePays.value as CountryCode)
  if (!validationTelephone.valide) {
    telephoneErreur.value = validationTelephone.erreur
    return
  }

  chargement.value = true
  try {
    const profilMisAJour = {
      ...(auth.profil ?? {}),
      nom: nom.value.trim(),
      telephone: numeroComplet(),
      paysTelephone: codePays.value,
      urlPhoto: photoProfil.value,
    }
    await mettreAJourProfil(profilMisAJour)
    auth.profil = profilMisAJour
    await router.replace('/profil')
  } catch (e) {
    erreur.value = messageErreurClient(e, 'Impossible d\'enregistrer les modifications')
  } finally {
    chargement.value = false
  }
}

function validerNom(): void {
  nomErreur.value = nom.value.trim().length < 2 ? 'Veuillez saisir votre nom.' : ''
}

function validerTelephone(): void {
  const resultat = analyserTelephone(telephone.value, codePays.value as CountryCode)
  telephoneErreur.value = resultat.valide ? '' : resultat.erreur
}
</script>

<style scoped>
.edit-content {
  --background: var(--md-surface);
}

.edit-main {
  width: min(640px, 100%);
  margin: 0 auto;
  padding: 20px 16px calc(120px + env(safe-area-inset-bottom));
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.edit-card {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px;
  border-radius: var(--app-radius-md);
  background: var(--md-surface-container-lowest);
  box-shadow: var(--app-elevation-1);
}

/* ═════════ AVATAR ═════════ */
.edit-avatar-wrap {
  position: relative;
  display: flex;
  justify-content: center;
}

.edit-avatar {
  position: relative;
  display: grid;
  place-items: center;
  width: 96px;
  height: 96px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  overflow: hidden;
  background: linear-gradient(135deg, var(--md-primary), var(--md-primary-fixed-dim));
  color: var(--md-on-primary);
  font: var(--typescale-headline-md);
  font-weight: 700;
  cursor: pointer;
  box-shadow: var(--app-elevation-2);
  transition: transform var(--duration-short) var(--ease-emphasized);
}
.edit-avatar:active { transform: scale(0.96); }
.edit-avatar img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.edit-avatar__badge {
  position: absolute;
  right: calc(50% - 48px - 4px);
  bottom: 0;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--md-primary);
  color: var(--md-on-primary);
  border: 2px solid var(--md-surface-container-lowest);
  pointer-events: none;
}
.edit-avatar__badge ion-icon { font-size: 14px; }

/* ═════════ FORM ═════════ */
.edit-form {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
</style>