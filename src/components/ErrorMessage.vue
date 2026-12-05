<template>
  <div
    v-if="message"
    class="error"
    role="alert"
    aria-live="polite"
  >
    <div class="error__icon" aria-hidden="true">
      <ion-icon :icon="alertCircleOutline" />
    </div>

    <div class="error__content">
      <p class="error__title">{{ titre }}</p>
      <p class="error__message">{{ message }}</p>
    </div>

    <ion-button
      v-if="retryLabel"
      fill="clear"
      size="small"
      class="error__retry"
      @click="$emit('retry')"
    >
      <ion-icon :icon="refreshOutline" slot="start" />
      {{ retryLabel }}
    </ion-button>
  </div>
</template>

<script setup lang="ts">
import { IonButton, IonIcon } from '@ionic/vue'
import { alertCircleOutline, refreshOutline } from 'ionicons/icons'

withDefaults(
  defineProps<{
    message: string
    retryLabel?: string
    titre?: string
  }>(),
  {
    retryLabel: '',
    titre: 'Impossible de continuer',
  },
)

defineEmits<{ retry: [] }>()
</script>

<style scoped>
.error {
  display: grid;
  grid-template-columns: auto 1fr;
  grid-template-rows: auto auto;
  gap: 4px 12px;
  padding: 16px;
  border-radius: var(--app-radius-md);
  background: var(--md-error-container);
  color: var(--md-on-error-container);
  animation: m3-shake 400ms var(--ease-standard);
}

.error__icon {
  grid-row: 1 / span 2;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: color-mix(in srgb, var(--md-on-error-container) 10%, transparent);
  color: var(--md-on-error-container);
  flex-shrink: 0;
}
.error__icon ion-icon {
  font-size: 20px;
}

.error__content {
  min-width: 0;
  display: grid;
  gap: 2px;
}

.error__title {
  margin: 0;
  font: var(--typescale-label-lg);
  color: var(--md-on-error-container);
}

.error__message {
  margin: 0;
  font: var(--typescale-body-sm);
  color: color-mix(in srgb, var(--md-on-error-container) 85%, transparent);
  overflow-wrap: anywhere;
}

.error__retry {
  grid-column: 2;
  justify-self: start;
  margin: 6px 0 0;
  --background: transparent;
  --color: var(--md-on-error-container);
  --padding-start: 8px;
  --padding-end: 8px;
  height: 32px;
  font: var(--typescale-label-md);
}
</style>