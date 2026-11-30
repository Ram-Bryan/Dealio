<template>
  <ion-modal :is-open="true">
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-button @click="$emit('close')" aria-label="Retour">
            <ion-icon :icon="arrowBackOutline" slot="icon-only" />
          </ion-button>
        </ion-buttons>
        <ion-title>Signaler l'annonce</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <div class="field">
        <label for="motif">Motif</label>
        <ion-textarea
          id="motif"
          v-model="motif"
          :rows="6"
          counter
          :maxlength="500"
          fill="outline"
          placeholder="Décrivez le problème rencontré…"
        />
      </div>

      <ion-note v-if="erreur" color="danger" class="general-error">
        {{ erreur }}
      </ion-note>

      <PrimaryButton
        label="Envoyer le signalement"
        :loading="chargement"
        :disabled="chargement"
        @click="envoyer"
      />
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import {
  IonModal, IonHeader, IonToolbar, IonTitle, IonButtons,
  IonButton, IonIcon, IonContent, IonTextarea, IonNote,
} from '@ionic/vue'
import { arrowBackOutline } from 'ionicons/icons'
import PrimaryButton from '@/components/PrimaryButton.vue'
import { signalerAnnonce } from '@/services/signalements'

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
    emit('close')
  } catch (e) {
    erreur.value = e instanceof Error ? e.message : 'Impossible d’envoyer le signalement'
  } finally {
    chargement.value = false
  }
}
</script>

<style scoped>
.field {
  margin-bottom: 16px;
}
.field label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: #4b5563;
  margin-bottom: 6px;
}
ion-textarea {
  --background: #f7f8fa;
  --padding-start: 14px;
  --padding-end: 14px;
  --padding-top: 12px;
  --padding-bottom: 12px;
  --border-radius: 12px;
  --placeholder-color: #9ca3af;
  --placeholder-opacity: 0.72;
}
.general-error {
  display: block;
  margin-bottom: 12px;
  font-size: 12px;
}
</style>