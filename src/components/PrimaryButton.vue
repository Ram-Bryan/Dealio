<template>
  <ion-button
    expand="block"
    type="button"
    class="primary-button"
    :disabled="disabled || loading"
    @click="$emit('click')"
  >
    <ion-spinner
      v-if="loading"
      name="crescent"
    />
    <span v-else>{{ label }}</span>
  </ion-button>
</template>

<script setup lang="ts">
import { IonButton, IonSpinner } from '@ionic/vue'

withDefaults(defineProps<{ label: string; disabled?: boolean; loading?: boolean }>(), {
  disabled: false,
  loading: false,
})

defineEmits<{ click: [] }>()
</script>

<style scoped>
.primary-button {
  --border-radius: var(--app-radius);
  --background: var(--ion-color-primary);
  height: 48px;
  margin: 8px 0;
  font-weight: 700;
}
</style>
