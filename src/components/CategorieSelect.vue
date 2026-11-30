<template>
  <ion-item>
    <ion-select
      :value="modelValue"
      label="Catégorie"
      label-placement="stacked"
      interface="action-sheet"
      @ion-change="$emit('update:modelValue', String($event.detail.value ?? '') || null)"
    >
      <ion-select-option
        v-for="categorie in categories"
        :key="categorie.id"
        :value="categorie.id"
      >
        {{ categorie.libelle }}
      </ion-select-option>
    </ion-select>
  </ion-item>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { IonItem, IonSelect, IonSelectOption } from '@ionic/vue'
import { listerCategories } from '@/services/categories'
import type { AvecId } from '@/types/common'
import type { Categorie } from '@/types/categorie'

defineProps<{ modelValue: string | null }>()
defineEmits<{ 'update:modelValue': [value: string | null] }>()
const categories = ref<AvecId<Categorie>[]>([])

onMounted(async () => { categories.value = await listerCategories().catch(() => []) })
</script>
