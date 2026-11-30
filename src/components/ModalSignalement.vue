<template>
  <ion-modal :is-open="true">
    <ion-header>
      <ion-toolbar>
        <ion-title>Signaler l’annonce</ion-title>
        <template #end>
          <ion-buttons>
            <ion-button @click="$emit('close')">
              Fermer
            </ion-button>
          </ion-buttons>
        </template>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <p><strong>{{ annonceTitre }}</strong></p>
      <ion-textarea
        v-model="motif"
        label="Motif"
        label-placement="stacked"
        :rows="6"
        counter
        :maxlength="500"
        fill="outline"
      />
      <ion-note
        v-if="erreur"
        color="danger"
      >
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
import { IonModal, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonTextarea, IonNote } from '@ionic/vue'
import PrimaryButton from '@/components/PrimaryButton.vue'
import { signalerAnnonce } from '@/services/signalements'

const props = defineProps<{ annonceId: string; annonceTitre: string }>()
const motif = ref('')
const erreur = ref('')
const chargement = ref(false)

async function envoyer() {
  chargement.value = true
  erreur.value = ''
  try {
    await signalerAnnonce(props.annonceId, motif.value)
  } catch (e) {
    erreur.value = e instanceof Error ? e.message : 'Impossible d’envoyer le signalement'
  } finally {
    chargement.value = false
  }
}
</script>
