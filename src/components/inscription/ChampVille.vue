<template>
  <div class="champ">
    <div class="en-tete">
      <label for="ville">Ville principale</label>
      <span>Localisation</span>
    </div>

    <div class="controle">
      <ion-icon
        :icon="locationOutline"
        class="icone"
        aria-hidden="true"
      />
      <select
        id="ville"
        :value="modelValue"
        @change="mettreAJour"
      >
        <option
          v-for="ville in VILLES_MADAGASCAR"
          :key="ville"
          :value="ville"
        >
          {{ ville }}
        </option>
      </select>
      <ion-icon
        :icon="chevronDownOutline"
        class="icone chevron"
        aria-hidden="true"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue'
import { chevronDownOutline, locationOutline } from 'ionicons/icons'

import { VILLES_MADAGASCAR } from '@/constants/inscription'

defineProps<{ modelValue: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

function mettreAJour(evenement: Event): void {
  const cible = evenement.target
  if (cible instanceof HTMLSelectElement) emit('update:modelValue', cible.value)
}
</script>

<style scoped>
.champ { display: grid; gap: 6px; }
.en-tete { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
label { color: var(--ion-color-primary); font-size: 12px; font-weight: 600; }
.en-tete span { color: var(--app-text-secondary); font-size: 12px; }
.controle { display: flex; align-items: center; gap: 8px; min-height: 48px; padding: 0 12px; background: var(--app-surface); border: 1px solid transparent; border-radius: var(--app-radius); box-shadow: var(--app-shadow); transition: border-color 160ms, box-shadow 160ms; }
.controle:focus-within { border-color: var(--ion-color-primary); box-shadow: var(--app-shadow-md); }
select { flex: 1; min-width: 0; height: 46px; padding: 0; color: var(--ion-text-color); background: transparent; border: 0; outline: 0; appearance: none; font: inherit; font-size: 14px; cursor: pointer; }
.icone { flex-shrink: 0; color: var(--app-text-secondary); font-size: 20px; }
.chevron { font-size: 18px; }
</style>
