<template>
  <ion-modal :is-open="true" class="signal-modal" @did-dismiss="$emit('close')">
    <ion-content class="signal-content">
      <header class="signal-header">
        <button
          type="button"
          class="signal-back"
          aria-label="Retour"
          @click="$emit('close')"
        >
          <ion-icon :icon="arrowBackOutline" />
        </button>
        <h2 class="signal-title">Signaler l'annonce</h2>
        <div class="signal-spacer" aria-hidden="true" />
      </header>

      <main class="signal-main">
        <div class="signal-notice">
          <div class="signal-notice__icon">
            <ion-icon :icon="flagOutline" />
          </div>
          <div class="signal-notice__body">
            <strong class="signal-notice__title">Signaler « {{ annonceTitre }} »</strong>
            <span class="signal-notice__text">
              Décrivez le problème rencontré. Notre équipe examinera votre signalement.
            </span>
          </div>
        </div>

        <div class="signal-field">
          <label for="motif" class="signal-field__label">Motif du signalement</label>
          <div class="signal-textarea">
            <ion-textarea
              id="motif"
              v-model="motif"
              :rows="6"
              counter
              :maxlength="500"
              placeholder="Décrivez le problème rencontré…"
            />
          </div>
        </div>

        <ErrorMessage :message="erreur" />

        <PrimaryButton
          label="Envoyer le signalement"
          size="lg"
          :loading="chargement"
          :disabled="chargement || motif.trim().length < 5"
          @click="envoyer"
        />
      </main>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import {
  IonModal,
  IonContent,
  IonIcon,
  IonTextarea,
  toastController,
} from '@ionic/vue'
import { arrowBackOutline, flagOutline } from 'ionicons/icons'
import PrimaryButton from '@/components/PrimaryButton.vue'
import ErrorMessage from '@/components/ErrorMessage.vue'
import { signalerAnnonce } from '@/services/signalements'
import { messageErreurClient } from '@/utils/errors'

const props = defineProps<{ annonceId: string; annonceTitre: string }>()
const emit = defineEmits<{ (e: 'close'): void }>()

const motif = ref('')
const erreur = ref('')
const chargement = ref(false)

async function envoyer() {
  chargement.value = true
  erreur.value = ''
  try {
    await signalerAnnonce(props.annonceId, motif.value)
    const toast = await toastController.create({
      message: 'Annonce signalée',
      duration: 2200,
      position: 'top',
      cssClass: 'success-toast',
      icon: 'checkmark-circle-outline',
    })
    await toast.present()
    emit('close')
  } catch (e) {
    erreur.value = messageErreurClient(e, 'Impossible d\'envoyer le signalement')
  } finally {
    chargement.value = false
  }
}
</script>

<style scoped>
.signal-modal {
  --background: var(--md-surface);
  --border-radius: 0;
}

.signal-content {
  --background: var(--md-surface);
}

/* ═════════ HEADER ═════════ */
.signal-header {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: calc(env(safe-area-inset-top) + 12px) 12px 12px;
  background: var(--md-surface-container-lowest);
  border-bottom: 1px solid var(--md-outline-variant);
}

.signal-back {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--md-on-surface);
  cursor: pointer;
  transition: background var(--duration-short) var(--ease-standard);
}
.signal-back:hover { background: var(--md-surface-container-low); }
.signal-back ion-icon { font-size: 22px; }

.signal-title {
  flex: 1;
  margin: 0;
  text-align: center;
  font: var(--typescale-title-md);
  color: var(--md-on-surface);
  letter-spacing: -0.01em;
}

.signal-spacer {
  width: 40px;
  flex-shrink: 0;
}

/* ═════════ MAIN ═════════ */
.signal-main {
  width: min(600px, 100%);
  margin: 0 auto;
  padding: 20px 16px calc(120px + env(safe-area-inset-bottom));
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* ═════════ NOTICE ═════════ */
.signal-notice {
  display: flex;
  gap: 14px;
  padding: 16px;
  border-radius: var(--app-radius-md);
  background: var(--md-error-container);
}

.signal-notice__icon {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  border-radius: 50%;
  background: color-mix(in srgb, var(--md-on-error-container) 12%, transparent);
  color: var(--md-on-error-container);
}
.signal-notice__icon ion-icon { font-size: 20px; }

.signal-notice__body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.signal-notice__title {
  font: var(--typescale-body-md);
  font-weight: 600;
  color: var(--md-on-error-container);
  overflow-wrap: anywhere;
}

.signal-notice__text {
  font: var(--typescale-body-sm);
  color: color-mix(in srgb, var(--md-on-error-container) 85%, transparent);
  line-height: 1.5;
}

/* ═════════ FIELD ═════════ */
.signal-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.signal-field__label {
  font: var(--typescale-label-lg);
  color: var(--md-on-surface);
}

.signal-textarea {
  border: 1.5px solid var(--app-field-border);
  border-radius: var(--app-radius-sm);
  background: var(--app-field-background);
  transition:
    border-color var(--duration-short) var(--ease-standard),
    background var(--duration-short) var(--ease-standard),
    box-shadow var(--duration-short) var(--ease-standard);
}

.signal-textarea:focus-within {
  border-color: var(--md-primary);
  border-width: 2px;
  background: var(--app-field-background-hover);
  box-shadow: var(--app-field-focus-shadow);
}

.signal-textarea ion-textarea {
  --background: transparent;
  --border-width: 0;
  --highlight-height: 0;
  --padding-start: 14px;
  --padding-end: 14px;
  --padding-top: 12px;
  --padding-bottom: 12px;
  font: var(--typescale-body-md);
  color: var(--md-on-surface);
}
</style>