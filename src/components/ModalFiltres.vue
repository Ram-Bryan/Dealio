<template>
  <ion-modal
    :is-open="isOpen"
    class="filters-modal"
    :breakpoints="[0, 0.55, 1]"
    :initial-breakpoint="1"
    :handle="true"
    handle-behavior="cycle"
    @did-dismiss="emit('close')"
  >
    <ion-header class="app-header">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-button aria-label="Fermer" @click="emit('close')">
            <ion-icon :icon="closeOutline" slot="icon-only" />
          </ion-button>
        </ion-buttons>
        <ion-title>Filtres</ion-title>
        <ion-buttons slot="end">
          <ion-button class="reset-button" @click="reinitialiser">Réinitialiser</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="filters-content" :scroll-y="true">
      <main class="filters-main">
        <section class="filter-section">
          <h2>Catégorie</h2>
          <div v-if="chargementCategories" class="category-state">Chargement des catégories…</div>
          <div v-else class="category-options" role="group" aria-label="Choisir les catégories">
            <button
              v-for="categorie in categories"
              :key="categorie.id"
              type="button"
              class="chip category-option"
              :class="{ 'chip--active': categorieIds.includes(categorie.id) }"
              :aria-pressed="categorieIds.includes(categorie.id)"
              @click="basculerCategorie(categorie.id)"
            >
              <span>{{ categorie.libelle }}</span>
            </button>
          </div>
          <p v-if="erreurCategories" class="category-error">{{ erreurCategories }}</p>
        </section>

        <section class="filter-section">
          <h2>Type de transaction</h2>
          <div class="chip-row">
            <button type="button" class="chip" :class="{ 'chip--active': !typeTransaction }" @click="typeTransaction = undefined">Tous</button>
            <button type="button" class="chip" :class="{ 'chip--active': typeTransaction === 'vente' }" @click="typeTransaction = 'vente'">Vente</button>
            <button type="button" class="chip" :class="{ 'chip--active': typeTransaction === 'location' }" @click="typeTransaction = 'location'">Location</button>
          </div>
        </section>

        <section class="filter-section">
          <VilleSelect v-model="ville" />
        </section>

        <section class="filter-section">
          <h2>Budget</h2>
          <div class="prix-grid">
            <div class="budget-field">
              <label for="prix-min">Minimum</label>
              <div class="budget-input">
                <ion-input id="prix-min" v-model="prixMin" type="number" inputmode="numeric" min="0" placeholder="0" />
                <span>Ar</span>
              </div>
            </div>
            <div class="budget-field">
              <label for="prix-max">Maximum</label>
              <div class="budget-input">
                <ion-input id="prix-max" v-model="prixMax" type="number" inputmode="numeric" min="0" placeholder="Illimité" />
                <span>Ar</span>
              </div>
            </div>
          </div>
        </section>

        <ErrorAlert v-if="erreur" :message="erreur" />
      </main>
    </ion-content>

    <ion-footer class="filters-footer">
      <button type="button" class="app-btn app-btn--primary app-btn--block" @click="appliquer">
        Appliquer les filtres
      </button>
    </ion-footer>
  </ion-modal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import {
  IonModal, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon,
  IonContent, IonInput, IonFooter,
} from '@ionic/vue'
import { closeOutline } from 'ionicons/icons'
import VilleSelect, { type VilleSelection } from '@/components/VilleSelect.vue'
import ErrorAlert from '@/components/ErrorAlert.vue'
import type { FiltresAnnonces } from '@/services/annonces'
import { useCategories } from '@/composables/useCategories'

const props = defineProps<{ isOpen: boolean; filtres: FiltresAnnonces }>()
const emit = defineEmits<{ close: []; appliquer: [filtres: FiltresAnnonces]; reinitialiser: [] }>()
const { categories, chargement: chargementCategories, erreur: erreurCategories, charger: chargerCategories } = useCategories()
const categorieIds = ref<string[]>(props.filtres.categorieIds ?? [])
const typeTransaction = ref<'vente' | 'location' | undefined>(props.filtres.typeTransaction)
const ville = ref<VilleSelection | null>(props.filtres.villeId
  ? { villeId: props.filtres.villeId, villeNom: props.filtres.villeNom ?? '' }
  : null)
const prixMin = ref(props.filtres.prixMin?.toString() ?? '')
const prixMax = ref(props.filtres.prixMax?.toString() ?? '')
const erreur = ref('')

void chargerCategories()

watch(() => props.isOpen, (ouvert) => {
  if (!ouvert) return
  categorieIds.value = [...(props.filtres.categorieIds ?? [])]
  typeTransaction.value = props.filtres.typeTransaction
  ville.value = props.filtres.villeId
    ? { villeId: props.filtres.villeId, villeNom: props.filtres.villeNom ?? '' }
    : null
  prixMin.value = props.filtres.prixMin?.toString() ?? ''
  prixMax.value = props.filtres.prixMax?.toString() ?? ''
  erreur.value = ''
})

function basculerCategorie(categorieId: string): void {
  categorieIds.value = categorieIds.value.includes(categorieId)
    ? categorieIds.value.filter((id) => id !== categorieId)
    : [...categorieIds.value, categorieId]
}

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
    categorieIds: [...categorieIds.value],
    ...(typeTransaction.value ? { typeTransaction: typeTransaction.value } : {}),
    ...(ville.value ? { villeId: ville.value.villeId, villeNom: ville.value.villeNom } : {}),
    ...(min !== undefined ? { prixMin: min } : {}),
    ...(max !== undefined ? { prixMax: max } : {}),
  })
}

function reinitialiser() {
  categorieIds.value = []
  typeTransaction.value = undefined
  ville.value = null
  prixMin.value = ''
  prixMax.value = ''
  erreur.value = ''
  emit('reinitialiser')
}
</script>

<style scoped>
.filters-modal {
  --border-radius: var(--app-radius-xl) var(--app-radius-xl) 0 0;
  --width: min(640px, 100%);
  --height: 92%;
  --max-height: 92%;
  align-items: flex-end;
}

.filters-content {
  --background: var(--app-bg);
}

.filters-main {
  width: min(640px, 100%);
  margin: 0 auto;
  padding: 20px 12px 28px;
}

.filter-section {
  margin-bottom: 32px;
}

.filter-section h2 {
  margin: 0 0 12px;
  font-size: 14px;
  font-weight: 800;
  letter-spacing: -0.01em;
}

.category-options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.category-option {
  min-height: 38px;
  padding: 0 14px;
}

.category-option.chip--active {
  color: #ffffff;
}

.category-state,
.category-error {
  margin: 0;
  color: var(--app-text-muted);
  font-size: 12px;
  font-weight: 600;
}

.category-error {
  margin-top: 8px;
  color: var(--app-danger);
}

.reset-button {
  --color: var(--app-primary);
  font-size: 13px;
  font-weight: 700;
  text-transform: none;
}

.prix-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.budget-field label {
  display: block;
  margin-bottom: 7px;
  color: var(--app-text-secondary);
  font-size: 12px;
  font-weight: 700;
}

.budget-input {
  display: flex;
  align-items: center;
  min-height: 50px;
  border: 1px solid var(--app-field-border);
  border-radius: var(--app-radius);
  background: var(--app-field-background);
  padding-right: 12px;
}

.budget-input:focus-within {
  border-color: var(--app-primary);
  background: var(--app-surface);
  box-shadow: var(--app-field-focus-shadow);
}

.budget-input ion-input {
  --background: transparent;
  --border-width: 0;
  --highlight-height: 0;
  --padding-start: 13px;
  --padding-end: 6px;
  --color: var(--app-text);
  --placeholder-color: var(--app-text-muted);
  min-height: 48px;
  font-size: 15px;
  font-weight: 600;
}

.budget-input span {
  color: var(--app-text-muted);
  font-size: 12px;
  font-weight: 700;
}

.filters-footer {
  background: var(--app-surface);
  border-top: 1px solid var(--app-border);
  padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
}

.filters-footer .app-btn {
  max-width: 640px;
  margin: 0 auto;
}
</style>
