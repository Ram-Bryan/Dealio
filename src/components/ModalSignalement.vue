<template>
  <div v-if="ouvert">
    Modal signalement à implémenter
  </div>
</template>

<script setup lang="ts">
defineProps<{
  annonceId: string
  proprietaireId: string
  annonceTitre: string
  ouvert: boolean
}>()

defineEmits<{ fermer: [] }>()
</script>
