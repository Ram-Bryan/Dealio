<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar class="publish-toolbar">
        <div class="publish-header-inner">
          <button type="button" class="app-icon-button back-button" aria-label="Retour" @click="router.back()">
            <ion-icon :icon="arrowBackOutline" />
          </button>
          <h1 class="publish-title">{{ mode ? "Modifier l'annonce" : 'Publier une annonce' }}</h1>
          <span class="header-spacer" aria-hidden="true" />
        </div>
      </ion-toolbar>
    </ion-header>

    <ion-content class="publish-content">
      <main class="publish-form">
        <ErrorAlert :message="erreur" />

        <!-- PHOTOS -->
        <section class="form-card">
          <header class="card-head">
            <div>
              <h2>Photos de l'annonce</h2>
              <p>Ajoutez jusqu'à 4 photos claires</p>
            </div>
            <span class="photo-count">{{ photos.length }} / 4</span>
          </header>

          <div class="photo-grid">
            <div v-for="photo in photos" :key="photo.ordre" class="photo-card">
              <img :src="photo.donnees" alt="Photo de l'annonce">
              <button type="button" class="remove-photo" aria-label="Retirer la photo" @click="retirer(photo.ordre)">
                <ion-icon :icon="closeOutline" />
              </button>
              <span v-if="photo.ordre === 0" class="cover-tag">Principale</span>
            </div>
            <button v-if="photos.length < 4" type="button" class="add-photo" @click="ouvrirChoixPhoto">
              <ion-icon :icon="cameraOutline" />
              <span>Ajouter</span>
            </button>
          </div>

          <ion-action-sheet
            :is-open="photoSheetOuvert"
            header="Ajouter une photo"
            :buttons="photoSheetButtons"
            @did-dismiss="photoSheetOuvert = false"
          />
        </section>

        <!-- TYPE -->
        <section class="form-card">
          <label class="card-label">Type d'annonce</label>
          <ion-segment v-model="type" class="type-segment">
            <ion-segment-button value="vente">
              <ion-icon :icon="pricetagOutline" />
              <ion-label>Vente</ion-label>
            </ion-segment-button>
            <ion-segment-button value="location">
              <ion-icon :icon="keyOutline" />
              <ion-label>Location</ion-label>
            </ion-segment-button>
          </ion-segment>
        </section>

        <!-- DÉTAILS + LOCALISATION -->
        <section class="form-card">
          <header class="card-head">
            <div>
              <h2>Détails & localisation</h2>
              <p>Ces informations aident les acheteurs à vous trouver.</p>
            </div>
          </header>

          <CategorieSelect v-model="categorieId" />

          <FormField
            id="titre"
            v-model="titre"
            label="Titre de l'annonce"
            placeholder="Ex. Appartement 2 pièces au centre-ville"
            :error="titreErreur"
            @blur="validerTitre"
          />

          <div class="field">
            <label for="description">Description</label>
            <ion-textarea
              id="description"
              v-model="description"
              :rows="4"
              placeholder="Décrivez l'état, les équipements, les avantages..."
              :counter="true"
              :maxlength="1000"
              :class="{ 'has-error': Boolean(descriptionErreur) }"
              @ion-blur="validerDescription"
            />
            <p v-if="descriptionErreur" class="field-error">{{ descriptionErreur }}</p>
          </div>

          <CategorieSelect v-model="categorieId" :error="categorieErreur" @blur="validerCategorie" />
          <VilleSelect v-model="ville" :error="villeErreur" @blur="validerVille" />
        </section>

        <hr class="divider">

        <!-- TYPE & PRIX -->
        <section class="form-section">
          <header class="section-header"><h2>Type & prix</h2></header>

          <ion-segment v-model="type" class="type-segment">
            <ion-segment-button value="vente"><ion-label>Vente</ion-label></ion-segment-button>
            <ion-segment-button value="location"><ion-label>Location</ion-label></ion-segment-button>
          </ion-segment>

          <div class="field">
            <div v-if="type === 'location'" class="location-price-row">
              <div class="price-field">
                <div class="price-input" :class="{ 'has-error': Boolean(prixErreur) }">
                  <input id="prix" v-model="prix" type="number" inputmode="numeric" min="0" step="1" placeholder="0" @input="sanitiserPrix" @blur="validerPrix">
                  <span class="suffix">Ar</span>
                </div>
              </div>

              <div class="frequency-field">
                <div class="select-wrap" :class="{ 'has-error': Boolean(periodiciteErreur) }">
                  <ion-select
                    id="periodicite"
                    :value="periodicite"
                    interface="action-sheet"
                    placeholder="Fréquence"
                    class="frequency-select"
                    @ion-change="changerPeriodicite($event.detail.value)"
                    @ion-blur="validerPeriodicite"
                  >
                    <ion-select-option v-for="p in PERIODICITES_IDS" :key="p" :value="p">
                      {{ PERIODICITES[p].libelle }}
                    </ion-select-option>
                  </ion-select>
                  <ion-icon :icon="chevronDownOutline" class="select-chevron" />
                </div>
              </div>
            </div>

            <div v-else>
              <label for="prix">Prix</label>
              <div class="price-input" :class="{ 'has-error': Boolean(prixErreur) }">
                <input id="prix" v-model="prix" type="number" inputmode="numeric" min="0" step="1" placeholder="0" @input="sanitiserPrix" @blur="validerPrix">
                <span class="suffix">Ar</span>
              </div>
            </div>

            <p v-if="prixErreur" class="field-error">{{ prixErreur }}</p>
            <p v-if="periodiciteErreur" class="field-error">{{ periodiciteErreur }}</p>
          </div>

          <VilleSelect v-model="ville" />
          <p v-if="villeErreur" class="field-error">{{ villeErreur }}</p>

          <div class="field">
            <div class="label-row">
              <label for="description">Description</label>
              <span class="char-count">{{ description.length }} / 1000</span>
            </div>
            <ion-textarea
              id="description"
              v-model="description"
              :rows="4"
              placeholder="Décrivez l'état, les équipements, les avantages..."
              :counter="false"
              :maxlength="1000"
              :class="{ 'has-error': Boolean(descriptionErreur) }"
            />
            <p v-if="descriptionErreur" class="field-error">{{ descriptionErreur }}</p>
          </div>
        </section>

        <!-- SOUMISSION -->
        <div class="submit-zone">
          <PrimaryButton
            class="submit-button"
            :label="mode ? 'Enregistrer les modifications' : 'Publier l’annonce'"
            :loading="envoi"
            :disabled="envoi || !contactDisponible"
            @click="publier"
          />
          <p class="submit-note">Vous pourrez modifier votre annonce à tout moment.</p>
        </div>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  IonPage, IonHeader, IonToolbar, IonContent, IonIcon, IonTextarea, IonActionSheet,
  IonSegment, IonSegmentButton, IonLabel, IonSelect, IonSelectOption, toastController,
} from '@ionic/vue'
import {
  arrowBackOutline, cameraOutline, closeOutline, chevronDownOutline,
  documentTextOutline, imageOutline, keyOutline, pricetagOutline,
} from 'ionicons/icons'
import FormField from '@/components/FormField.vue'
import PrimaryButton from '@/components/PrimaryButton.vue'
import ErrorAlert from '@/components/ErrorAlert.vue'
import CategorieSelect from '@/components/CategorieSelect.vue'
import VilleSelect, { type VilleSelection } from '@/components/VilleSelect.vue'
import { usePhotoPicker } from '@/composables/usePhotoPicker'
import { PERIODICITES, PERIODICITES_IDS, type Periodicite } from '@/constants/periodicites'
import { creerAnnonce, modifierAnnonce, lireAnnonce, lireAnnonceCache } from '@/services/annonces'
import { estAnnulation, messageErreurClient } from '@/utils/errors'
import { useAuthStore } from '@/stores/auth'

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

onMounted(async () => {
  await auth.attendreSession()
  if (!contactDisponible.value) {
    erreur.value = 'Veuillez ajouter un email ou un numéro de téléphone dans votre profil avant de publier.'
  }
  if (!mode) return

  const id = String(route.params.id)
  const cache = lireAnnonceCache(id)
  if (cache) {
    titre.value = cache.annonce.titre
    description.value = cache.annonce.description
    categorieId.value = cache.annonce.categorieId
    ville.value = { villeId: cache.annonce.localisation.villeId, villeNom: cache.annonce.localisation.villeNom }
    type.value = cache.annonce.typeTransaction
    prix.value = String(cache.annonce.prix)
    periodicite.value = cache.annonce.periodicite
    picker.reinitialiser(cache.photos)
  }

  try {
    const r = await lireAnnonce(id)
    titre.value = r.annonce.titre
    description.value = r.annonce.description
    categorieId.value = r.annonce.categorieId
    ville.value = { villeId: r.annonce.localisation.villeId, villeNom: r.annonce.localisation.villeNom }
    type.value = r.annonce.typeTransaction
    prix.value = String(r.annonce.prix)
    periodicite.value = r.annonce.periodicite
    picker.reinitialiser(r.photos)
  } catch (e) {
    erreur.value = messageErreurClient(e, 'Impossible de charger l’annonce')
  }
})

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

function changerPeriodicite(valeur: unknown): void {
  if (typeof valeur === 'string' && PERIODICITES_IDS.includes(valeur as Periodicite)) {
    periodicite.value = valeur as Periodicite
  }
}

function validerTitre(): void {
  titreErreur.value = titre.value.trim().length < 3 ? 'Le titre doit contenir au moins 3 caractères.' : ''
}

function validerDescription(): void {
  descriptionErreur.value = description.value.trim().length < 10 ? 'Décrivez davantage l’annonce (10 caractères minimum).' : ''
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

async function defilerPremiereErreur(): Promise<void> {
  await nextTick()
  const cible = titreErreur.value ? '#titre'
    : descriptionErreur.value ? '#description'
      : villeErreur.value ? '.ville-control'
        : prixErreur.value ? '#prix'
          : periodiciteErreur.value ? '#periodicite'
            : !categorieId.value ? '.categorie-select-wrap'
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
    if (!contactDisponible.value) {
      erreur.value = 'Veuillez ajouter un email ou un numéro de téléphone dans votre profil avant de publier.'
      return
    }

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
/* ---------- Header ---------- */
.publish-toolbar {
  --min-height: 0;
  --padding-start: 0;
  --padding-end: 0;
  --padding-top: env(safe-area-inset-top);
  --padding-bottom: 0;
  --background: rgba(248, 249, 255, 0.96);
  --border-width: 0;
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  box-shadow: 0 1px 0 rgba(197, 197, 211, 0.28);
}

.ion-palette-dark .publish-toolbar {
  --background: rgba(11, 28, 48, 0.96);
}

.publish-header-inner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  max-width: 720px;
  margin: 0 auto;
}

.back-button {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  background: transparent;
}

.back-button ion-icon {
  font-size: 22px;
}

.publish-title {
  flex: 1;
  margin: 0;
  text-align: center;
  font-size: 17px;
  font-weight: 700;
  line-height: 22px;
  letter-spacing: -0.02em;
  color: var(--ion-text-color);
}

.header-spacer {
  width: 38px;
  flex-shrink: 0;
}

/* ---------- Layout ---------- */
.publish-content {
  --background: var(--ion-background-color);
}

.publish-form {
  width: min(720px, 100%);
  margin: 0 auto;
  padding: 16px 16px calc(40px + env(safe-area-inset-bottom));
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* ---------- Cartes ---------- */
.form-card {
  background: var(--app-surface);
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius);
  padding: 16px;
  box-shadow: var(--app-shadow);
}

.card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.card-head h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--ion-text-color);
}

.card-head p {
  margin: 3px 0 0;
  font-size: 12px;
  line-height: 17px;
  color: var(--app-text-muted);
}

.card-label {
  display: block;
  margin-bottom: 10px;
  font-size: 13px;
  font-weight: 700;
  color: var(--ion-text-color);
}

.photo-count {
  flex-shrink: 0;
  padding: 5px 11px;
  border-radius: var(--app-radius-pill);
  background: var(--app-primary-soft);
  color: var(--app-primary);
  font-size: 11px;
  font-weight: 700;
}

/* ---------- Photos ---------- */
.photo-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.photo-card,
.add-photo {
  position: relative;
  aspect-ratio: 1;
  border-radius: var(--app-radius-sm);
  overflow: hidden;
}

.photo-card {
  background: var(--app-surface-low);
  border: 1px solid var(--app-border);
}

.photo-card img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.remove-photo {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 26px;
  height: 26px;
  border: 0;
  border-radius: 50%;
  background: rgba(11, 28, 48, 0.62);
  color: #ffffff;
  display: grid;
  place-items: center;
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}

.remove-photo ion-icon {
  font-size: 15px;
}

.cover-tag {
  position: absolute;
  left: 6px;
  bottom: 6px;
  padding: 3px 8px;
  border-radius: var(--app-radius-pill);
  background: rgba(255, 255, 255, 0.92);
  color: var(--app-primary);
  font-size: 10px;
  font-weight: 700;
  backdrop-filter: blur(6px);
}

.add-photo {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  border: 2px dashed rgba(var(--ion-color-primary-rgb), 0.35);
  background: var(--app-surface-low);
  color: var(--app-primary-container);
  font-family: var(--ion-font-family);
  font-size: 11px;
  font-weight: 700;
  transition: background-color 150ms ease, transform 120ms ease;
}

.ion-palette-dark .add-photo {
  color: var(--app-primary);
}

.add-photo:active {
  transform: scale(0.96);
  background: var(--app-surface-container);
}

.add-photo ion-icon {
  font-size: 24px;
}

/* ---------- Type ---------- */
.type-segment {
  --background: var(--app-surface-low);
  height: 50px;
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
  min-height: 42px;
  margin: 0;
  font-size: 14px;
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

.type-segment ion-icon {
  font-size: 17px;
  margin-right: 6px;
}

/* ---------- Champs ---------- */
.field {
  margin-bottom: 14px;
}

.field label {
  display: block;
  margin-bottom: 7px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.01em;
  color: var(--ion-text-color);
}

.label-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 7px;
}

.label-row label {
  margin: 0;
}

.char-count {
  font-size: 11px;
  font-weight: 600;
  color: var(--app-text-muted);
}

.field-error {
  margin: 6px 0 0;
  font-size: 12px;
  color: var(--ion-color-danger);
}

::placeholder {
  color: var(--app-text-muted);
  opacity: 0.8;
}

/* Textarea Ionic */
ion-textarea {
  --background: var(--app-field-background);
  --padding-start: 14px;
  --padding-end: 14px;
  --padding-top: 12px;
  --padding-bottom: 12px;
  --border-radius: var(--app-radius-sm);
  --border-width: 0;
  --highlight-height: 0;
  border-radius: var(--app-radius-sm);
  border: 1.5px solid var(--app-field-border);
  box-sizing: border-box;
  transition: background-color 200ms ease, border-color 200ms ease, box-shadow 200ms ease;
}

ion-textarea:focus-within {
  --background: var(--app-field-background-hover);
  border-color: var(--ion-color-primary);
  box-shadow: var(--app-field-focus-shadow);
}

ion-textarea.has-error {
  --background: var(--app-error-soft);
  border-color: var(--ion-color-danger);
}

/* ---------- Prix & Fréquence ---------- */
.location-price-row {
  display: grid;
  grid-template-columns: minmax(130px, 1.1fr) minmax(130px, 0.9fr);
  gap: 10px;
}

.frequency-field,
.price-field {
  min-width: 0;
}

.select-wrap {
  position: relative;
  height: 50px;
  border-radius: var(--app-radius-sm);
  background: var(--app-field-background);
  border: 1.5px solid var(--app-field-border);
  box-sizing: border-box;
  transition: background-color 200ms ease, border-color 200ms ease, box-shadow 200ms ease;
  display: flex;
  align-items: center;
}

.select-wrap:focus-within {
  background: var(--app-field-background-hover);
  border-color: var(--ion-color-primary);
  box-shadow: var(--app-field-focus-shadow);
}

.select-wrap.has-error {
  background: var(--app-error-soft);
  border-color: var(--ion-color-danger);
}

.select-wrap ion-select {
  width: 100%;
  height: 100%;
  --padding-start: 14px;
  --padding-end: 38px;
  --border-width: 0;
  --highlight-height: 0;
  --placeholder-color: var(--app-text-muted);
  --placeholder-opacity: 0.8;
  min-height: 100%;
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--ion-text-color);
}

.select-wrap ion-select::part(icon) {
  display: none;
}

.select-wrap ion-select::part(text) {
  font-weight: 600;
  color: var(--ion-text-color);
}

.select-chevron {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 16px;
  color: var(--app-text-muted);
  pointer-events: none;
}

/* ---------- Prix ---------- */
.price-input {
  display: flex;
  align-items: center;
  background: var(--app-field-background);
  border: 1.5px solid var(--app-field-border);
  box-sizing: border-box;
  border-radius: var(--app-radius-sm);
  padding: 0 8px 0 14px;
  height: 50px;
  transition: background-color 200ms ease, border-color 200ms ease, box-shadow 200ms ease;
}

.price-input:focus-within {
  background: var(--app-field-background-hover);
  border-color: var(--ion-color-primary);
  box-shadow: var(--app-field-focus-shadow);
}

.price-input input {
  flex: 1;
  border: 0;
  outline: 0;
  background: transparent;
  font-family: var(--ion-font-family);
  font-size: 16px;
  font-weight: 600;
  color: var(--ion-text-color);
  min-width: 0;
}

.price-input .suffix {
  padding: 5px 9px;
  border-radius: var(--app-radius-xs);
  background: var(--app-primary-soft);
  color: var(--app-primary);
  font-size: 12px;
  font-weight: 700;
}

.price-input.has-error {
  background: var(--app-error-soft);
  border-color: var(--ion-color-danger);
}

/* ---------- Soumission ---------- */
.submit-zone {
  padding-top: 4px;
}

.submit-button {
  display: block;
  width: 100%;
}

.submit-note {
  margin: 2px 0 0;
  text-align: center;
  font-size: 12px;
  color: var(--app-text-muted);
}

/* ---------- Responsive ---------- */
@media (min-width: 700px) {
  .photo-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}
</style>
