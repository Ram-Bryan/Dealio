<template>
  <div class="ville-field">
    <label>Ville</label>
    <ion-item class="ville-control" lines="none">
      <ion-input
        :value="recherche"
        placeholder="Rechercher une commune"
        @ion-input="rechercher"
      />
    </ion-item>
  </div>
  <ion-list v-if="resultats.length" class="ville-results">
    <ion-item
      v-for="ville in resultats"
      :key="ville.id"
      button
      @click="choisir(ville)"
    >
      {{ ville.nom }} ({{ ville.district }})
    </ion-item>
  </ion-list>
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
.ville-field { display:grid; gap:7px; }
.ville-field label { font-size:13px; font-weight:600; color:#4b5563; }
.ville-control { --background:#f7f8fa; --padding-start:14px; --inner-padding-end:14px; min-height:48px; border-radius:12px; }
.ville-control ion-input { --placeholder-color:#9ca3af; --placeholder-opacity:0.72; }
.ville-results { margin:6px 0 0; border:1px solid #edf0f4; border-radius:12px; box-shadow:0 8px 20px rgba(15,23,42,.08); }
</style>
