<template>
  <ion-page>
    <ion-header class="edit-profile-header">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/profil" text="" />
        </ion-buttons>
        <ion-title>Modifier le profil</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="edit-profile-content">
      <main class="edit-profile-main">
        <ErrorAlert :message="erreur" />

        <section class="profile-card">
          <div class="avatar-wrap">
            <button
              class="avatar-preview"
              type="button"
              :disabled="chargement"
              aria-label="Choisir une photo de profil"
              @click="photoSheetOuvert = true"
            >
              <img v-if="photoProfil" :src="photoProfil" alt="">
              <span v-else>{{ initiale }}</span>
            </button>
            <span class="avatar-edit-icon" aria-hidden="true"><ion-icon :icon="cameraOutline" /></span>
          </div>
          <div class="form-card">
            <FormField
              id="nom"
              v-model="nom"
              label="Nom complet"
              placeholder="Votre nom"
              :error="nomErreur"
            />

            <TelephoneInput
              v-model="telephone"
              v-model:indicatif="codePays"
              label="Téléphone"
              :error="telephoneErreur"
            />
          </div>
        </section>

        <ion-action-sheet
          :is-open="photoSheetOuvert"
          header="Photo de profil"
          :buttons="photoSheetButtons"
          @did-dismiss="photoSheetOuvert = false"
        />

        <!-- Bouton Enregistrer, directement dans le flux -->
        <div class="save-block">
          <PrimaryButton
            label="Enregistrer"
            :loading="chargement"
            :disabled="chargement"
            @click="enregistrer"
          />
        </div>

        <button type="button" class="delete-account" @click="supprimer">
          Supprimer mon compte
        </button>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import type { CountryCode } from 'libphonenumber-js/max'
import { useRouter } from 'vue-router'
import { Capacitor } from '@capacitor/core'
import { IonPage, IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonIcon, IonActionSheet, alertController } from '@ionic/vue'
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'
import { cameraOutline, imageOutline } from 'ionicons/icons'
import FormField from '@/components/FormField.vue'
import TelephoneInput from '@/components/TelephoneInput.vue'
import PrimaryButton from '@/components/PrimaryButton.vue'
import ErrorAlert from '@/components/ErrorAlert.vue'
import { useAuthStore } from '@/stores/auth'
import { mettreAJourProfil, supprimerCompte } from '@/services/utilisateurs'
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

const initiale = computed(() => (nom.value || auth.profil?.nom || auth.utilisateur?.email || 'U').charAt(0).toUpperCase())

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
  { text: 'Choisir dans la galerie', icon: imageOutline, handler: () => { void selectionnerPhoto(CameraSource.Photos) } },
  { text: 'Prendre une photo', icon: cameraOutline, handler: () => { void selectionnerPhoto(CameraSource.Camera) } },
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
    erreur.value = messageErreurClient(e, 'Impossible d’enregistrer les modifications')
  } finally {
    chargement.value = false
  }
}

async function supprimer() {
  const alerte = await alertController.create({
    header: 'Supprimer le compte ?',
    message: 'Vos annonces seront supprimées définitivement de l’affichage.',
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      { text: 'Supprimer', role: 'destructive', handler: async () => {
        try {
          await supprimerCompte()
          await router.replace('/connexion')
        } catch (e) {
          erreur.value = messageErreurClient(e, 'Impossible de supprimer le compte')
        }
      } },
    ],
  })
  await alerte.present()
}
</script>

<style scoped>
.edit-profile-content {
  --background: #f5f7fb;
}
.edit-profile-main {
  width: min(680px, 100%);
  margin: auto;
  padding: 16px 14px 32px;
}
.general-error { display: block; margin-bottom: 12px; }

.profile-card {
  display: grid;
  grid-template-columns: 64px minmax(0, 1fr);
  align-items: start;
  gap: 18px;
  background: var(--app-surface);
  border: 1px solid var(--app-border);
  border-radius: 18px;
  padding: 18px;
  margin-bottom: 16px;
}
.avatar-wrap {
  position: relative;
  width: 68px;
  height: 68px;
  flex: 0 0 68px;
  margin-top: 5px;
}
.avatar-preview {
  position: relative;
  display: grid;
  place-items: center;
  box-sizing: border-box;
  aspect-ratio: 1;
  width: 100%;
  height: 100%;
  overflow: hidden;
  padding: 0;
  border: 0;
  cursor: pointer;
  appearance: none;
  border-radius: 50%;
  background: linear-gradient(135deg, #2563eb, #60a5fa);
  color: white;
  font-size: 24px;
  font-weight: 800;
  box-shadow: 0 8px 18px rgba(37,99,235,.18);
}
.avatar-preview img { position: absolute; inset: 0; display: block; width: 100%; height: 100%; min-width: 100%; min-height: 100%; object-fit: cover; object-position: center; }
.avatar-preview:focus-visible { outline: 3px solid var(--ion-color-primary); outline-offset: 3px; }
.avatar-edit-icon {
  position: absolute;
  right: -2px;
  bottom: -2px;
  display: grid;
  place-items: center;
  width: 25px;
  height: 25px;
  border: 2px solid var(--app-surface);
  border-radius: 50%;
  background: var(--ion-color-primary);
  color: white;
  pointer-events: none;
}
.avatar-edit-icon ion-icon { font-size: 13px; }
.form-card {
  min-width: 0;
  padding: 0;
}
.form-card :deep(.telephone-field) { margin-bottom: 0; }

@media (max-width: 440px) {
  .profile-card { grid-template-columns: 1fr; gap: 16px; }
  .avatar-wrap { justify-self: center; margin: 0; }
  .form-card { width: 100%; }
}

/* Bloc du bouton Enregistrer, juste au-dessus de "Supprimer mon compte" */
.save-block {
  margin-top: 16px;
}
.save-block :deep(ion-button) {
  margin: 0;
  height: 48px;
  font-weight: 700;
  --border-radius: 12px;
}

.delete-account {
  width: 100%;
  height: 44px;
  margin-top: 8px;
  border: 0;
  background: transparent;
  color: var(--ion-color-danger);
  font-weight: 700;
}
</style>
