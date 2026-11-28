<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>{{ titre }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ion-text>
        <p>Écran « {{ titre }} » à implémenter.</p>
      </ion-text>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonHeader, IonPage, IonText, IonTitle, IonToolbar } from '@ionic/vue'

defineProps<{ titre: string }>()
</script>
