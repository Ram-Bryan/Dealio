<template>
  <ion-item>
    <ion-input
      label="Ville"
      label-placement="stacked"
      :value="recherche"
      placeholder="Rechercher une commune"
      @ion-input="rechercher"
    />
  </ion-item>
  <ion-list v-if="resultats.length">
    <ion-item
      v-for="ville in resultats"
      :key="ville.id"
      button
      @click="choisir(ville)"
    >
      {{ ville.nom }} ({{ ville.district }})
    </ion-item>
  </ion-list>
  <p
    v-if="modelValue"
    class="selection"
  >
    Sélection : {{ modelValue.villeNom }}
  </p>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { IonInput, IonItem, IonList } from '@ionic/vue'
import { rechercherVilles } from '@/services/villes'
import type { Ville } from '@/types/ville'

export interface VilleSelection { villeId: string; villeNom: string }
const props = defineProps<{ modelValue: VilleSelection | null }>()
const emit = defineEmits<{ 'update:modelValue': [value: VilleSelection | null] }>()
const recherche = ref(props.modelValue?.villeNom ?? '')
const resultats = ref<Ville[]>([])

async function rechercher(event: CustomEvent) {
  recherche.value = String(event.detail.value ?? '')
  if (recherche.value.length < 2) { resultats.value = []; return }
  resultats.value = await rechercherVilles(recherche.value).catch(() => [])
}
function choisir(ville: Ville) {
  emit('update:modelValue', { villeId: ville.id, villeNom: `${ville.nom} (${ville.district})` })
  recherche.value = ville.nom
  resultats.value = []
}
</script>

<style scoped>
.selection { margin: 8px 12px; color: var(--ion-color-primary); font-weight: 600; }
</style>
