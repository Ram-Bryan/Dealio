<template>
  <div
    class="skeleton-loading"
    aria-label="Chargement"
    aria-busy="true"
  >
    <ion-skeleton-text
      v-for="item in lignes"
      :key="item"
      :style="{ width: item === lignes ? '68%' : '100%' }"
      animated
    />
  </div>
</template>

<script setup lang="ts">
import { IonSkeletonText } from '@ionic/vue'

withDefaults(defineProps<{ lignes?: number }>(), { lignes: 3 })
</script>

<style scoped>
.skeleton-loading {
  display: grid;
  gap: 12px;
  padding: 4px 0;
}

ion-skeleton-text {
  height: 18px;
  border-radius: var(--app-radius-xs);
  margin: 0;
}
</style>
