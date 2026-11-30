<template>
  <div
    class="selecteur"
    role="group"
    aria-label="Mode de connexion"
  >
    <button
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
      Téléphone
      <span class="top">Top Mada</span>
    </button>
    <button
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
      Adresse Email
    </button>
  </div>
</template>
<script setup lang="ts">
import { IonIcon } from '@ionic/vue'
import { callOutline, mailOutline } from 'ionicons/icons'

defineProps<{ modelValue: 'telephone' | 'email' }>()
defineEmits<{ 'update:modelValue': [mode: 'telephone' | 'email'] }>()
</script>
<style scoped>
.selecteur {
  display: flex;
  gap: 4px;
  padding: 4px;
  background: var(--app-surface-container);
  border-radius: var(--app-radius);
  box-shadow: var(--app-shadow);
}
.onglet {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 48px;
  padding: 8px 12px;
  color: var(--app-text-secondary);
  background: transparent;
  border: 0;
  border-radius: var(--app-radius-sm);
  cursor: pointer;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
}
.onglet.actif {
  color: var(--ion-color-primary);
  background: var(--app-surface);
  box-shadow: var(--app-shadow);
}
.top {
  padding: 2px 6px;
  color: var(--app-on-secondary-container);
  background: var(--app-secondary-container);
  border-radius: 999px;
  font-size: 10px;
}
</style>
