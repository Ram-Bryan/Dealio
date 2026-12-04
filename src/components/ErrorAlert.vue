<template>
  <div v-if="message" class="error-alert" role="alert" aria-live="polite">
    <div class="error-icon" aria-hidden="true">
      <ion-icon :icon="alertCircleOutline" />
    </div>
    <div class="error-copy">
      <strong>Impossible de continuer</strong>
      <span>{{ message }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue'
import { alertCircleOutline } from 'ionicons/icons'

defineProps<{ message: string }>()
</script>

<style scoped>
.error-alert {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin: 12px 0;
  padding: 14px;
  border: 1px solid rgba(186, 26, 26, 0.16);
  border-radius: var(--app-radius-md);
  background: var(--app-danger-surface);
  color: var(--app-danger);
}

.error-icon {
  flex: 0 0 auto;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 11px;
  background: rgba(186, 26, 26, 0.1);
  font-size: 20px;
}

.error-copy {
  display: grid;
  gap: 3px;
  min-width: 0;
  line-height: 1.35;
}

.error-copy strong {
  font-size: 13px;
  font-weight: 800;
}

.error-copy span {
  color: var(--app-danger);
  font-size: 13px;
  opacity: 0.92;
}
</style>
