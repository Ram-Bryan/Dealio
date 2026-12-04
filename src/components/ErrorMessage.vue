<template>
  <div class="error-message" role="alert">
    <div class="error-row">
      <ion-icon :icon="alertCircleOutline" aria-hidden="true" />
      <span>{{ message }}</span>
    </div>
    <button
      v-if="retryLabel"
      type="button"
      class="retry-button"
      @click="$emit('retry')"
    >
      {{ retryLabel }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue'
import { alertCircleOutline } from 'ionicons/icons'

withDefaults(defineProps<{ message: string; retryLabel?: string }>(), {
  retryLabel: '',
})

defineEmits<{ retry: [] }>()
</script>

<style scoped>
.error-message {
  display: grid;
  gap: 12px;
  padding: 16px;
  border: 1px solid rgba(186, 26, 26, 0.16);
  border-radius: var(--app-radius-lg);
  background: var(--app-danger-surface);
  color: var(--app-danger);
}

.error-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.45;
}

.error-row ion-icon {
  flex: 0 0 auto;
  margin-top: 1px;
  font-size: 20px;
}

.retry-button {
  justify-self: start;
  min-height: 38px;
  padding: 0 16px;
  border: 0;
  border-radius: var(--app-radius-sm);
  background: var(--app-danger);
  color: #ffffff;
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}
</style>
