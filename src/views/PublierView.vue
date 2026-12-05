<template>
  <ion-page>
    <ion-header class="publish-header">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/accueil" text="" />
        </ion-buttons>
        <ion-title>{{ mode ? 'Modifier' : 'Nouvelle annonce' }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="publish-content">
      <!-- ═════════ STEPPER M3 ═════════ -->
      <div class="stepper">
        <div class="stepper__track">
          <div
            class="stepper__progress"
            :style="{ width: `${((step - 1) / 2) * 100}%` }"
          />
        </div>
        <div class="stepper__steps">
          <button
            v-for="(etape, index) in etapes"
            :key="etape.num"
            type="button"
            class="stepper__step"
            :class="{
              'stepper__step--active': step === index + 1,
              'stepper__step--done': step > index + 1,
            }"
            :aria-current="step === index + 1 ? 'step' : undefined"
            @click="allerEtape(index + 1)"
          >
            <span class="stepper__dot">
              <ion-icon
                v-if="step > index + 1"
                :icon="checkmarkOutline"
                class="stepper__check"
              />
              <span v-else>{{ index + 1 }}</span>
            </span>
            <span class="stepper__label">{{ etape.label }}</span>
          </button>
        </div>
      </div>

      <!-- ═════════ FORMULAIRE ═════════ -->
      <main class="publish-main">
        <ErrorMessage :message="erreur" />

        <Transition name="step-slide" mode="out-in">
          <!-- ═══════════ ÉTAPE 1 : DÉTAILS ═══════════ -->
          <section v-if="step === 1" key="etape-1" class="publish-section">
            <header class="publish-section__header">
              <h2 class="publish-section__title">Détails</h2>
              <p class="publish-section__subtitle">Décrivez votre annonce</p>
            </header>

            <FormField
              id="titre"
              v-model="titre"
              label="Titre"
              placeholder="Ex. Appartement 2 pièces au centre-ville"
              :error="titreErreur"
              @blur="validerTitre"
            />

            <div class="field">
              <label for="description" class="field-label-custom">Description</label>
              <div class="textarea-wrap" :class="{ 'textarea-wrap--error': Boolean(descriptionErreur) }">
                <ion-textarea
                  id="description"
                  v-model="description"
                  :rows="5"
                  placeholder="Décrivez l'état, les équipements, les avantages..."
                  :counter="true"
                  :maxlength="1000"
                  @ion-blur="validerDescription"
                />
              </div>
              <p v-if="descriptionErreur" class="field-error-custom">{{ descriptionErreur }}</p>
            </div>

            <CategorieSelect v-model="categorieId" :error="categorieErreur" @blur="validerCategorie" />
            <VilleSelect v-model="ville" :error="villeErreur" @blur="validerVille" />
          </section>

          <!-- ═══════════ ÉTAPE 2 : TYPE & PRIX ═══════════ -->
          <section v-else-if="step === 2" key="etape-2" class="publish-section">
            <header class="publish-section__header">
              <h2 class="publish-section__title">Type & prix</h2>
              <p class="publish-section__subtitle">Comment souhaitez-vous publier ?</p>
            </header>

            <div class="segmented">
              <button
                type="button"
                class="segmented__btn"
                :class="{ 'segmented__btn--active': type === 'vente' }"
                @click="type = 'vente'"
              >
                Vente
              </button>
              <button
                type="button"
                class="segmented__btn"
                :class="{ 'segmented__btn--active': type === 'location' }"
                @click="type = 'location'"
              >
                Location
              </button>
            </div>

            <div class="field">
              <label for="prix" class="field-label-custom">Prix</label>
              <div class="price-input" :class="{ 'price-input--error': Boolean(prixErreur) }">
                <input
                  id="prix"
                  v-model="prix"
                  type="number"
                  inputmode="numeric"
                  min="0"
                  step="1"
                  placeholder="0"
                  @input="sanitiserPrix"
                  @blur="validerPrix"
                />
                <span class="price-input__suffix">Ar</span>
              </div>
              <p v-if="prixErreur" class="field-error-custom">{{ prixErreur }}</p>
            </div>

            <div v-if="type === 'location'" class="field">
              <label for="periodicite" class="field-label-custom">Fréquence</label>
              <div class="select-wrap" :class="{ 'select-wrap--error': Boolean(periodiciteErreur) }">
                <ion-select
                  id="periodicite"
                  :value="periodicite"
                  interface="action-sheet"
                  placeholder="Choisir une fréquence"
                  class="select-input"
                  ok-text="Choisir"
                  @ion-change="changerPeriodicite($event.detail.value)"
                  @ion-blur="validerPeriodicite"
                >
                  <ion-select-option v-for="p in PERIODICITES_IDS" :key="p" :value="p">
                    {{ PERIODICITES[p].libelle }}
                  </ion-select-option>
                </ion-select>
                <ion-icon :icon="chevronDownOutline" class="select-chevron" />
              </div>
              <p v-if="periodiciteErreur" class="field-error-custom">{{ periodiciteErreur }}</p>
            </div>
          </section>

          <!-- ═══════════ ÉTAPE 3 : PHOTOS ═══════════ -->
          <section v-else key="etape-3" class="publish-section">
            <header class="publish-section__header">
              <h2 class="publish-section__title">Photos</h2>
              <p class="publish-section__subtitle">{{ photos.length }}/4 • La première sera la couverture</p>
            </header>

            <div class="photo-grid">
              <div
                v-for="(photo, index) in photos"
                :key="photo.ordre"
                class="photo-card"
                :class="{ 'photo-card--cover': index === 0 }"
              >
                <img :src="photo.donnees" alt="Photo de l'annonce" />
                <button
                  type="button"
                  class="photo-card__remove"
                  aria-label="Retirer la photo"
                  @click="retirer(photo.ordre)"
                >
                  <ion-icon :icon="closeOutline" />
                </button>
                <span v-if="index === 0" class="photo-card__badge">Couverture</span>
              </div>

              <button
                v-if="photos.length < 4"
                type="button"
                class="photo-add"
                @click="ouvrirChoixPhoto"
              >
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
        </Transition>
      </main>

      <!-- ═════════ FOOTER STICKY ═════════ -->
      <footer class="publish-footer">
        <button
          v-if="step > 1"
          type="button"
          class="publish-back"
          @click="precedent"
        >
          Précédent
        </button>

        <PrimaryButton
          v-if="step < 3"
          :label="'Continuer'"
          size="lg"
          class="publish-next"
          :icon="arrowForwardOutline"
          @click="suivant"
        />

        <PrimaryButton
          v-else
          :label="mode ? 'Enregistrer' : 'Publier'"
          size="lg"
          class="publish-next"
          :loading="envoi"
          :disabled="envoi || !contactDisponible"
          @click="publier"
        />
      </footer>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton,
  IonContent, IonIcon, IonTextarea, IonActionSheet,
  IonSelect, IonSelectOption, toastController,
} from '@ionic/vue'
import {
  cameraOutline,
  closeOutline,
  chevronDownOutline,
  imageOutline,
  checkmarkOutline,
  arrowForwardOutline,
} from 'ionicons/icons'
import FormField from '@/components/FormField.vue'
import PrimaryButton from '@/components/PrimaryButton.vue'
import ErrorMessage from '@/components/ErrorMessage.vue'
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

// Stepper
const step = ref(1)
const etapes = [
  { num: 1, label: 'Détails' },
  { num: 2, label: 'Prix' },
  { num: 3, label: 'Photos' },
]

// Form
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
    erreur.value = messageErreurClient(e, 'Impossible de charger l\'annonce')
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
        if (!estAnnulation(e)) erreur.value = messageErreurClient(e, 'Impossible d\'ouvrir la galerie')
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
        if (!estAnnulation(e)) erreur.value = messageErreurClient(e, 'Impossible d\'ouvrir la caméra')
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
  descriptionErreur.value = description.value.trim().length < 10 ? 'Décrivez davantage l\'annonce (10 caractères minimum).' : ''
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

/* ═════════ STEPPER LOGIC ═════════ */

function validerEtape1(): boolean {
  validerTitre()
  validerDescription()
  validerCategorie()
  validerVille()
  return !titreErreur.value && !descriptionErreur.value && !categorieErreur.value && !villeErreur.value
}

function validerEtape2(): boolean {
  validerPrix()
  validerPeriodicite()
  return !prixErreur.value && !periodiciteErreur.value
}

async function suivant() {
  if (step.value === 1 && !validerEtape1()) {
    await defilerPremiereErreur()
    return
  }
  if (step.value === 2 && !validerEtape2()) {
    await defilerPremiereErreur()
    return
  }
  if (step.value < 3) {
    step.value++
    await nextTick()
    document.querySelector('ion-content')?.scrollToTop(200)
  }
}

async function precedent() {
  if (step.value > 1) {
    step.value--
    await nextTick()
    document.querySelector('ion-content')?.scrollToTop(200)
  }
}

function allerEtape(num: number) {
  if (num < step.value) {
    step.value = num
    return
  }
  // Empêche de sauter en avant sans validation
  if (num === step.value + 1) void suivant()
}

async function defilerPremiereErreur(): Promise<void> {
  await nextTick()
  const cible = titreErreur.value ? '#titre'
    : descriptionErreur.value ? '#description'
      : categorieErreur.value ? '.cat-box'
        : villeErreur.value ? '.ville__box'
          : prixErreur.value ? '#prix'
            : periodiciteErreur.value ? '#periodicite'
              : null

  if (!cible) return
  const element = document.querySelector<HTMLElement>(cible)
  element?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  window.setTimeout(() => element?.focus(), 350)
}

/* ═════════ PUBLICATION ═════════ */

function valider(): boolean {
  const v1 = validerEtape1()
  const v2 = validerEtape2()
  return v1 && v2
}

async function publier() {
  if (!valider()) {
    step.value = !titreErreur.value && !descriptionErreur.value ? 2 : 1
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
    erreur.value = messageErreurClient(e, 'Impossible d\'enregistrer l\'annonce')
  } finally {
    envoi.value = false
  }
}
</script>

<style scoped>
/* ═════════════════════════════════════════════════════════════════════════
   PAGE
   ═════════════════════════════════════════════════════════════════════════ */

.publish-content {
  --background: var(--md-surface);
}

.publish-header ion-toolbar {
  --background: var(--md-surface-container-lowest);
  --border-width: 0 0 1px 0;
  --border-color: var(--md-outline-variant);
}

/* ═════════════════════════════════════════════════════════════════════════
   STEPPER M3
   ═════════════════════════════════════════════════════════════════════════ */

.stepper {
  padding: 20px 20px 0;
  max-width: 640px;
  margin: 0 auto;
}

.stepper__track {
  position: relative;
  height: 2px;
  background: var(--md-outline-variant);
  border-radius: 2px;
  margin: 0 24px 16px;
  overflow: hidden;
}

.stepper__progress {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  background: var(--md-primary);
  border-radius: 2px;
  transition: width var(--duration-emphasized) var(--ease-emphasized);
}

.stepper__steps {
  display: flex;
  justify-content: space-between;
  gap: 4px;
}

.stepper__step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  flex: 1;
  padding: 4px;
  border: 0;
  background: transparent;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: opacity var(--duration-short) var(--ease-standard);
}

.stepper__dot {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--md-surface-container);
  color: var(--md-on-surface-variant);
  font: var(--typescale-label-md);
  font-weight: 600;
  border: 2px solid transparent;
  transition:
    background var(--duration-medium) var(--ease-emphasized),
    color var(--duration-medium) var(--ease-emphasized),
    border-color var(--duration-medium) var(--ease-emphasized),
    transform var(--duration-medium) var(--ease-emphasized);
}

.stepper__step--active .stepper__dot {
  background: var(--md-primary);
  color: var(--md-on-primary);
  border-color: var(--md-primary);
  transform: scale(1.08);
  box-shadow: 0 4px 12px rgba(30, 58, 138, 0.25);
}

.stepper__step--done .stepper__dot {
  background: var(--md-secondary-container);
  color: var(--md-on-secondary-container);
  border-color: var(--md-secondary-container);
}

.stepper__check {
  font-size: 18px;
  animation: m3-scale-in var(--duration-medium) var(--ease-emphasized);
}

.stepper__label {
  font: var(--typescale-label-sm);
  font-weight: 500;
  color: var(--md-on-surface-variant);
  transition: color var(--duration-short) var(--ease-standard);
}
.stepper__step--active .stepper__label {
  color: var(--md-primary);
  font-weight: 600;
}
.stepper__step--done .stepper__label {
  color: var(--md-on-surface);
}

/* ═════════════════════════════════════════════════════════════════════════
   MAIN
   ═════════════════════════════════════════════════════════════════════════ */

.publish-main {
  width: min(640px, 100%);
  margin: 0 auto;
  padding: 16px 20px calc(120px + env(safe-area-inset-bottom));
}

.publish-section {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.publish-section__header {
  margin-bottom: 16px;
}

.publish-section__title {
  margin: 0 0 2px;
  font: var(--typescale-title-lg);
  color: var(--md-on-surface);
  letter-spacing: -0.02em;
}

.publish-section__subtitle {
  margin: 0;
  font: var(--typescale-body-sm);
  color: var(--md-on-surface-variant);
}

/* ─── FIELD CUSTOM ─── */
.field {
  display: grid;
  gap: 6px;
  margin-bottom: 16px;
}

.field-label-custom {
  font: var(--typescale-label-lg);
  color: var(--md-on-surface);
}

.field-error-custom {
  margin: 0;
  font: var(--typescale-label-md);
  color: var(--md-error);
}

/* ─── TEXTAREA ─── */
.textarea-wrap {
  border: 1.5px solid var(--app-field-border);
  border-radius: var(--app-radius-sm);
  background: var(--app-field-background);
  transition:
    border-color var(--duration-short) var(--ease-standard),
    background var(--duration-short) var(--ease-standard),
    box-shadow var(--duration-short) var(--ease-standard);
}
.textarea-wrap:focus-within {
  border-color: var(--md-primary);
  border-width: 2px;
  background: var(--app-field-background-hover);
  box-shadow: var(--app-field-focus-shadow);
}
.textarea-wrap--error { border-color: var(--md-error); }

.textarea-wrap ion-textarea {
  --background: transparent;
  --border-width: 0;
  --highlight-height: 0;
  --padding-start: 14px;
  --padding-end: 14px;
  --padding-top: 12px;
  --padding-bottom: 12px;
  font: var(--typescale-body-md);
  color: var(--md-on-surface);
}

/* ─── SEGMENTED ─── */
.segmented {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  padding: 4px;
  margin-bottom: 20px;
  border-radius: var(--app-radius-sm);
  background: var(--md-surface-container-low);
}

.segmented__btn {
  height: 44px;
  padding: 0 16px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--md-on-surface-variant);
  font: var(--typescale-label-lg);
  cursor: pointer;
  transition:
    background var(--duration-short) var(--ease-standard),
    color var(--duration-short) var(--ease-standard),
    box-shadow var(--duration-medium) var(--ease-standard);
  -webkit-tap-highlight-color: transparent;
}

.segmented__btn--active {
  background: var(--md-surface-container-lowest);
  color: var(--md-primary);
  box-shadow: var(--app-elevation-1);
}

/* ─── PRICE ─── */
.price-input {
  display: flex;
  align-items: center;
  height: 52px;
  padding: 0 16px;
  border: 1.5px solid var(--app-field-border);
  border-radius: var(--app-radius-sm);
  background: var(--app-field-background);
  transition:
    border-color var(--duration-short) var(--ease-standard),
    background var(--duration-short) var(--ease-standard),
    box-shadow var(--duration-short) var(--ease-standard);
}
.price-input:focus-within {
  border-color: var(--md-primary);
  border-width: 2px;
  padding: 0 15px;
  background: var(--app-field-background-hover);
  box-shadow: var(--app-field-focus-shadow);
}
.price-input--error { border-color: var(--md-error); }

.price-input input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  font: var(--typescale-body-lg);
  color: var(--md-on-surface);
}

.price-input__suffix {
  font: var(--typescale-label-lg);
  color: var(--md-on-surface-variant);
  margin-left: 4px;
}

/* ─── SELECT ─── */
.select-wrap {
  position: relative;
  height: 52px;
  border: 1.5px solid var(--app-field-border);
  border-radius: var(--app-radius-sm);
  background: var(--app-field-background);
  display: flex;
  align-items: center;
  transition:
    border-color var(--duration-short) var(--ease-standard),
    background var(--duration-short) var(--ease-standard),
    box-shadow var(--duration-short) var(--ease-standard);
}
.select-wrap:focus-within {
  border-color: var(--md-primary);
  border-width: 2px;
  background: var(--app-field-background-hover);
  box-shadow: var(--app-field-focus-shadow);
}
.select-wrap--error { border-color: var(--md-error); }

.select-input {
  width: 100%;
  height: 100%;
  --border-width: 0;
  --highlight-height: 0;
  --padding-start: 16px;
  --padding-end: 44px;
  font: var(--typescale-body-lg);
  color: var(--md-on-surface);
}

.select-input::part(icon) { display: none; }

.select-chevron {
  position: absolute;
  right: 14px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 16px;
  color: var(--md-on-surface-variant);
  pointer-events: none;
}

/* ─── PHOTOS ─── */
.photo-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin-top: 4px;
}

@media (min-width: 560px) {
  .photo-grid { grid-template-columns: repeat(4, 1fr); }
}

.photo-card,
.photo-add {
  position: relative;
  aspect-ratio: 1;
  border-radius: var(--app-radius-md);
  overflow: hidden;
  background: var(--md-surface-container-low);
}

.photo-card {
  box-shadow: var(--app-elevation-1);
  animation: m3-scale-in var(--duration-medium) var(--ease-emphasized);
}

.photo-card--cover {
  box-shadow:
    0 0 0 2px var(--md-primary),
    var(--app-elevation-2);
}

.photo-card img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.photo-card__remove {
  position: absolute;
  top: 6px;
  right: 6px;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  cursor: pointer;
  backdrop-filter: blur(6px);
  transition: transform var(--duration-short) var(--ease-emphasized);
}
.photo-card__remove:active { transform: scale(0.88); }
.photo-card__remove ion-icon { font-size: 16px; }

.photo-card__badge {
  position: absolute;
  bottom: 6px;
  left: 6px;
  padding: 3px 8px;
  border-radius: var(--app-radius-pill);
  background: var(--md-primary);
  color: var(--md-on-primary);
  font: var(--typescale-label-sm);
  font-weight: 600;
}

.photo-add {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  border: 2px dashed var(--md-outline-variant);
  background: transparent;
  color: var(--md-on-surface-variant);
  font: var(--typescale-label-md);
  cursor: pointer;
  transition:
    background var(--duration-short) var(--ease-standard),
    border-color var(--duration-short) var(--ease-standard),
    color var(--duration-short) var(--ease-standard);
}
.photo-add:hover {
  background: var(--md-surface-container-low);
  border-color: var(--md-primary);
  color: var(--md-primary);
}
.photo-add ion-icon { font-size: 28px; }

/* ═════════════════════════════════════════════════════════════════════════
   FOOTER STICKY
   ═════════════════════════════════════════════════════════════════════════ */

.publish-footer {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 12px;
  width: 100%;
  max-width: 640px;
  padding: 12px 20px calc(12px + env(safe-area-inset-bottom));
  background: color-mix(in srgb, var(--md-surface-container-lowest) 94%, transparent);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-top: 1px solid var(--md-outline-variant);
  box-shadow: 0 -4px 16px rgba(11, 28, 48, 0.06);
  z-index: 30;
}

.publish-back {
  height: 52px;
  padding: 0 24px;
  border: 1px solid var(--md-outline-variant);
  border-radius: var(--app-radius-md);
  background: transparent;
  color: var(--md-on-surface);
  font: var(--typescale-label-lg);
  cursor: pointer;
  transition:
    background var(--duration-short) var(--ease-standard),
    border-color var(--duration-short) var(--ease-standard);
}
.publish-back:hover {
  background: var(--md-surface-container-low);
  border-color: var(--md-outline);
}

.publish-next {
  flex: 1;
  width: auto;
}

/* ═════════════════════════════════════════════════════════════════════════
   TRANSITIONS ENTRE ÉTAPES
   ═════════════════════════════════════════════════════════════════════════ */

.step-slide-enter-active,
.step-slide-leave-active {
  transition:
    opacity var(--duration-medium) var(--ease-standard),
    transform var(--duration-long) var(--ease-emphasized);
}

.step-slide-enter-from {
  opacity: 0;
  transform: translateX(24px);
}

.step-slide-leave-to {
  opacity: 0;
  transform: translateX(-24px);
}
</style>