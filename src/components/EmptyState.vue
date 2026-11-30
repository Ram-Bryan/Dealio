<template>
  <div class="empty-state">
    <ion-icon :icon="iconName" />
    <h2>{{ titre }}</h2>
    <p v-if="description || message">
      {{ description || message }}
    </p>
    <ion-button
      v-if="actionLabel"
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
  min-height: 220px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: var(--app-text-secondary);
  padding: 24px;
}

.empty-state ion-icon {
  font-size: 48px;
  color: var(--ion-color-primary);
}

.empty-state h2 {
  color: var(--ion-text-color);
  margin-bottom: 4px;
}

.empty-state p {
  margin-top: 0;
}
</style>
