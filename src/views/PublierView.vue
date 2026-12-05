<template>
  <ion-page>
    <ion-header class="app-header">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button :default-href="retourHref" text="" aria-label="Retour" />
        </ion-buttons>
        <ion-title class="center-title">{{ mode ? "Modifier l'annonce" : "Publier une annonce" }}</ion-title>
        <ion-buttons v-if="!mode" slot="end">
          <ion-button class="clear-button" @click="effacer">Effacer</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="publish-page">
      <main class="publish-main">
        <ErrorAlert :message="erreur" />

        <!-- Photos -->
        <section class="publish-card">
          <header class="card-heading">
            <div>
              <h2>Photos du bien</h2>
              <p>Ajoutez jusqu'à 4 photos claires</p>
            </div>
            <span class="photo-count">{{ formaterNombre(photos.length) }}/{{ formaterNombre(4) }}</span>
          </header>

          <div class="photo-grid">
            <div v-for="photo in photos" :key="photo.ordre" class="photo-card">
              <img :src="photo.donnees" alt="Photo de l'annonce">
              <button
                type="button"
                class="remove-photo"
                aria-label="Retirer la photo"
                @click="retirer(photo.ordre)"
              >
                <ion-icon :icon="closeOutline" />
              </button>
              <span v-if="photo.ordre === 0" class="cover-badge">Couverture</span>
            </div>

            <button
              v-if="photos.length < 4"
              type="button"
              class="add-photo"
              aria-label="Ajouter une photo"
              @click="ouvrirChoixPhoto"
            >
              <span class="add-photo-icon">
                <ion-icon :icon="cameraOutline" />
                <ion-icon :icon="add" class="add-plus" />
              </span>
              <span>Ajouter</span>
            </button>

            <div
              v-for="slot in placeholders"
              :key="`slot-${slot}`"
              class="photo-placeholder"
              aria-hidden="true"
            >
              <ion-icon :icon="imageOutline" />
            </div>
          </div>

          <ion-action-sheet
            :is-open="photoSheetOuvert"
            header="Ajouter une photo"
            :buttons="photoSheetButtons"
            @did-dismiss="photoSheetOuvert = false"
          />
        </section>

        <!-- Type -->
        <section class="publish-card">
          <h2 class="block-label">Type d'annonce</h2>
          <div class="type-toggle" role="radiogroup" aria-label="Type d'annonce">
            <button
              type="button"
              role="radio"
              class="type-option"
              :class="{ 'type-option--active': type === 'vente' }"
              :aria-checked="type === 'vente'"
              @click="changerType('vente')"
            >
              <ion-icon :icon="pricetagOutline" aria-hidden="true" />
              Vente
            </button>
            <button
              type="button"
              role="radio"
              class="type-option"
              :class="{ 'type-option--active': type === 'location' }"
              :aria-checked="type === 'location'"
              @click="changerType('location')"
            >
              <ion-icon :icon="linkOutline" aria-hidden="true" />
              Location
            </button>
          </div>
        </section>

        <!-- Détails -->
        <section class="publish-card details-card">
          <CategorieSelect
            v-model="categorieId"
            :error="categorieErreur"
            @blur="validerCategorie"
          />

          <FormField
            id="titre"
            v-model="titre"
            label="Titre de l'annonce"
            placeholder="Ex : Villa F4 avec jardin à Ivandry"
            :error="titreErreur"
            @blur="validerTitre"
          />

          <div class="field">
            <label for="prix">Prix</label>
            <div class="price-input" :class="{ 'has-error': Boolean(prixErreur) }">
              <input
                id="prix"
                v-model="prix"
                type="number"
                inputmode="numeric"
                min="0"
                step="1"
                placeholder="Ex : 450 000 000"
                :aria-invalid="Boolean(prixErreur)"
                @input="sanitiserPrix"
                @blur="validerPrix"
              >
              <span class="price-suffix">Ar</span>
            </div>
            <p v-if="prixErreur" class="field-error">{{ prixErreur }}</p>
          </div>

          <div v-if="type === 'location'" class="field">
            <label for="periodicite">Fréquence</label>
            <div class="native-select-wrap" :class="{ 'has-error': Boolean(periodiciteErreur) }">
              <select
                id="periodicite"
                :value="periodicite ?? ''"
                :aria-invalid="Boolean(periodiciteErreur)"
                @change="changerPeriodicite(($event.target as HTMLSelectElement).value)"
                @blur="validerPeriodicite"
              >
                <option value="" disabled>Choisir une fréquence</option>
                <option v-for="p in PERIODICITES_IDS" :key="p" :value="p">
                  {{ PERIODICITES[p].libelle }}
                </option>
              </select>
              <ion-icon :icon="chevronDownOutline" aria-hidden="true" />
            </div>
            <p v-if="periodiciteErreur" class="field-error">{{ periodiciteErreur }}</p>
          </div>

          <div class="ville-wrap">
            <VilleSelect v-model="ville" :error="villeErreur" @blur="validerVille" />
          </div>

          <div class="field description-field">
            <div class="field-label">
              <label for="description">Description</label>
              <span class="description-count">{{ formaterNombre(description.length) }} / {{ formaterNombre(500) }}</span>
            </div>
            <textarea
              id="description"
              v-model="description"
              rows="5"
              maxlength="500"
              placeholder="Décrivez votre bien en détail (état, équipements, accès, disponibilité…)"
              :aria-invalid="Boolean(descriptionErreur)"
              @blur="validerDescription"
            />
            <p v-if="descriptionErreur" class="field-error">{{ descriptionErreur }}</p>
          </div>
        </section>

        <button
          type="button"
          class="publish-button"
          :disabled="envoi || !contactDisponible"
          @click="publier"
        >
          <ion-spinner v-if="envoi" name="crescent" />
          <template v-else>
            <ion-icon :icon="cloudUploadOutline" aria-hidden="true" />
            <span>{{ mode ? 'Enregistrer les modifications' : "Publier l'annonce" }}</span>
          </template>
        </button>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton,
  IonContent, IonIcon, IonActionSheet, IonSpinner, toastController,
} from '@ionic/vue'
import {
  add, cameraOutline, chevronDownOutline, closeOutline, cloudUploadOutline,
  imageOutline, linkOutline, pricetagOutline,
} from 'ionicons/icons'
import FormField from '@/components/FormField.vue'
import ErrorAlert from '@/components/ErrorAlert.vue'
import CategorieSelect from '@/components/CategorieSelect.vue'
import VilleSelect, { type VilleSelection } from '@/components/VilleSelect.vue'
import { usePhotoPicker } from '@/composables/usePhotoPicker'
import { PERIODICITES, PERIODICITES_IDS, type Periodicite } from '@/constants/periodicites'
import { creerAnnonce, modifierAnnonce, lireAnnonce, lireAnnonceCache } from '@/services/annonces'
import { estAnnulation, messageErreurClient } from '@/utils/errors'
import { formaterNombre } from '@/utils/nombres'
import { useAuthStore } from '@/stores/auth'
import type { Annonce, PhotoAnnonce } from '@/types/annonce'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const mode = Boolean(route.params.id)
const titre = ref('')
const description = ref('')
const categorieId = ref<string | null>(null)
const ville = ref<VilleSelection | null>(null)
const type = ref<'vente' | 'location'>('vente')
const prix = ref('')
const periodicite = ref<Periodicite | undefined>(undefined)
const erreur = ref('')
const titreErreur = ref('')
const descriptionErreur = ref('')
const prixErreur = ref('')
const periodiciteErreur = ref('')
const villeErreur = ref('')
const categorieErreur = ref('')
const envoi = ref(false)
const photoSheetOuvert = ref(false)

const picker = usePhotoPicker()
const photos = computed(() => picker.photos.value ?? [])
const contactDisponible = computed(() => {
  const email = auth.utilisateur?.email || auth.profil?.email
  const telephone = auth.profil?.telephone
  return Boolean(email || telephone)
})
const { ajouterDepuisCamera, ajouterDepuisGalerie, retirer } = picker

const retourHref = computed(() =>
  mode ? `/annonces/${String(route.params.id)}` : '/accueil',
)

const placeholders = computed(() =>
  Math.max(0, 3 - photos.value.length - (photos.value.length < 4 ? 1 : 0)),
)

onMounted(async () => {
  await auth.attendreSession()
  if (!contactDisponible.value) {
    erreur.value = 'Veuillez ajouter un email ou un numéro de téléphone dans votre profil avant de publier.'
  }
  if (!mode) return

  const id = String(route.params.id)
  const cache = lireAnnonceCache(id)
  if (cache) remplir(cache.annonce, cache.photos)

  try {
    const r = await lireAnnonce(id)
    remplir(r.annonce, r.photos)
  } catch (e) {
    erreur.value = messageErreurClient(e, 'Impossible de charger l’annonce')
  }
})

function remplir(annonce: Annonce, photosExistantes: PhotoAnnonce[]): void {
  titre.value = annonce.titre
  description.value = annonce.description
  categorieId.value = annonce.categorieId
  ville.value = { villeId: annonce.localisation.villeId, villeNom: annonce.localisation.villeNom }
  type.value = annonce.typeTransaction
  prix.value = String(annonce.prix)
  periodicite.value = annonce.periodicite
  picker.reinitialiser(photosExistantes)
}

function sanitiserPrix(event: Event): void {
  const cible = event.target as HTMLInputElement
  const valeur = cible.value.replace(/[^0-9]/g, '')
  prix.value = valeur
  cible.value = valeur
}

const photoSheetButtons = [
  {
    text: 'Importer une photo',
    icon: imageOutline,
    handler: async () => {
      photoSheetOuvert.value = false
      try {
        await ajouterDepuisGalerie()
      } catch (e) {
        if (!estAnnulation(e)) erreur.value = messageErreurClient(e, 'Impossible d’ouvrir la galerie')
      }
    },
  },
  {
    text: 'Prendre une photo',
    icon: cameraOutline,
    handler: async () => {
      photoSheetOuvert.value = false
      try {
        await ajouterDepuisCamera()
      } catch (e) {
        if (!estAnnulation(e)) erreur.value = messageErreurClient(e, 'Impossible d’ouvrir la caméra')
      }
    },
  },
]

function ouvrirChoixPhoto(): void {
  photoSheetOuvert.value = true
}

function changerType(valeur: 'vente' | 'location'): void {
  type.value = valeur
  if (valeur === 'vente') {
    periodicite.value = undefined
    periodiciteErreur.value = ''
  }
}

function changerPeriodicite(valeur: string): void {
  if (PERIODICITES_IDS.includes(valeur as Periodicite)) {
    periodicite.value = valeur as Periodicite
    periodiciteErreur.value = ''
  }
}

function validerTitre(): void {
  titreErreur.value = titre.value.trim().length < 3 ? 'Le titre doit contenir au moins 3 caractères.' : ''
}

function validerDescription(): void {
  descriptionErreur.value = description.value.trim().length < 10
    ? 'Décrivez davantage l’annonce (10 caractères minimum).'
    : ''
}

function validerPrix(): void {
  prixErreur.value = !prix.value || !/^\d+$/.test(prix.value) || Number(prix.value) <= 0
    ? 'Saisissez un prix entier positif.'
    : ''
}

function validerPeriodicite(): void {
  periodiciteErreur.value = type.value === 'location' && !periodicite.value
    ? 'Choisissez une périodicité.'
    : ''
}

function validerCategorie(): void {
  categorieErreur.value = categorieId.value ? '' : 'Sélectionnez une catégorie.'
}

function validerVille(): void {
  villeErreur.value = ville.value ? '' : 'Sélectionnez une ville.'
}

function effacer(): void {
  titre.value = ''
  description.value = ''
  categorieId.value = null
  ville.value = null
  type.value = 'vente'
  prix.value = ''
  periodicite.value = undefined
  erreur.value = ''
  titreErreur.value = ''
  descriptionErreur.value = ''
  prixErreur.value = ''
  periodiciteErreur.value = ''
  villeErreur.value = ''
  categorieErreur.value = ''
  picker.reinitialiser([])
}

async function defilerPremiereErreur(): Promise<void> {
  await nextTick()
  const cible = titreErreur.value ? '#titre'
    : descriptionErreur.value ? '#description'
      : villeErreur.value ? '.ville-control'
        : prixErreur.value ? '#prix'
          : periodiciteErreur.value ? '#periodicite'
            : !categorieId.value ? '.categorie-chips'
              : null

  if (!cible) return
  const element = document.querySelector<HTMLElement>(cible)
  element?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  window.setTimeout(() => element?.focus(), 350)
}

function valider(): boolean {
  titreErreur.value = ''
  descriptionErreur.value = ''
  prixErreur.value = ''
  periodiciteErreur.value = ''
  villeErreur.value = ''
  categorieErreur.value = ''
  erreur.value = ''

  if (!contactDisponible.value) {
    erreur.value = 'Veuillez ajouter un email ou un numéro de téléphone dans votre profil avant de publier.'
    return false
  }

  let valide = true
  if (titre.value.trim().length < 3) {
    titreErreur.value = 'Le titre doit contenir au moins 3 caractères.'
    valide = false
  }
  if (description.value.trim().length < 10) {
    descriptionErreur.value = 'Décrivez davantage l’annonce (10 caractères minimum).'
    valide = false
  }
  if (!prix.value || !/^\d+$/.test(prix.value) || Number(prix.value) <= 0) {
    prixErreur.value = 'Saisissez un prix entier positif.'
    valide = false
  }
  if (type.value === 'location' && !periodicite.value) {
    periodiciteErreur.value = 'Choisissez une périodicité.'
    valide = false
  }
  if (!ville.value) {
    villeErreur.value = 'Sélectionnez une ville.'
    valide = false
  }
  if (!categorieId.value) {
    categorieErreur.value = 'Sélectionnez une catégorie.'
    valide = false
  }
  return valide
}

async function publier() {
  if (!valider()) {
    await defilerPremiereErreur()
    return
  }
  if (!ville.value || !categorieId.value) return

  envoi.value = true
  try {
    const formulaire = {
      titre: titre.value.trim(),
      description: description.value.trim(),
      categorieId: categorieId.value,
      typeTransaction: type.value,
      prix: Number(prix.value),
      periodicite: type.value === 'location' ? periodicite.value : undefined,
      localisation: { villeId: ville.value.villeId, villeNom: ville.value.villeNom },
    } as const

    const id = mode
      ? String(route.params.id)
      : await creerAnnonce(formulaire, photos.value, picker.miniature.value ?? null)

    if (mode) await modifierAnnonce(id, formulaire, photos.value, picker.miniature.value ?? null)

    const toast = await toastController.create({
      message: mode ? 'Annonce modifiée' : 'Annonce créée',
      duration: 2200,
      position: 'top',
      cssClass: 'success-toast',
      icon: 'checkmark-circle-outline',
    })
    await toast.present()

    await router.replace(`/annonces/${id}`)
  } catch (e) {
    erreur.value = messageErreurClient(e, 'Impossible d’enregistrer l’annonce')
  } finally {
    envoi.value = false
  }
}
</script>

<style scoped>
.center-title {
  padding: 0 40px;
  color: var(--app-text);
  font-size: 18px;
  font-weight: 800;
  text-align: center;
}

.clear-button {
  --color: var(--app-primary);
  font-size: 13px;
  font-weight: 700;
  text-transform: none;
}

.publish-page {
  --background: var(--app-bg);
}

.publish-main {
  display: flex;
  flex-direction: column;
  gap: 14px;
  width: min(640px, 100%);
  margin: 0 auto;
  padding: 14px 16px calc(104px + env(safe-area-inset-bottom));
}

.publish-card {
  padding: 16px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-lg);
  background: var(--app-surface);
  box-shadow: var(--app-shadow-card);
}

/* Photos */
.card-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.card-heading h2 {
  margin: 0 0 3px;
  color: var(--app-text);
  font-size: 18px;
  font-weight: 800;
  letter-spacing: -0.025em;
}

.card-heading p {
  margin: 0;
  color: var(--app-text-secondary);
  font-size: 12px;
  font-weight: 500;
}

.photo-count {
  flex: 0 0 auto;
  min-height: 28px;
  padding: 0 11px;
  border-radius: var(--app-radius-pill);
  background: var(--app-primary-soft);
  color: var(--app-primary);
  font-size: 11px;
  font-weight: 800;
  line-height: 28px;
}

.photo-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 9px;
}

.photo-card,
.photo-placeholder,
.add-photo {
  position: relative;
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: var(--app-radius-md);
}

.photo-card {
  background: var(--app-field-background);
}

.photo-card img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-photo {
  position: absolute;
  top: 6px;
  right: 6px;
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: rgba(11, 28, 48, 0.62);
  color: #ffffff;
  cursor: pointer;
  backdrop-filter: blur(6px);
}

.remove-photo ion-icon {
  font-size: 16px;
}

.cover-badge {
  position: absolute;
  left: 6px;
  bottom: 6px;
  padding: 3px 7px;
  border-radius: var(--app-radius-pill);
  background: rgba(11, 28, 48, 0.62);
  color: #ffffff;
  font-size: 9px;
  font-weight: 700;
  backdrop-filter: blur(6px);
}

.photo-placeholder {
  display: grid;
  place-items: center;
  border: 1px solid var(--app-border);
  background: var(--app-surface-muted);
  color: var(--app-text-muted);
  font-size: 25px;
}

.add-photo {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 7px;
  border: 1.5px dashed var(--app-border-strong);
  background: var(--app-surface-muted);
  color: var(--app-text-secondary);
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: background 160ms ease, border-color 160ms ease, transform 150ms ease;
}

.add-photo:active {
  transform: scale(0.98);
  background: var(--app-primary-soft);
}

.add-photo:focus-visible {
  outline: 3px solid var(--app-primary);
  outline-offset: 2px;
}

.add-photo-icon {
  position: relative;
  display: grid;
  place-items: center;
  color: var(--app-primary);
  font-size: 27px;
}

.add-plus {
  position: absolute;
  top: -3px;
  right: -7px;
  font-size: 14px;
}

/* Type */
.block-label {
  margin: 0 0 10px;
  color: var(--app-text);
  font-size: 14px;
  font-weight: 700;
}

.type-toggle {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  padding: 4px;
  border-radius: var(--app-radius-md);
  background: var(--app-surface-muted);
}

.type-option {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 48px;
  padding: 0 10px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--app-text-secondary);
  font-family: inherit;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: background 180ms ease, color 180ms ease, box-shadow 180ms ease;
}

.type-option ion-icon {
  font-size: 18px;
}

.type-option--active {
  background: var(--app-primary);
  color: #ffffff;
  box-shadow: 0 6px 16px rgba(30, 58, 138, 0.22);
}

.ion-palette-dark .type-option--active {
  color: #0b1c30;
  box-shadow: none;
}

/* Détails */
.details-card :deep(.categorie-field) {
  margin-bottom: 18px;
}

.details-card :deep(.categorie-chips .chip) {
  min-height: 38px;
}

.field {
  margin-bottom: 16px;
}

.field > label {
  display: block;
  margin-bottom: 7px;
  color: var(--app-text);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.description-count {
  color: var(--app-text-muted);
  font-size: 11px;
  font-weight: 600;
}

.price-input {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 52px;
  padding: 0 10px 0 14px;
  border: 1px solid var(--app-field-border);
  border-radius: var(--app-radius);
  background: var(--app-field-background);
  box-sizing: border-box;
}

.price-input:focus-within {
  border-color: var(--app-primary);
  background: var(--app-surface);
  box-shadow: var(--app-field-focus-shadow);
}

.price-input.has-error {
  border-color: var(--app-danger);
  background: var(--app-danger-surface);
}

.price-input input {
  flex: 1;
  min-width: 0;
  height: 50px;
  padding: 0;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--app-text);
  font-family: inherit;
  font-size: 16px;
  font-weight: 600;
}

.price-input input::placeholder {
  color: var(--app-text-muted);
  font-weight: 500;
}

.price-input input::-webkit-outer-spin-button,
.price-input input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.price-suffix {
  flex: 0 0 auto;
  min-height: 30px;
  padding: 0 12px;
  border-radius: var(--app-radius-pill);
  background: var(--app-accent-soft);
  color: var(--app-accent-strong);
  font-size: 12px;
  font-weight: 800;
  line-height: 30px;
}

.native-select-wrap {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 52px;
  border: 1px solid var(--app-field-border);
  border-radius: var(--app-radius);
  background: var(--app-field-background);
}

.native-select-wrap:focus-within {
  border-color: var(--app-primary);
  background: var(--app-surface);
  box-shadow: var(--app-field-focus-shadow);
}

.native-select-wrap.has-error {
  border-color: var(--app-danger);
  background: var(--app-danger-surface);
}

.native-select-wrap select {
  flex: 1;
  min-width: 0;
  height: 50px;
  padding: 0 40px 0 14px;
  border: 0;
  outline: none;
  appearance: none;
  background: transparent;
  color: var(--app-text);
  font-family: inherit;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
}

.native-select-wrap ion-icon {
  position: absolute;
  right: 14px;
  color: var(--app-text-muted);
  font-size: 16px;
  pointer-events: none;
}

.ville-wrap {
  margin-bottom: 16px;
}

.description-field textarea {
  display: block;
  width: 100%;
  min-height: 128px;
  padding: 14px;
  border: 1px solid var(--app-field-border);
  border-radius: var(--app-radius);
  background: var(--app-field-background);
  color: var(--app-text);
  font-family: inherit;
  font-size: 14px;
  line-height: 1.6;
  resize: vertical;
  box-sizing: border-box;
}

.description-field textarea::placeholder {
  color: var(--app-text-muted);
}

.description-field textarea:focus {
  outline: none;
  border-color: var(--app-primary);
  background: var(--app-surface);
  box-shadow: var(--app-field-focus-shadow);
}

.description-field textarea[aria-invalid='true'] {
  border-color: var(--app-danger);
  background: var(--app-danger-surface);
}

/* Bouton publier */
.publish-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  width: 100%;
  min-height: 56px;
  margin-top: 4px;
  border: 0;
  border-radius: var(--app-radius-md);
  background: var(--app-primary);
  color: #ffffff;
  font-family: inherit;
  font-size: 16px;
  font-weight: 800;
  box-shadow: 0 10px 24px rgba(30, 58, 138, 0.22);
  cursor: pointer;
  transition: transform 150ms ease, background 160ms ease;
}

.publish-button:active {
  transform: scale(0.985);
}

.publish-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.publish-button ion-icon {
  font-size: 22px;
}

.publish-button ion-spinner {
  width: 23px;
  height: 23px;
}

.ion-palette-dark .publish-button {
  color: #0b1c30;
  box-shadow: none;
}

@media (min-width: 620px) {
  .photo-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>
