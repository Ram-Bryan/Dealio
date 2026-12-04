<template>
  <div class="ville-field">
    <label>Ville / Quartier (Madagascar)</label>
    <div class="ville-control" :class="{ 'has-error': Boolean(props.error) }">
      <ion-icon :icon="locationOutline" class="ville-icon" aria-hidden="true" />
      <ion-input
        :value="recherche"
        placeholder="Sélectionner une localité"
        @ion-input="rechercher"
        @ion-blur="$emit('blur')"
      />
      <ion-icon :icon="chevronDownOutline" class="ville-chevron" aria-hidden="true" />
    </div>
    <p v-if="props.error" class="field-error">{{ props.error }}</p>
  </div>
  <ion-list v-if="resultats.length" class="ville-results">
    <ion-item
      v-for="ville in resultats"
      :key="ville.id"
      button
      lines="none"
      @click="choisir(ville)"
    >
      <ion-icon :icon="locationOutline" slot="start" class="result-icon" />
      <ion-label>
        <h3>{{ ville.nom }}</h3>
        <p>{{ ville.district }}</p>
      </ion-label>
    </ion-item>
  </ion-list>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { IonInput, IonItem, IonLabel, IonList, IonIcon } from '@ionic/vue'
import { chevronDownOutline, locationOutline } from 'ionicons/icons'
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
.ville-field { display: grid; gap: 0; }

.ville-field label {
  display: block;
  margin-bottom: 7px;
  color: var(--app-text);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.ville-control {
  display: flex;
  align-items: center;
  min-height: 52px;
  border: 1px solid var(--app-field-border);
  border-radius: var(--app-radius);
  background: var(--app-field-background);
  box-sizing: border-box;
}

.ville-control.has-error { border-color: var(--app-danger); background: var(--app-danger-surface); }
.ville-control:focus-within { background: var(--app-surface); border-color: var(--app-primary); box-shadow: var(--app-field-focus-shadow); }

.ville-icon {
  flex: 0 0 auto;
  margin-left: 14px;
  color: var(--app-text-secondary);
  font-size: 19px;
  pointer-events: none;
}

.ville-chevron {
  flex: 0 0 auto;
  margin-right: 14px;
  color: var(--app-text-muted);
  font-size: 16px;
  pointer-events: none;
}

.ville-control ion-input {
  --background: transparent;
  --border-width: 0;
  --highlight-height: 0;
  --padding-start: 10px;
  --padding-end: 8px;
  --color: var(--app-text);
  --placeholder-color: var(--app-text-muted);
  min-height: 50px;
  font-size: 15px;
  font-weight: 500;
}

.ville-results {
  margin: 8px 0 0;
  padding: 4px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-md);
  background: var(--app-surface);
  box-shadow: var(--app-shadow-floating);
  max-height: 260px;
  overflow-y: auto;
}

.ville-results ion-item {
  --background: transparent;
  --color: var(--app-text);
  --padding-start: 10px;
  --inner-padding-end: 10px;
  --min-height: 52px;
  border-radius: var(--app-radius-sm);
}

.result-icon { color: var(--app-primary); font-size: 18px; }

.ville-results h3 {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
}

.ville-results p {
  margin: 2px 0 0;
  color: var(--app-text-secondary);
  font-size: 12px;
}
</style>
