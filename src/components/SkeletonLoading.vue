<template>
  <div
    class="skeleton-loading"
    aria-label="Chargement"
    aria-busy="true"
  >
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

withDefaults(defineProps<{ lignes?: number }>(), { lignes: 3 })
</script>

<style scoped>
.skeleton-loading {
  display: grid;
  gap: 8px;
}

ion-skeleton-text {
  height: 16px;
  border-radius: 8px;
}
</style>
