<template>
  <ion-select
    :value="modelValue"
    label="Ville"
  >
    Sélecteur de ville à implémenter
  </ion-select>
</template>

<script setup lang="ts">
import { IonSelect } from '@ionic/vue'

export interface VilleSelection {
  villeId: string
  villeNom: string
}

defineProps<{ modelValue: VilleSelection | null }>()
defineEmits<{ 'update:modelValue': [value: VilleSelection | null] }>()
</script>
