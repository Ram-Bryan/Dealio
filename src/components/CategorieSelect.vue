<template>
  <div
    class="cat-field"
    :class="{
      'cat-field--filled': Boolean(modelValue),
      'cat-field--error': Boolean(props.error),
    }"
  >
    <div class="cat-box">
      <label class="cat-label">Catégorie</label>
      <ion-select
        :value="props.modelValue"
        placeholder=" "
        interface="action-sheet"
        :disabled="chargement || Boolean(erreurCharge)"
        ok-text="Choisir"
        class="cat-select"
        @ion-change="selectionnerCategorie($event.detail.value)"
        @ion-cancel="emit('blur')"
      >
        <ion-select-option
          v-for="categorie in categories"
          :key="categorie.id"
          :value="categorie.id"
        >
          {{ categorie.libelle }}
        </ion-select-option>
      </ion-select>
      <ion-icon :icon="chevronDownOutline" class="cat-chevron" aria-hidden="true" />
    </div>

    <p v-if="props.error" class="cat-error" role="alert">
      <ion-icon :icon="alertCircleOutline" aria-hidden="true" />
      {{ props.error }}
    </p>
    <p v-else-if="chargement" class="cat-hint">Chargement des catégories…</p>
    <p v-else-if="erreurCharge" class="cat-error" role="alert">
      <ion-icon :icon="alertCircleOutline" aria-hidden="true" />
      {{ erreurCharge }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { IonSelect, IonSelectOption, IonIcon } from '@ionic/vue'
import {
  chevronDownOutline,
  alertCircleOutline,
} from 'ionicons/icons'
import { listerCategories } from '@/services/categories'
import type { AvecId } from '@/types/common'
import type { Categorie } from '@/types/categorie'
import { messageErreurClient } from '@/utils/errors'

const props = withDefaults(
  defineProps<{ modelValue: string | null; error?: string }>(),
  { error: '' },
)

const emit = defineEmits<{
  'update:modelValue': [value: string | null]
  blur: []
}>()

const categories = ref<AvecId<Categorie>[]>([])
const chargement = ref(true)
const erreurCharge = ref('')

onMounted(async () => {
  try {
    categories.value = await listerCategories()
  } catch (error) {
    erreurCharge.value = messageErreurClient(
      error,
      'Impossible de charger les catégories',
    )
  } finally {
    chargement.value = false
  }
})

function selectionnerCategorie(valeur: unknown): void {
  const categorie = typeof valeur === 'string' ? valeur : ''
  emit('update:modelValue', categorie || null)
  emit('blur')
}
</script>

<style scoped>
.cat-field {
  display: grid;
  gap: 6px;
  margin-bottom: 16px;
}

/* ═════════ BOX ═════════ */
.cat-box {
  position: relative;
  display: flex;
  align-items: center;
  height: 56px;
  padding: 0 44px 0 16px;
  border: 1.5px solid var(--app-field-border);
  border-radius: var(--app-radius-sm);
  background: var(--app-field-background);
  transition:
    border-color var(--duration-short) var(--ease-standard),
    background var(--duration-short) var(--ease-standard),
    box-shadow var(--duration-short) var(--ease-standard);
}

@media (hover: hover) {
  .cat-field:not(.cat-field--error) .cat-box:hover {
    background: var(--app-field-background-hover);
    border-color: var(--app-field-border-hover);
  }
}

.cat-box:focus-within {
  border-color: var(--md-primary);
  border-width: 2px;
  padding: 0 43px 0 15px;
  background: var(--app-field-background-hover);
  box-shadow: var(--app-field-focus-shadow);
}

.cat-field--error .cat-box { border-color: var(--md-error); }

/* ═════════ LABEL FLOTTANT ═════════ */
.cat-label {
  position: absolute;
  top: 50%;
  left: 16px;
  transform: translateY(-50%);
  padding: 0 4px;
  background: var(--app-field-background);
  color: var(--app-text-secondary);
  font: var(--typescale-body-md);
  pointer-events: none;
  transition:
    top var(--duration-short) var(--ease-emphasized),
    left var(--duration-short) var(--ease-emphasized),
    font var(--duration-short) var(--ease-emphasized),
    color var(--duration-short) var(--ease-standard),
    background-color var(--duration-short) var(--ease-standard);
  z-index: 1;
}

.cat-field--filled .cat-label,
.cat-box:focus-within .cat-label {
  top: 0;
  left: 12px;
  font: var(--typescale-label-md);
  background: var(--app-field-background-hover);
}

.cat-box:focus-within .cat-label { color: var(--md-primary); }
.cat-field--error .cat-label { color: var(--md-error); }

/* ═════════ SELECT ═════════ */
.cat-select {
  width: 100%;
  height: 100%;
  --border-width: 0;
  --highlight-height: 0;
  --padding-start: 0;
  --padding-end: 0;
  --padding-top: 16px;
  --padding-bottom: 4px;
  font: var(--typescale-body-lg);
  color: var(--md-on-surface);
}

.cat-select::part(icon) { display: none; }
.cat-select::part(placeholder) {
  color: transparent;
  opacity: 0;
}

.cat-chevron {
  position: absolute;
  right: 14px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 16px;
  color: var(--md-on-surface-variant);
  pointer-events: none;
}

/* ═════════ MESSAGES ═════════ */
.cat-error {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  color: var(--md-error);
  font: var(--typescale-label-md);
}
.cat-error ion-icon { font-size: 14px; }

.cat-hint {
  margin: 0;
  color: var(--app-text-muted);
  font: var(--typescale-label-md);
  font-weight: 400;
}
</style>