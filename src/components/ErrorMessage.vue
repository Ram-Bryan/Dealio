<template>
  <ion-card
    class="error-message"
    role="alert"
  >
    <ion-card-content>
      <div class="error-row">
        <ion-icon :icon="alertCircleOutline" />
        <span>{{ message }}</span>
      </div>
      <ion-button
        v-if="retryLabel"
        fill="clear"
        size="small"
        @click="$emit('retry')"
      >
        {{ retryLabel }}
      </ion-button>
    </ion-card-content>
  </ion-card>
</template>

<script setup lang="ts">
import { IonButton, IonCard, IonCardContent, IonIcon } from '@ionic/vue'
import { alertCircleOutline } from 'ionicons/icons'

withDefaults(defineProps<{ message: string; retryLabel?: string }>(), {
  retryLabel: '',
})

defineEmits<{ retry: [] }>()
</script>

<style scoped>
.error-message {
  color: var(--app-error-text);
  background: var(--app-error-soft);
  border: 1px solid color-mix(in srgb, var(--app-error) 22%, transparent);
  border-radius: 14px;
  box-shadow: var(--app-shadow);
}

.error-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>
