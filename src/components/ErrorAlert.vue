<template>
  <div v-if="message" class="error-alert" role="alert" aria-live="polite">
    <div class="error-icon">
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
  border: 1px solid rgba(220, 38, 38, 0.14);
  border-radius: 14px;
  background: linear-gradient(135deg, #fff7f7 0%, #ffefef 100%);
  box-shadow: 0 6px 18px rgba(220, 38, 38, 0.06);
  color: #991b1b;
}
.error-icon {
  flex: 0 0 auto;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: rgba(220, 38, 38, 0.10);
  font-size: 20px;
}
.error-copy {
  display: grid;
  gap: 3px;
  min-width: 0;
  line-height: 1.35;
}
.error-copy strong { font-size: 13px; }
.error-copy span { font-size: 13px; color: #b91c1c; }
</style>
