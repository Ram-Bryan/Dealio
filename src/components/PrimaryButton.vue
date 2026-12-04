<template>
  <ion-button
    expand="block"
    :type="type"
    class="primary-button"
    :class="{ 'primary-button--soft': variant === 'soft' }"
    :disabled="disabled || loading"
    @click="$emit('click')"
  >
    <ion-spinner v-if="loading" name="crescent" />
    <template v-else>
      <ion-icon v-if="icon" slot="start" :icon="icon" />
      <span>{{ label }}</span>
    </template>
  </ion-button>
</template>

<script setup lang="ts">
import { IonButton, IonIcon, IonSpinner } from '@ionic/vue'

withDefaults(
  defineProps<{
    label: string
    type?: 'button' | 'submit'
    disabled?: boolean
    loading?: boolean
    icon?: string
    variant?: 'primary' | 'soft'
  }>(),
  {
    type: 'button',
    disabled: false,
    loading: false,
    icon: '',
    variant: 'primary',
  },
)

defineEmits<{ click: [] }>()
</script>

<style scoped>
.primary-button {
  --border-radius: var(--app-radius-md);
  --background: var(--app-primary);
  --background-activated: var(--app-primary-deep);
  --color: #ffffff;
  --box-shadow: 0 10px 24px rgba(30, 58, 138, 0.2);
  height: 52px;
  margin: 8px 0;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.primary-button ion-icon {
  font-size: 19px;
}

.primary-button--soft {
  --background: var(--app-primary-soft);
  --background-activated: var(--app-primary-soft-strong);
  --color: var(--app-primary);
  --box-shadow: none;
}

.ion-palette-dark .primary-button {
  --color: #0b1c30;
  --box-shadow: none;
}

.ion-palette-dark .primary-button--soft {
  --color: var(--app-primary);
}
</style>
