<template>
  <ion-modal :is-open="isOpen" class="filter-modal" @did-dismiss="emit('close')">
    <ion-header class="ion-no-border">
      <ion-toolbar class="modal-toolbar">
        <div class="modal-head">
          <div class="modal-heading">
            <span class="head-icon"><ion-icon :icon="optionsOutline" /></span>
            <h1>Filtres</h1>
          </div>
          <div class="head-actions">
            <button type="button" class="reset-link" @click="reinitialiser">Réinitialiser</button>
            <button type="button" class="close-button" aria-label="Fermer" @click="emit('close')">
              <ion-icon :icon="closeOutline" />
            </button>
          </div>
        </div>
      </ion-toolbar>
    </ion-header>

    <ion-content class="filter-content">
      <div class="filter-body">
        <section class="filter-group">
          <CategorieSelect v-model="categorieId" />

          <div class="field">
            <label>Type de transaction</label>
            <ion-segment v-model="typeTransaction" class="type-segment">
              <ion-segment-button :value="undefined"><ion-label>Tous</ion-label></ion-segment-button>
              <ion-segment-button value="vente"><ion-label>Vente</ion-label></ion-segment-button>
              <ion-segment-button value="location"><ion-label>Location</ion-label></ion-segment-button>
            </ion-segment>
          </div>

          <VilleSelect v-model="ville" />
        </section>

        <section class="filter-group">
          <h2 class="group-title">Fourchette de prix</h2>
          <div class="prix-grid">
            <div class="field">
              <label for="prix-min">Prix minimum</label>
              <div class="price-input">
                <ion-input id="prix-min" v-model="prixMin" type="number" inputmode="numeric" min="0" placeholder="0" />
                <span class="suffix">Ar</span>
              </div>
            </div>
            <div class="field">
              <label for="prix-max">Prix maximum</label>
              <div class="price-input">
                <ion-input id="prix-max" v-model="prixMax" type="number" inputmode="numeric" min="0" placeholder="1000" />
                <span class="suffix">Ar</span>
              </div>
            </div>
          </div>
        </section>

        <ErrorAlert v-if="erreur" :message="erreur" />

        <button type="button" class="apply-button" @click="appliquer">
          <ion-icon :icon="checkmarkOutline" />
          Appliquer les filtres
        </button>
      </div>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { IonModal, IonHeader, IonToolbar, IonIcon, IonContent, IonSegment, IonSegmentButton, IonLabel, IonInput } from '@ionic/vue'
import { checkmarkOutline, closeOutline, optionsOutline } from 'ionicons/icons'
import CategorieSelect from '@/components/CategorieSelect.vue'
import VilleSelect, { type VilleSelection } from '@/components/VilleSelect.vue'
import ErrorAlert from '@/components/ErrorAlert.vue'
import type { FiltresAnnonces } from '@/services/annonces'

const props = defineProps<{ isOpen: boolean; filtres: FiltresAnnonces }>()
const emit = defineEmits<{ close: []; appliquer: [filtres: FiltresAnnonces]; reinitialiser: [] }>()
const categorieId = ref<string | null>(props.filtres.categorieId ?? null)
const typeTransaction = ref<'vente' | 'location' | undefined>(props.filtres.typeTransaction)
const ville = ref<VilleSelection | null>(props.filtres.villeId
  ? { villeId: props.filtres.villeId, villeNom: props.filtres.villeNom ?? '' }
  : null)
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
/* ---------- Header ---------- */
.filter-modal {
  --border-radius: var(--app-radius) var(--app-radius) 0 0;
}

.modal-toolbar {
  --min-height: 0;
  --padding-start: 0;
  --padding-end: 0;
  --padding-top: 0;
  --padding-bottom: 0;
  --background: var(--app-surface);
  --border-width: 0;
  box-shadow: 0 1px 0 var(--app-border);
}

.modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
}

.modal-heading {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.head-icon {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: var(--app-radius-sm);
  background: var(--app-primary-soft);
  color: var(--app-primary);
}

.head-icon ion-icon {
  font-size: 20px;
}

.modal-heading h1 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--ion-text-color);
}

.head-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.reset-link {
  border: 0;
  padding: 7px 8px;
  border-radius: var(--app-radius-xs);
  background: transparent;
  color: var(--app-primary-container);
  font-family: var(--ion-font-family);
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.ion-palette-dark .reset-link {
  color: var(--app-primary);
}

.reset-link:active {
  background: var(--app-surface-low);
}

.close-button {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 50%;
  background: var(--app-surface-low);
  color: var(--ion-text-color);
}

.close-button ion-icon {
  font-size: 19px;
}

/* ---------- Contenu ---------- */
.filter-content {
  --background: var(--ion-background-color);
}

.filter-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 16px calc(24px + env(safe-area-inset-bottom));
}

.filter-group {
  background: var(--app-surface);
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius);
  padding: 16px;
  box-shadow: var(--app-shadow);
}

.group-title {
  margin: 0 0 12px;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--ion-text-color);
}

.field {
  display: grid;
  gap: 7px;
  margin-bottom: 14px;
}

.filter-group > .field:last-child {
  margin-bottom: 0;
}

.field label {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.01em;
  color: var(--ion-text-color);
}

/* ---------- Segment ---------- */
.type-segment {
  --background: var(--app-surface-low);
  height: 48px;
  padding: 4px;
  border-radius: var(--app-radius-sm);
  margin: 0;
}

.type-segment ion-segment-button {
  --background-checked: var(--app-surface);
  --color: var(--app-text-secondary);
  --color-checked: var(--app-primary-container);
  --indicator-color: transparent;
  --border-radius: var(--app-radius-xs);
  min-height: 40px;
  margin: 0;
  font-size: 13px;
  font-weight: 700;
  text-transform: none;
  letter-spacing: 0;
}

.ion-palette-dark .type-segment ion-segment-button {
  --color-checked: var(--app-primary);
}

.type-segment ion-segment-button::part(indicator-background) {
  box-shadow: var(--app-shadow);
  border-radius: var(--app-radius-xs);
}

/* ---------- Prix ---------- */
.prix-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.prix-grid .field {
  margin-bottom: 0;
}

.price-input {
  display: flex;
  align-items: center;
  height: 48px;
  padding: 0 8px 0 12px;
  border: 1.5px solid var(--app-field-border);
  border-radius: var(--app-radius-sm);
  background: var(--app-field-background);
  box-sizing: border-box;
  transition: background-color 200ms ease, border-color 200ms ease, box-shadow 200ms ease;
}

.price-input:focus-within {
  background: var(--app-field-background-hover);
  border-color: var(--ion-color-primary);
  box-shadow: var(--app-field-focus-shadow);
}

.price-input ion-input {
  --background: transparent;
  --border-width: 0;
  --highlight-height: 0;
  --padding-start: 0;
  --padding-end: 4px;
  --placeholder-color: var(--app-text-muted);
  --placeholder-opacity: 0.8;
  min-height: 44px;
  font-size: 15px;
  flex: 1;
}

.suffix {
  padding: 4px 7px;
  border-radius: var(--app-radius-xs);
  background: var(--app-primary-soft);
  color: var(--app-primary);
  font-size: 11px;
  font-weight: 700;
}

/* ---------- Appliquer ---------- */
.apply-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  height: 50px;
  border: 0;
  border-radius: var(--app-radius-sm);
  background: var(--app-primary-container);
  color: var(--ion-color-primary-contrast);
  font-family: var(--ion-font-family);
  font-size: 15px;
  font-weight: 700;
  box-shadow: 0 8px 20px rgba(30, 58, 138, 0.22);
  transition: transform 140ms ease, background-color 140ms ease;
}

.apply-button:active {
  transform: scale(0.98);
  background: var(--app-primary);
}

.apply-button ion-icon {
  font-size: 19px;
}
</style>
