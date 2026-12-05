<template>
  <ion-modal
    :is-open="isOpen"
    class="filter-modal"
    :initial-breakpoint="0.9"
    :breakpoints="[0, 0.9]"
    handle-behavior="cycle"
    @did-dismiss="emit('close')"
  >
    <ion-content class="filter-content">
      <header class="filter-header">
        <h2 class="filter-title">Filtres</h2>
        <button
          type="button"
          class="filter-close"
          aria-label="Fermer"
          @click="emit('close')"
        >
          <ion-icon :icon="closeOutline" />
        </button>
      </header>

      <div class="filter-body">
        <!-- TYPE DE TRANSACTION -->
        <section class="filter-section">
          <h3 class="filter-section__title">Type de transaction</h3>
          <div class="filter-chips">
            <button
              type="button"
              class="m3-chip"
              :class="{ 'm3-chip--active': typeTransaction === undefined }"
              @click="typeTransaction = undefined"
            >
              Tous
            </button>
            <button
              type="button"
              class="m3-chip"
              :class="{ 'm3-chip--active': typeTransaction === 'vente' }"
              @click="typeTransaction = 'vente'"
            >
              Vente
            </button>
            <button
              type="button"
              class="m3-chip"
              :class="{ 'm3-chip--active': typeTransaction === 'location' }"
              @click="typeTransaction = 'location'"
            >
              Location
            </button>
          </div>
        </section>

        <!-- CATÉGORIE -->
        <section class="filter-section">
          <h3 class="filter-section__title">Catégorie</h3>
          <CategorieSelect v-model="categorieId" />
        </section>

        <!-- LOCALISATION -->
        <section class="filter-section">
          <h3 class="filter-section__title">Ville</h3>
          <VilleSelect v-model="ville" />
        </section>

        <!-- PRIX -->
        <section class="filter-section">
          <h3 class="filter-section__title">Fourchette de prix (Ariary)</h3>
          <div class="prix-grid">
            <div class="prix-field">
              <label for="prix-min">Minimum</label>
              <div class="prix-input">
                <input
                  id="prix-min"
                  v-model="prixMin"
                  type="number"
                  inputmode="numeric"
                  min="0"
                  placeholder="0"
                />
                <span class="prix-suffix">Ar</span>
              </div>
            </div>
            <div class="prix-field">
              <label for="prix-max">Maximum</label>
              <div class="prix-input">
                <input
                  id="prix-max"
                  v-model="prixMax"
                  type="number"
                  inputmode="numeric"
                  min="0"
                  placeholder="—"
                />
                <span class="prix-suffix">Ar</span>
              </div>
            </div>
          </div>
        </section>

        <ErrorMessage v-if="erreur" :message="erreur" />
      </div>

      <!-- FOOTER STICKY -->
      <footer class="filter-footer">
        <button
          type="button"
          class="filter-reset"
          @click="reinitialiser"
        >
          Réinitialiser
        </button>
        <PrimaryButton
          label="Appliquer les filtres"
          class="filter-apply"
          @click="appliquer"
        />
      </footer>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import {
  IonModal,
  IonContent,
  IonIcon,
} from '@ionic/vue'
import { closeOutline } from 'ionicons/icons'
import CategorieSelect from '@/components/CategorieSelect.vue'
import VilleSelect, { type VilleSelection } from '@/components/VilleSelect.vue'
import ErrorMessage from '@/components/ErrorMessage.vue'
import PrimaryButton from '@/components/PrimaryButton.vue'
import type { FiltresAnnonces } from '@/services/annonces'

const props = defineProps<{ isOpen: boolean; filtres: FiltresAnnonces }>()
const emit = defineEmits<{ close: []; appliquer: [filtres: FiltresAnnonces]; reinitialiser: [] }>()

const categorieId = ref<string | null>(props.filtres.categorieId ?? null)
const typeTransaction = ref<'vente' | 'location' | undefined>(props.filtres.typeTransaction)
const ville = ref<VilleSelection | null>(
  props.filtres.villeId
    ? { villeId: props.filtres.villeId, villeNom: props.filtres.villeNom ?? '' }
    : null,
)
const prixMin = ref(props.filtres.prixMin?.toString() ?? '')
const prixMax = ref(props.filtres.prixMax?.toString() ?? '')
const erreur = ref('')

watch(() => props.isOpen, (ouvert) => {
  if (!ouvert) return
  categorieId.value = props.filtres.categorieId ?? null
  typeTransaction.value = props.filtres.typeTransaction
  ville.value = props.filtres.villeId
    ? { villeId: props.filtres.villeId, villeNom: props.filtres.villeNom ?? '' }
    : null
  prixMin.value = props.filtres.prixMin?.toString() ?? ''
  prixMax.value = props.filtres.prixMax?.toString() ?? ''
  erreur.value = ''
})

function nombreEntier(valeur: string): number | undefined {
  if (!valeur.trim()) return undefined
  const nombre = Number(valeur)
  return Number.isInteger(nombre) && nombre >= 0 ? nombre : undefined
}

function appliquer() {
  erreur.value = ''
  const min = nombreEntier(prixMin.value)
  const max = nombreEntier(prixMax.value)

  if ((prixMin.value.trim() && min === undefined) || (prixMax.value.trim() && max === undefined)) {
    erreur.value = 'Les prix doivent être des nombres entiers positifs.'
    return
  }
  if (min !== undefined && max !== undefined && min > max) {
    erreur.value = 'Le prix minimum ne peut pas dépasser le prix maximum.'
    return
  }

  emit('appliquer', {
    ...(categorieId.value ? { categorieId: categorieId.value } : {}),
    ...(typeTransaction.value ? { typeTransaction: typeTransaction.value } : {}),
    ...(ville.value ? { villeId: ville.value.villeId, villeNom: ville.value.villeNom } : {}),
    ...(min !== undefined ? { prixMin: min } : {}),
    ...(max !== undefined ? { prixMax: max } : {}),
  })
}

function reinitialiser() {
  categorieId.value = null
  typeTransaction.value = undefined
  ville.value = null
  prixMin.value = ''
  prixMax.value = ''
  erreur.value = ''
  emit('reinitialiser')
}
</script>

<style scoped>
/* ═════════════════════════════════════════════════════════════════════════
   MODAL M3
   ═════════════════════════════════════════════════════════════════════════ */

.filter-modal {
  --background: var(--md-surface-container-lowest);
  --border-radius: var(--app-radius-lg) var(--app-radius-lg) 0 0;
}

.filter-content {
  --background: var(--md-surface-container-lowest);
  --padding-start: 0;
  --padding-end: 0;
  --padding-top: 0;
  --padding-bottom: 0;
}

/* ═════════ HEADER ═════════ */
.filter-header {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 20px 12px;
  background: var(--md-surface-container-lowest);
  border-bottom: 1px solid var(--md-outline-variant);
}

.filter-title {
  margin: 0;
  font: var(--typescale-headline-sm);
  color: var(--md-on-surface);
  letter-spacing: -0.02em;
}

.filter-close {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--md-surface-container-low);
  color: var(--md-on-surface);
  cursor: pointer;
  transition:
    background var(--duration-short) var(--ease-standard),
    transform var(--duration-short) var(--ease-emphasized);
}
.filter-close:active { transform: scale(0.92); background: var(--md-surface-container); }
.filter-close ion-icon { font-size: 20px; }

/* ═════════ BODY ═════════ */
.filter-body {
  display: flex;
  flex-direction: column;
  gap: 28px;
  padding: 20px 20px 16px;
}

.filter-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.filter-section__title {
  margin: 0;
  font: var(--typescale-label-md);
  color: var(--md-on-surface-variant);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-weight: 600;
}

.filter-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

/* ═════════ PRIX ═════════ */
.prix-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.prix-field {
  display: grid;
  gap: 6px;
}

.prix-field label {
  font: var(--typescale-label-md);
  color: var(--md-on-surface-variant);
}

.prix-input {
  display: flex;
  align-items: center;
  height: 48px;
  padding: 0 14px;
  border: 1.5px solid var(--app-field-border);
  border-radius: var(--app-radius-sm);
  background: var(--app-field-background);
  transition:
    border-color var(--duration-short) var(--ease-standard),
    background var(--duration-short) var(--ease-standard),
    box-shadow var(--duration-short) var(--ease-standard);
}

.prix-input:focus-within {
  border-color: var(--md-primary);
  border-width: 2px;
  padding: 0 13px;
  background: var(--app-field-background-hover);
  box-shadow: var(--app-field-focus-shadow);
}

.prix-input input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  font: var(--typescale-body-lg);
  color: var(--md-on-surface);
}
.prix-input input::placeholder { color: var(--app-text-muted); }

.prix-suffix {
  font: var(--typescale-label-lg);
  color: var(--md-on-surface-variant);
  margin-left: 4px;
}

/* ═════════ FOOTER STICKY ═════════ */
.filter-footer {
  position: sticky;
  bottom: 0;
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: center;
  gap: 10px;
  padding: 14px 20px calc(14px + env(safe-area-inset-bottom));
  background: var(--md-surface-container-lowest);
  border-top: 1px solid var(--md-outline-variant);
  box-shadow: 0 -4px 12px rgba(11, 28, 48, 0.04);
}

.filter-reset {
  height: 48px;
  padding: 0 18px;
  border: 0;
  border-radius: var(--app-radius-md);
  background: var(--md-surface-container-low);
  color: var(--md-on-surface-variant);
  font: var(--typescale-label-lg);
  cursor: pointer;
  transition:
    background var(--duration-short) var(--ease-standard),
    transform var(--duration-short) var(--ease-emphasized);
}
.filter-reset:active { transform: scale(0.96); background: var(--md-surface-container); }

.filter-apply {
  width: auto;
}
</style>