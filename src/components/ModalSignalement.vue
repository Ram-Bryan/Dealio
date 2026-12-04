<template>
  <ion-modal :is-open="true" class="report-modal">
    <ion-header class="ion-no-border">
      <div class="sheet-handle" aria-hidden="true"><span /></div>
      <div class="sheet-head">
        <div class="sheet-heading">
          <span class="head-icon"><ion-icon :icon="flagOutline" /></span>
          <h1>Signaler l'annonce</h1>
        </div>
        <button type="button" class="close-button" aria-label="Fermer" @click="$emit('close')">
          <ion-icon :icon="closeOutline" />
        </button>
      </div>
    </ion-header>

    <ion-content class="report-content">
      <div class="report-body">
        <div class="listing-context">
          <span class="context-icon"><ion-icon :icon="documentTextOutline" /></span>
          <div class="context-copy">
            <span>Annonce concernée</span>
            <strong class="ellipsis">{{ annonceTitre }}</strong>
          </div>
        </div>

        <div class="field">
          <div class="label-row">
            <label for="motif">Motif du signalement</label>
            <span class="char-count">{{ motif.length }} / 500</span>
          </div>
          <ion-textarea
            id="motif"
            v-model="motif"
            :rows="5"
            :maxlength="500"
            placeholder="Décrivez précisément le problème rencontré (arnaque, contenu inapproprié, bien déjà loué...)."
          />
          <p class="hint">Entre 5 et 500 caractères</p>
        </div>

        <div class="confidential-note">
          <ion-icon :icon="lockClosedOutline" />
          <p>Votre signalement est strictement confidentiel. L'auteur de l'annonce ne sera pas informé de votre identité.</p>
        </div>

        <ErrorAlert :message="erreur" />

        <div class="actions">
          <button type="button" class="cancel-button" @click="$emit('close')">Annuler</button>
          <button
            type="button"
            class="send-button"
            :disabled="chargement || motif.trim().length < 5"
            @click="envoyer"
          >
            <ion-spinner v-if="chargement" name="crescent" />
            <template v-else>
              <ion-icon :icon="sendOutline" />
              Envoyer le signalement
            </template>
          </button>
        </div>
      </div>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import {
  IonModal, IonHeader, IonIcon, IonContent, IonTextarea, IonSpinner, toastController,
} from '@ionic/vue'
import {
  closeOutline, documentTextOutline, flagOutline, lockClosedOutline, sendOutline,
} from 'ionicons/icons'
import ErrorAlert from '@/components/ErrorAlert.vue'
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
    erreur.value = messageErreurClient(e, 'Impossible d’envoyer le signalement')
  } finally {
    chargement.value = false
  }
}
</script>

<style scoped>
/* ---------- Sheet ---------- */
.report-modal {
  --border-radius: var(--app-radius) var(--app-radius) 0 0;
}

.sheet-handle {
  display: flex;
  justify-content: center;
  padding: 10px 0 2px;
  background: var(--app-surface);
}

.sheet-handle span {
  width: 40px;
  height: 4px;
  border-radius: var(--app-radius-pill);
  background: var(--app-outline);
}

.sheet-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 16px 14px;
  background: var(--app-surface);
  box-shadow: 0 1px 0 var(--app-border);
}

.sheet-heading {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.head-icon {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--app-error-soft);
  color: var(--app-error-text);
}

.head-icon ion-icon {
  font-size: 18px;
}

.sheet-heading h1 {
  margin: 0;
  font-size: 19px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--ion-text-color);
}

.close-button {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border: 0;
  border-radius: 50%;
  background: var(--app-surface-low);
  color: var(--ion-text-color);
}

.close-button ion-icon {
  font-size: 19px;
}

/* ---------- Contenu ---------- */
.report-content {
  --background: var(--ion-background-color);
}

.report-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px 16px calc(24px + env(safe-area-inset-bottom));
}

.listing-context {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: var(--app-radius-sm);
  background: var(--app-surface-low);
}

.context-icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border-radius: var(--app-radius-xs);
  background: var(--app-surface);
  color: var(--app-primary-container);
}

.ion-palette-dark .context-icon {
  color: var(--app-primary);
}

.context-icon ion-icon {
  font-size: 22px;
}

.context-copy {
  display: grid;
  gap: 2px;
  min-width: 0;
}

.context-copy span {
  font-size: 11px;
  font-weight: 600;
  color: var(--app-text-muted);
}

.context-copy strong {
  font-size: 15px;
  font-weight: 700;
  color: var(--ion-text-color);
}

/* ---------- Champ ---------- */
.field {
  display: grid;
  gap: 7px;
}

.label-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}

.field label {
  font-size: 13px;
  font-weight: 700;
  color: var(--ion-text-color);
}

.char-count {
  font-size: 11px;
  font-weight: 600;
  color: var(--app-text-muted);
}

ion-textarea {
  --background: var(--app-field-background);
  --border-radius: var(--app-radius-sm);
  --border-width: 0;
  --highlight-height: 0;
  --padding-start: 14px;
  --padding-end: 14px;
  --padding-top: 12px;
  --padding-bottom: 12px;
  --placeholder-color: var(--app-text-muted);
  --placeholder-opacity: 0.8;
  border: 1.5px solid var(--app-field-border);
  border-radius: var(--app-radius-sm);
  box-sizing: border-box;
  transition: background-color 200ms ease, border-color 200ms ease, box-shadow 200ms ease;
}

ion-textarea:focus-within {
  --background: var(--app-field-background-hover);
  border-color: var(--ion-color-primary);
  box-shadow: var(--app-field-focus-shadow);
}

.hint {
  margin: 0;
  font-size: 11px;
  color: var(--app-text-muted);
}

/* ---------- Confidentialité ---------- */
.confidential-note {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 11px 12px;
  border-radius: var(--app-radius-sm);
  background: var(--app-surface-low);
}

.confidential-note ion-icon {
  flex-shrink: 0;
  margin-top: 1px;
  font-size: 18px;
  color: var(--app-primary-container);
}

.ion-palette-dark .confidential-note ion-icon {
  color: var(--app-primary);
}

.confidential-note p {
  margin: 0;
  font-size: 12px;
  line-height: 17px;
  color: var(--app-text-secondary);
}

/* ---------- Actions ---------- */
.actions {
  display: grid;
  grid-template-columns: 1fr 1.4fr;
  gap: 10px;
  padding-top: 2px;
}

.cancel-button,
.send-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  height: 48px;
  border-radius: var(--app-radius-sm);
  font-family: var(--ion-font-family);
  font-size: 13px;
  font-weight: 700;
  transition: transform 140ms ease, opacity 140ms ease, background-color 140ms ease;
}

.cancel-button {
  border: 1px solid var(--app-border);
  background: var(--app-surface);
  color: var(--ion-text-color);
}

.send-button {
  border: 0;
  background: var(--app-primary-container);
  color: var(--ion-color-primary-contrast);
  box-shadow: 0 8px 20px rgba(30, 58, 138, 0.2);
}

.send-button:disabled {
  opacity: 0.45;
  box-shadow: none;
}

.cancel-button:active,
.send-button:not(:disabled):active {
  transform: scale(0.97);
}

.send-button ion-icon {
  font-size: 17px;
}
</style>
