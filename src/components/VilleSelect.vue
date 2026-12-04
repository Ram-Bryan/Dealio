<template>
  <div class="ville-field">
    <label>Ville</label>
    <div class="ville-control" :class="{ 'has-error': Boolean(props.error) }">
      <ion-input
        :value="recherche"
        placeholder="Rechercher une commune"
        @ion-input="rechercher"
        @ion-blur="$emit('blur')"
      />
    </div>
    <p v-if="props.error" class="ville-error">{{ props.error }}</p>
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
const props = withDefaults(defineProps<{ modelValue: VilleSelection | null; error?: string }>(), { error: '' })
const emit = defineEmits<{ 'update:modelValue': [value: VilleSelection | null]; blur: [] }>()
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
  emit('blur')
}
</script>

<style scoped>
.ville-field { display:grid; gap:7px; }
.ville-field label { font-size:12px; font-weight:700; letter-spacing:.01em; color:var(--ion-text-color); }
.ville-control { min-height:52px; border:1.5px solid var(--app-field-border); border-radius:var(--app-radius-sm); background:var(--app-field-background); box-sizing:border-box; }
.ville-control.has-error {
  border-color: var(--ion-color-danger);
  background: #fef2f2;
}
.ville-error {
  margin: 0;
  color: var(--ion-color-danger);
  font-size: 12px;
}
@media (hover:hover) { .ville-control:hover { background:var(--app-field-background-hover); border-color:var(--app-field-border-hover); } }
.ville-control:focus-within { background:var(--app-surface); border-color:var(--ion-color-primary); box-shadow:var(--app-field-focus-shadow); }
.ville-control ion-input { --background:transparent; --border-width:0; --highlight-height:0; --padding-start:14px; --padding-end:14px; --placeholder-color:var(--app-text-muted); --placeholder-opacity:0.72; min-height:50px; }
.ville-results { margin:6px 0 0; border:1px solid var(--app-border); border-radius:12px; background:var(--app-surface); box-shadow:var(--app-shadow-md); }
</style>