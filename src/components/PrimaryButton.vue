<template>
  <ion-button
    expand="block"
    :type="type"
    class="primary-button"
    :disabled="disabled || loading"
    @click="$emit('click')"
  >
    <ion-spinner v-if="loading" name="crescent" />
    <span v-else>{{ label }}</span>
  </ion-button>
</template>

<script setup lang="ts">
import { IonButton, IonSpinner } from '@ionic/vue'

withDefaults(
  defineProps<{
    label: string
    type?: 'button' | 'submit'
    disabled?: boolean
    loading?: boolean
  }>(),
  {
    type: 'button',
    disabled: false,
    loading: false,
  },
)

defineEmits<{ click: [] }>()
</script>

<style scoped>
.primary-button {
  --border-radius: var(--app-radius-sm);
  --background: var(--app-primary-container);
  --background-activated: var(--app-primary);
  --color: var(--ion-color-primary-contrast);
  --box-shadow: 0 8px 20px rgba(30, 58, 138, 0.22);
  height: 50px;
  margin: 8px 0;
  font-weight: 700;
  letter-spacing: 0;
}
</style>
