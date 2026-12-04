<template>
  <ion-page>
    <ion-header class="app-header">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/profil" text="" aria-label="Retour" />
        </ion-buttons>
        <ion-title class="center-title">Modifier le profil</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="edit-page">
      <main class="edit-shell">
        <ErrorAlert :message="erreur" />

        <!-- Avatar -->
        <section class="avatar-section">
          <div class="avatar-wrap">
            <div class="avatar-preview">
              <img v-if="photoProfil" :src="photoProfil" alt="">
              <span v-else>{{ initiale }}</span>
            </div>
            <span class="avatar-check" aria-hidden="true">
              <ion-icon :icon="checkmarkCircle" />
            </span>
          </div>

          <div class="photo-actions">
            <button
              type="button"
              class="photo-pill"
              :disabled="chargement"
              @click="choisir(CameraSource.Photos)"
            >
              <ion-icon :icon="imagesOutline" aria-hidden="true" />
              Galerie
            </button>
            <button
              type="button"
              class="photo-pill"
              :disabled="chargement"
              @click="choisir(CameraSource.Camera)"
            >
              <ion-icon :icon="cameraOutline" aria-hidden="true" />
              Caméra
            </button>
          </div>

          <p class="photo-note">
            <ion-icon :icon="informationCircleOutline" aria-hidden="true" />
            Image compressée automatiquement (max 400 Ko)
          </p>
        </section>

        <!-- Formulaire -->
        <form class="edit-card" novalidate @submit.prevent="enregistrer">
          <FormField
            id="nom"
            v-model="nom"
            label="Nom complet"
            placeholder="Votre nom"
            :icon="personOutline"
            autocomplete="name"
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

          <div class="email-field">
            <div class="field-label">
              <label for="email-verrouille">Adresse e-mail</label>
              <span class="verified-pill">
                <ion-icon :icon="checkmarkCircle" aria-hidden="true" />
                Vérifiée
              </span>
            </div>
            <div class="email-input">
              <span id="email-verrouille" class="email-value">{{ emailProfil || 'Aucune adresse' }}</span>
              <ion-icon :icon="lockClosedOutline" aria-hidden="true" />
            </div>
            <p class="field-hint">L'adresse e-mail vérifiée ne peut pas être modifiée.</p>
          </div>

          <button type="submit" class="save-button" :disabled="chargement">
            <ion-spinner v-if="chargement" name="crescent" />
            <span v-else>Enregistrer les modifications</span>
          </button>
        </form>

        <button type="button" class="cancel-link" @click="annuler">Annuler</button>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import type { CountryCode } from 'libphonenumber-js/max'
import { useRouter } from 'vue-router'
import { Capacitor } from '@capacitor/core'
import {
  IonPage, IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle,
  IonContent, IonIcon, IonSpinner,
} from '@ionic/vue'
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'
import {
  cameraOutline, checkmarkCircle, imagesOutline, informationCircleOutline,
  lockClosedOutline, personOutline,
} from 'ionicons/icons'
import FormField from '@/components/FormField.vue'
import TelephoneInput from '@/components/TelephoneInput.vue'
import ErrorAlert from '@/components/ErrorAlert.vue'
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
const emailProfil = computed(() => auth.utilisateur?.email || auth.profil?.email || '')

watch([telephone, codePays], () => {
  telephoneErreur.value = ''
})

const initiale = computed(
  () => (nom.value || auth.profil?.nom || auth.utilisateur?.email || 'U').charAt(0).toUpperCase(),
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

async function choisir(source: CameraSource) {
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
    if (photo.length >= 400000) {
      throw new Error('La photo est trop volumineuse. Choisissez une image plus légère.')
    }
    photoProfil.value = photo
  } catch (e) {
    if (!estAnnulation(e)) erreur.value = messageErreurClient(e, 'Impossible de charger la photo.')
  }
}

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

function validerNom(): void {
  nomErreur.value = nom.value.trim().length < 2 ? 'Veuillez saisir votre nom.' : ''
}

function validerTelephone(): void {
  const resultat = analyserTelephone(telephone.value, codePays.value as CountryCode)
  telephoneErreur.value = resultat.valide ? '' : resultat.erreur
}

function annuler(): void {
  if (window.history.length > 1) router.back()
  else void router.replace('/profil')
}
</script>

<style scoped>
.center-title {
  padding: 0 44px;
  color: var(--app-text);
  font-size: 18px;
  font-weight: 800;
  text-align: center;
}

.edit-page {
  --background: var(--app-bg);
}

.edit-shell {
  display: flex;
  flex-direction: column;
  width: min(560px, 100%);
  margin: 0 auto;
  padding: 20px 16px calc(32px + env(safe-area-inset-bottom));
}

/* Avatar */
.avatar-section {
  display: grid;
  justify-items: center;
  gap: 14px;
  margin-bottom: 22px;
  text-align: center;
}

.avatar-wrap {
  position: relative;
  width: 108px;
  height: 108px;
}

.avatar-preview {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: 50%;
  background: var(--app-primary-soft-strong);
  color: var(--app-primary);
  font-size: 38px;
  font-weight: 800;
}

.avatar-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-check {
  position: absolute;
  right: 2px;
  bottom: 2px;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 3px solid var(--app-bg);
  border-radius: 50%;
  background: #006c49;
  color: #ffffff;
  font-size: 19px;
}

.photo-actions {
  display: flex;
  gap: 10px;
}

.photo-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 42px;
  padding: 0 22px;
  border: 1px solid var(--app-border-strong);
  border-radius: var(--app-radius-pill);
  background: var(--app-surface);
  color: var(--app-primary);
  font-family: inherit;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: background 160ms ease, transform 160ms ease;
}

.photo-pill:active {
  transform: scale(0.97);
  background: var(--app-surface-muted);
}

.photo-pill:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.photo-pill ion-icon {
  font-size: 19px;
}

.photo-note {
  display: flex;
  align-items: center;
  gap: 7px;
  margin: 0;
  color: var(--app-text-muted);
  font-size: 12px;
  font-weight: 500;
}

.photo-note ion-icon {
  font-size: 16px;
}

/* Formulaire */
.edit-card {
  padding: 18px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-lg);
  background: var(--app-surface);
  box-shadow: var(--app-shadow-card);
}

.email-field {
  margin-bottom: 18px;
}

.verified-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 24px;
  padding: 0 10px;
  border-radius: var(--app-radius-pill);
  background: var(--app-accent-soft);
  color: var(--app-accent-strong);
  font-size: 11px;
  font-weight: 800;
}

.verified-pill ion-icon {
  font-size: 14px;
}

.email-input {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 52px;
  padding: 0 14px;
  border: 1px solid var(--app-field-border);
  border-radius: var(--app-radius);
  background: var(--app-surface-muted);
}

.email-value {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  color: var(--app-text-secondary);
  font-size: 15px;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.email-input ion-icon {
  flex: 0 0 auto;
  color: var(--app-text-muted);
  font-size: 19px;
}

.save-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  min-height: 54px;
  margin-top: 4px;
  border: 0;
  border-radius: var(--app-radius-md);
  background: var(--app-primary);
  color: #ffffff;
  font-family: inherit;
  font-size: 15px;
  font-weight: 800;
  box-shadow: 0 10px 24px rgba(30, 58, 138, 0.2);
  cursor: pointer;
  transition: transform 150ms ease, background 160ms ease;
}

.save-button:active {
  transform: scale(0.985);
}

.save-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.save-button ion-spinner {
  width: 22px;
  height: 22px;
}

.ion-palette-dark .save-button {
  color: #0b1c30;
  box-shadow: none;
}

.cancel-link {
  align-self: center;
  margin-top: 18px;
  padding: 8px 16px;
  border: 0;
  background: transparent;
  color: var(--app-primary);
  font-family: inherit;
  font-size: 14px;
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 4px;
  cursor: pointer;
}

@media (max-width: 360px) {
  .avatar-wrap {
    width: 92px;
    height: 92px;
  }
}
</style>
