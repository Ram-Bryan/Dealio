<template>
  <button
    class="principal"
    type="submit"
    :disabled="loading"
  >
    <ion-spinner
      v-if="loading"
      name="crescent"
      aria-hidden="true"
    />
    <template v-else>
      <span>{{ label }}</span>
      <ion-icon
        :icon="arrowForwardOutline"
        aria-hidden="true"
      />
    </template>
  </button>
</template>

<script setup lang="ts">
import { IonIcon, IonSpinner } from '@ionic/vue'
import { arrowForwardOutline } from 'ionicons/icons'

withDefaults(
  defineProps<{ label?: string; loading?: boolean }>(),
  { label: 'Créer mon compte Dealio', loading: false },
)
</script>

<style scoped>
.principal { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; height: 56px; margin-top: 24px; color: var(--app-on-primary); background: var(--ion-color-primary); border: 0; border-radius: var(--app-radius); box-shadow: var(--app-shadow-md); cursor: pointer; font: inherit; font-size: 15px; font-weight: 700; transition: transform 160ms, box-shadow 160ms; }
.principal:active:not(:disabled) { transform: scale(0.98); }
.principal:disabled { opacity: 0.75; cursor: wait; }
</style>
