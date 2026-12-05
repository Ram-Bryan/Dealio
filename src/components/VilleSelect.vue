<template>
  <div
    class="ville"
    :class="{
      'ville--focused': focused,
      'ville--filled': Boolean(modelValue),
      'ville--error': Boolean(props.error),
    }"
  >
    <div class="ville__box">
      <label class="ville__label">Ville</label>

      <div class="ville__row">
        <ion-icon :icon="locationOutline" class="ville__icon" aria-hidden="true" />

        <input
          :value="recherche"
          type="text"
          class="ville__input"
          placeholder="Rechercher une commune"
          autocomplete="off"
          @input="onInput"
          @focus="focused = true"
          @blur="onBlur"
        />

        <button
          v-if="modelValue"
          type="button"
          class="ville__clear"
          aria-label="Effacer la sélection"
          @click="effacer"
        >
          <ion-icon :icon="closeCircleOutline" />
        </button>

        <div v-if="rechercheEnCours" class="ville__spinner" aria-hidden="true">
          <span class="ville__spinner-ring" />
        </div>
      </div>
    </div>

    <p v-if="props.error" class="ville__error" role="alert">
      <ion-icon :icon="alertCircleOutline" aria-hidden="true" />
      {{ props.error }}
    </p>

    <!-- Résultats -->
    <Transition name="ville-results">
      <ul v-if="resultats.length && focused" class="ville__results">
        <li
          v-for="ville in resultats"
          :key="ville.id"
          class="ville__item"
          @mousedown.prevent="choisir(ville)"
        >
          <ion-icon :icon="locationOutline" class="ville__item-icon" aria-hidden="true" />
          <div class="ville__item-body">
            <span class="ville__item-name">{{ ville.nom }}</span>
            <span class="ville__item-district">{{ ville.district }}</span>
          </div>
        </li>
      </ul>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { IonIcon } from '@ionic/vue'
import {
  locationOutline,
  closeCircleOutline,
  alertCircleOutline,
} from 'ionicons/icons'
import { rechercherVilles } from '@/services/villes'
import type { Ville } from '@/types/ville'

export interface VilleSelection { villeId: string; villeNom: string }

const props = withDefaults(
  defineProps<{ modelValue: VilleSelection | null; error?: string }>(),
  { error: '' },
)

const emit = defineEmits<{
  'update:modelValue': [value: VilleSelection | null]
  blur: []
}>()

const recherche = ref(props.modelValue?.villeNom ?? '')
const resultats = ref<Ville[]>([])
const focused = ref(false)
const rechercheEnCours = ref(false)
let debounceTimer: number | undefined

function onInput(event: Event) {
  const target = event.target as HTMLInputElement
  recherche.value = target.value

  if (debounceTimer) window.clearTimeout(debounceTimer)

  if (recherche.value.length < 2) {
    resultats.value = []
    return
  }

  rechercheEnCours.value = true
  debounceTimer = window.setTimeout(async () => {
    try {
      resultats.value = await rechercherVilles(recherche.value)
    } catch {
      resultats.value = []
    } finally {
      rechercheEnCours.value = false
    }
  }, 200)
}

function onBlur() {
  window.setTimeout(() => {
    focused.value = false
    emit('blur')
  }, 150)
}

function choisir(ville: Ville) {
  emit('update:modelValue', { villeId: ville.id, villeNom: ville.nom })
  recherche.value = ville.nom
  resultats.value = []
  focused.value = false
  emit('blur')
}

function effacer() {
  recherche.value = ''
  resultats.value = []
  emit('update:modelValue', null)
}
</script>

<style scoped>
.ville {
  position: relative;
  display: grid;
  gap: 6px;
  margin-bottom: 16px;
}

/* ═════════ BOX ═════════ */
.ville__box {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 56px;
  padding: 0 14px;
  border: 1.5px solid var(--app-field-border);
  border-radius: var(--app-radius-sm);
  background: var(--app-field-background);
  transition:
    border-color var(--duration-short) var(--ease-standard),
    background var(--duration-short) var(--ease-standard),
    box-shadow var(--duration-short) var(--ease-standard);
}

@media (hover: hover) {
  .ville:not(.ville--error):not(.ville--focused) .ville__box:hover {
    background: var(--app-field-background-hover);
    border-color: var(--app-field-border-hover);
  }
}

.ville--focused .ville__box {
  border-color: var(--md-primary);
  border-width: 2px;
  padding: 0 13px;
  background: var(--app-field-background-hover);
  box-shadow: var(--app-field-focus-shadow);
}

.ville--error .ville__box { border-color: var(--md-error); }

/* ═════════ LABEL ═════════ */
.ville__label {
  position: absolute;
  top: 50%;
  left: 40px;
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

.ville--filled .ville__label,
.ville--focused .ville__label {
  top: 0;
  left: 12px;
  font: var(--typescale-label-md);
  background: var(--app-field-background-hover);
}

.ville--focused .ville__label { color: var(--md-primary); }
.ville--error .ville__label { color: var(--md-error); }

/* ═════════ ROW ═════════ */
.ville__row {
  display: flex;
  align-items: center;
  width: 100%;
  gap: 8px;
  padding-top: 16px;
}

.ville__icon {
  font-size: 18px;
  color: var(--md-on-surface-variant);
  flex-shrink: 0;
  transition: color var(--duration-short) var(--ease-standard);
}
.ville--focused .ville__icon { color: var(--md-primary); }
.ville--error .ville__icon { color: var(--md-error); }

.ville__input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  font: var(--typescale-body-md);
  color: var(--md-on-surface);
  padding: 0;
  height: 24px;
}
.ville__input::placeholder {
  color: var(--app-text-muted);
  opacity: 0.7;
}

.ville__clear {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--md-on-surface-variant);
  cursor: pointer;
  flex-shrink: 0;
  transition: color var(--duration-short) var(--ease-standard);
}
.ville__clear:hover { color: var(--md-on-surface); }
.ville__clear ion-icon { font-size: 20px; }

.ville__spinner {
  display: grid;
  place-items: center;
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}

.ville__spinner-ring {
  width: 100%;
  height: 100%;
  border: 2px solid var(--md-outline-variant);
  border-top-color: var(--md-primary);
  border-radius: 50%;
  animation: m3-spin 0.8s linear infinite;
}

/* ═════════ ERROR ═════════ */
.ville__error {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  color: var(--md-error);
  font: var(--typescale-label-md);
}
.ville__error ion-icon { font-size: 14px; }

/* ═════════ RÉSULTATS ═════════ */
.ville__results {
  list-style: none;
  padding: 4px 0;
  margin: 6px 0 0;
  background: var(--md-surface-container-lowest);
  border: 1px solid var(--md-outline-variant);
  border-radius: var(--app-radius-md);
  box-shadow: var(--app-elevation-2);
  max-height: 260px;
  overflow-y: auto;
}

.ville__item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  cursor: pointer;
  transition: background var(--duration-short) var(--ease-standard);
}
.ville__item:hover { background: var(--md-surface-container-low); }
.ville__item:active { background: var(--md-surface-container); }

.ville__item-icon {
  font-size: 18px;
  color: var(--md-on-surface-variant);
  flex-shrink: 0;
}

.ville__item-body {
  display: grid;
  gap: 1px;
  min-width: 0;
}

.ville__item-name {
  font: var(--typescale-body-md);
  font-weight: 600;
  color: var(--md-on-surface);
}

.ville__item-district {
  font: var(--typescale-label-md);
  color: var(--md-on-surface-variant);
}

/* ═════════ TRANSITION RÉSULTATS ═════════ */
.ville-results-enter-active {
  transition:
    opacity var(--duration-short) var(--ease-standard),
    transform var(--duration-short) var(--ease-emphasized);
}
.ville-results-leave-active {
  transition:
    opacity var(--duration-short) var(--ease-standard),
    transform var(--duration-short) var(--ease-emphasized);
}
.ville-results-enter-from,
.ville-results-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>