<template>
  <ion-modal :is-open="isOpen" @did-dismiss="emit('close')">
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-button aria-label="Fermer" @click="emit('close')"><ion-icon :icon="closeOutline" /></ion-button>
        </ion-buttons>
        <ion-title>Filtres</ion-title>
        <ion-buttons slot="end"><ion-button @click="reinitialiser">Réinitialiser</ion-button></ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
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
      <div class="prix-grid">
        <div class="field">
          <label for="prix-min">Prix minimum</label>
          <ion-input id="prix-min" v-model="prixMin" type="number" inputmode="numeric" min="0" placeholder="0" />
        </div>
        <div class="field">
          <label for="prix-max">Prix maximum</label>
          <ion-input id="prix-max" v-model="prixMax" type="number" inputmode="numeric" min="0" placeholder="1000" />
        </div>
      </div>
      <ErrorAlert v-if="erreur" :message="erreur" />
      <ion-button expand="block" class="appliquer" @click="appliquer">Appliquer les filtres</ion-button>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { IonModal, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonContent, IonSegment, IonSegmentButton, IonLabel, IonInput } from '@ionic/vue'
import { closeOutline } from 'ionicons/icons'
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
.field { display: grid; gap: 7px; margin-bottom: 16px; }
.field label { font-size: 13px; font-weight: 600; color: #4b5563; }
.type-segment { --background: #f7f8fa; border-radius: 12px; }
.prix-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
ion-input { --background:var(--app-field-background); --border-width:0; --highlight-height:0; --padding-start:14px; --padding-end:14px; min-height:48px; border:1.5px solid var(--app-field-border); border-radius:var(--app-radius); box-sizing:border-box; }
@media (hover:hover) { ion-input:not(:disabled):hover { --background:var(--app-field-background-hover); border-color:var(--app-field-border-hover); } }
ion-input:focus-within { --background:var(--app-field-background-hover); border-color:var(--ion-color-primary); box-shadow:var(--app-field-focus-shadow); }
.appliquer { margin-top: 20px; }
</style>
