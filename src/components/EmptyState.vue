<template>
  <div class="empty-state">
    <div class="empty-icon" aria-hidden="true">
      <ion-icon :icon="iconName" />
    </div>
    <h2>{{ titre }}</h2>
    <p v-if="description || message">
      {{ description || message }}
    </p>
    <ion-button
      v-if="actionLabel"
      class="empty-action"
      @click="$emit('action')"
    >
      {{ actionLabel }}
    </ion-button>
  </div>
</template>

<script setup lang="ts">
import { IonButton, IonIcon } from '@ionic/vue'
import { cubeOutline } from 'ionicons/icons'

withDefaults(defineProps<{ titre: string; description?: string; message?: string; actionLabel?: string; iconName?: string }>(), {
  description: '',
  message: '',
  actionLabel: '',
  iconName: cubeOutline,
})

defineEmits<{ action: [] }>()
</script>

<style scoped>
.empty-state {
  min-height: 240px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: var(--app-text-secondary);
  padding: 48px 24px;
}

.empty-icon {
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  margin-bottom: 14px;
  border-radius: 50%;
  background: var(--app-surface-low);
  color: var(--app-primary-container);
}

.ion-palette-dark .empty-icon {
  color: var(--app-primary);
}

.empty-icon ion-icon {
  font-size: 30px;
}

.empty-state h2 {
  margin: 0 0 6px;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--ion-text-color);
}

.empty-state p {
  max-width: 300px;
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  color: var(--app-text-secondary);
}

.empty-action {
  margin-top: 18px;
  --border-radius: var(--app-radius-pill);
  --background: var(--app-primary-container);
  --background-activated: var(--app-primary);
  --color: var(--ion-color-primary-contrast);
  --padding-start: 22px;
  --padding-end: 22px;
  height: 44px;
  font-weight: 700;
}
</style>
