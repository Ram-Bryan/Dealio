<template>
  <div v-if="variant === 'cards'" class="skeleton-cards" aria-label="Chargement" aria-busy="true">
    <div v-for="item in lignes" :key="item" class="skeleton-card">
      <ion-skeleton-text class="skeleton-media" animated />
      <div class="skeleton-lines">
        <ion-skeleton-text class="skeleton-line skeleton-line--short" animated />
        <ion-skeleton-text class="skeleton-line" animated />
        <ion-skeleton-text class="skeleton-line skeleton-line--price" animated />
      </div>
    </div>
  </div>

  <div v-else class="skeleton-loading" aria-label="Chargement" aria-busy="true">
    <ion-skeleton-text
      v-for="item in lignes"
      :key="item"
      :style="{ width: item === lignes ? '70%' : '100%' }"
      animated
    />
  </div>
</template>

<script setup lang="ts">
import { IonSkeletonText } from '@ionic/vue'

withDefaults(defineProps<{ lignes?: number; variant?: 'lines' | 'cards' }>(), {
  lignes: 3,
  variant: 'lines',
})
</script>

<style scoped>
.skeleton-loading {
  display: grid;
  gap: 10px;
}

.skeleton-loading ion-skeleton-text {
  height: 16px;
  border-radius: 8px;
}

.skeleton-cards {
  display: grid;
  gap: 14px;
}

.skeleton-card {
  overflow: hidden;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-lg);
  background: var(--app-surface);
}

.skeleton-media {
  width: 100%;
  height: 190px;
  margin: 0;
  border-radius: 0;
}

.skeleton-lines {
  display: grid;
  gap: 9px;
  padding: 14px;
}

.skeleton-line {
  width: 100%;
  height: 13px;
  margin: 0;
  border-radius: 7px;
}

.skeleton-line--short {
  width: 42%;
  height: 11px;
}

.skeleton-line--price {
  width: 55%;
  height: 20px;
}
</style>
