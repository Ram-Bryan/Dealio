<template>
  <div
    class="onglets"
    role="group"
    aria-label="Méthode de contact"
  >
    <button
      id="onglet-telephone"
      type="button"
      class="onglet"
      :class="{ actif: modelValue === 'telephone' }"
      :aria-pressed="modelValue === 'telephone'"
      @click="$emit('update:modelValue', 'telephone')"
    >
      <ion-icon
        :icon="callOutline"
        aria-hidden="true"
      />
      <span>Téléphone</span>
      <span class="badge">Mada</span>
    </button>

    <button
      id="onglet-email"
      type="button"
      class="onglet"
      :class="{ actif: modelValue === 'email' }"
      :aria-pressed="modelValue === 'email'"
      @click="$emit('update:modelValue', 'email')"
    >
      <ion-icon
        :icon="mailOutline"
        aria-hidden="true"
      />
      <span>Email</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue'
import { callOutline, mailOutline } from 'ionicons/icons'

import type { MethodeContact } from '@/composables/useFormulaireInscription'

defineProps<{ modelValue: MethodeContact }>()
defineEmits<{ 'update:modelValue': [value: MethodeContact] }>()
</script>

<style scoped>
.onglets { display: flex; gap: 4px; padding: 4px; background: var(--app-surface-container); border-radius: var(--app-radius); }
.onglet { display: flex; flex: 1; align-items: center; justify-content: center; gap: 6px; min-height: 40px; padding: 8px 12px; color: var(--app-text-secondary); background: transparent; border: 0; border-radius: var(--app-radius-sm); cursor: pointer; font: inherit; font-size: 14px; font-weight: 600; transition: background 160ms, box-shadow 160ms, transform 160ms; }
.onglet.actif { color: var(--ion-color-primary); background: var(--app-surface); box-shadow: var(--app-shadow); }
.onglet:active { transform: scale(0.98); }
.badge { padding: 1px 5px; color: var(--app-on-secondary-container); background: var(--app-secondary-container); border-radius: 999px; font-size: 10px; }
</style>
