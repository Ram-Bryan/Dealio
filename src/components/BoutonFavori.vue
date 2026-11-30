<template>
  <ion-button fill="clear">
    Bouton favori à implémenter
  </ion-button>
</template>

<script setup lang="ts">
import { IonButton } from '@ionic/vue'
import type { Periodicite } from '@/constants/periodicites'

withDefaults(defineProps<{
  annonceId: string
  titre: string
  prix: number
  periodicite?: Periodicite
  villeNom: string
  miniature?: string
}>(), {
  periodicite: undefined,
  miniature: undefined,
})
</script>
