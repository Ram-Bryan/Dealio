<template>
  <ion-select
    :value="modelValue"
    label="Catégorie"
  >
    Sélecteur de catégorie à implémenter
  </ion-select>
</template>

<script setup lang="ts">
import { IonSelect } from '@ionic/vue'

defineProps<{ modelValue: string | null }>()
defineEmits<{ 'update:modelValue': [value: string | null] }>()
</script>
