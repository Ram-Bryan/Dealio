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
  color: var(--ion-color-danger);
  background: linear-gradient(135deg, #fff7f7 0%, #ffefef 100%);
  border: 1px solid rgba(220, 38, 38, 0.14);
  border-radius: 14px;
  box-shadow: 0 6px 18px rgba(220, 38, 38, 0.06);
}

.error-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>
