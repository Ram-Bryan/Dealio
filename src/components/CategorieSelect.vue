<template>
  <div class="categorie-field">
    <label>Catégorie</label>
    <div v-if="chargement" class="categorie-state">Chargement des catégories…</div>
    <div v-else class="categorie-chips" role="group" aria-label="Choisir une catégorie">
      <button
        v-if="allowClear"
        type="button"
        class="chip"
        :class="{ 'chip--active': !props.modelValue }"
        @click="selectionnerCategorie(null)"
      >
        Toutes
      </button>
      <button
        v-for="categorie in categories"
        :key="categorie.id"
        type="button"
        class="chip"
        :class="{ 'chip--active': props.modelValue === categorie.id }"
        :aria-pressed="props.modelValue === categorie.id"
        @click="selectionnerCategorie(categorie.id)"
      >
        {{ categorie.libelle }}
      </button>
    </div>
    <p v-if="props.error" class="field-error">{{ props.error }}</p>
    <p v-if="erreur" class="field-error">{{ erreur }}</p>
  </div>
</template>

<script setup lang="ts">
import { useCategories } from '@/composables/useCategories'

const props = withDefaults(defineProps<{ modelValue: string | null; error?: string; allowClear?: boolean }>(), {
  error: '',
  allowClear: false,
})

const emit = defineEmits<{ 'update:modelValue': [value: string | null]; blur: [] }>()
const { categories, chargement, erreur, charger } = useCategories()

void charger()

function selectionnerCategorie(valeur: string | null): void {
  emit('update:modelValue', valeur)
  emit('blur')
}
</script>

<style scoped>
.categorie-field { display: grid; gap: 0; }

.categorie-field > label {
  display: block;
  margin-bottom: 8px;
  color: var(--app-text);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.categorie-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.categorie-chips .chip {
  min-height: 36px;
  padding: 0 15px;
  font-size: 13px;
}

.categorie-state {
  margin: 0;
  color: var(--app-text-muted);
  font-size: 12px;
  font-weight: 600;
}
</style>
