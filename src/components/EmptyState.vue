<template>
  <div class="empty-state">
    <div class="empty-icon" aria-hidden="true">
      <ion-icon :icon="iconName" />
    </div>
    <h2>{{ titre }}</h2>
    <p v-if="description || message">
      {{ description || message }}
    </p>
    <button
      v-if="actionLabel"
      type="button"
      class="app-btn app-btn--soft"
      @click="$emit('action')"
    >
      {{ actionLabel }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue'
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
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 320px;
  padding: 36px 24px;
  text-align: center;
}

.empty-icon {
  display: grid;
  place-items: center;
  width: 78px;
  height: 78px;
  margin-bottom: 18px;
  border-radius: 26px;
  background: var(--app-primary-soft);
  color: var(--app-primary);
  font-size: 34px;
}

.empty-state h2 {
  margin: 0 0 8px;
  color: var(--app-text);
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.empty-state p {
  max-width: 280px;
  margin: 0 0 20px;
  color: var(--app-text-secondary);
  font-size: 14px;
  line-height: 1.55;
}

.empty-state .app-btn {
  min-height: 46px;
  padding: 0 22px;
  font-size: 14px;
}
</style>
