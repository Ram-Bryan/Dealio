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
      <main class="publish-form">
        <!-- DÉTAILS + LOCALISATION -->
        <section class="form-section">
          <header class="section-header"><h2>Détails & localisation</h2></header>

          <ErrorAlert :message="erreur" />

          <FormField
            id="titre"
            v-model="titre"
            label="Titre"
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
                <label for="prix">Prix</label>
                <div class="price-input" :class="{ 'has-error': Boolean(prixErreur) }">
                  <input id="prix" v-model="prix" type="number" inputmode="numeric" min="0" step="1" placeholder="0" @input="sanitiserPrix" @blur="validerPrix">
                  <span class="suffix">Ar</span>
                </div>
              </div>

              <div class="frequency-field">
                <label for="periodicite">Fréquence</label>
                <div class="select-wrap" :class="{ 'has-error': Boolean(periodiciteErreur) }">
                  <ion-select
                    id="periodicite"
                    :value="periodicite"
                    interface="action-sheet"
                    placeholder="Choisir"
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
        </section>

        <hr class="divider">

        <!-- PHOTOS + BOUTON -->
        <section class="form-section">
          <header class="section-header">
            <h2>Photos</h2>
            <span class="count">{{ photos.length }}/4</span>
          </header>
          <div class="photo-grid">
            <div v-for="photo in photos" :key="photo.ordre" class="photo-card">
              <img :src="photo.donnees" alt="Photo de l'annonce">
              <button type="button" class="remove-photo" aria-label="Retirer la photo" @click="retirer(photo.ordre)">
                <ion-icon :icon="closeOutline" />
              </button>
              <span v-if="photo.ordre === 0" class="cover-dot" aria-label="Photo principale" />
            </div>
            <button v-if="photos.length < 4" type="button" class="add-photo" @click="ouvrirChoixPhoto">
              <ion-icon :icon="cameraOutline" />
            </button>
          </div>

          <ion-action-sheet
            :is-open="photoSheetOuvert"
            header="Ajouter une photo"
            :buttons="photoSheetButtons"
            @did-dismiss="photoSheetOuvert = false"
          />

          <!-- ✅ BOUTON PLEINE LARGEUR EN BAS DE LA SECTION PHOTOS -->
          <div class="submit-zone">
            <PrimaryButton
              class="submit-button"
              :label="mode ? 'Enregistrer' : 'Publier'"
              :loading="envoi"
              :disabled="envoi || !contactDisponible"
              @click="publier"
            />
          </div>
        </section>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton,
  IonContent, IonIcon, IonTextarea, IonActionSheet,
  IonSegment, IonSegmentButton, IonLabel, IonSelect, IonSelectOption, toastController,
} from '@ionic/vue'
import { cameraOutline, closeOutline, chevronDownOutline, imageOutline } from 'ionicons/icons'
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
.publish-header ion-toolbar {
  --background: #fff;
  --border-width: 0 0 1px 0;
  --border-color: #eef0f4;
}

/* ---------- Layout ---------- */
.publish-content {
  --background: #fff;
}
.publish-form {
  width: min(640px, 100%);
  margin: 0 auto;
  padding: 8px 20px calc(96px + env(safe-area-inset-bottom));
}

/* ---------- Sections ---------- */
.form-section {
  padding: 20px 0;
}
.section-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 16px;
}
.section-header h2 {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.2px;
  color: #111827;
}
.count {
  font-size: 13px;
  color: #9ca3af;
  font-weight: 500;
}
.divider {
  border: 0;
  border-top: 1px solid #f0f1f4;
  margin: 0;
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
  border-radius: 12px;
  overflow: hidden;
  background: #f7f8fa;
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
  width: 26px;
  height: 26px;
  border: 0;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
  display: grid;
  place-items: center;
  backdrop-filter: blur(6px);
}
.remove-photo ion-icon {
  font-size: 16px;
}
.cover-dot {
  position: absolute;
  left: 8px;
  bottom: 8px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #2563eb;
  box-shadow: 0 0 0 2px #fff;
}
.add-photo {
  border: 0;
  color: #9ca3af;
  display: grid;
  place-items: center;
  transition: background 0.15s;
}
.add-photo ion-icon {
  font-size: 28px;
}
.add-photo:active {
  background: #eef0f4;
}

/* ---------- Zone bouton (pleine largeur sous les photos) ---------- */
.submit-zone {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #f0f1f4;
  padding-bottom: calc(8px + env(safe-area-inset-bottom));
}
.submit-button {
  display: block;
  width: 100%;
}

::placeholder { color: #9ca3af; opacity: 0.8; }

/* ---------- Champs ---------- */
.field {
  margin-bottom: 16px;
}
.field label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: #4b5563;
  margin-bottom: 6px;
}
.field-error {
  margin: 6px 0 0;
  font-size: 12px;
  color: var(--ion-color-danger);
}
.general-error {
  display: block;
  margin-bottom: 12px;
}

/* Textarea Ionic */
ion-textarea {
  --background: var(--app-field-background);
  --padding-start: 14px;
  --padding-end: 14px;
  --padding-top: 12px;
  --padding-bottom: 12px;
  --border-radius: 12px;
  --border-width: 0;
  --highlight-height: 0;
  border-radius: 12px;
  border: 1.5px solid var(--app-field-border);
  box-sizing: border-box;
}
@media (hover: hover) {
  ion-textarea:not(.has-error):hover,
  .select-wrap:not(.has-error):hover,
  .price-input:not(.has-error):hover { background: var(--app-field-background-hover); border-color: var(--app-field-border-hover); }
  ion-textarea:not(.has-error):hover { --background: var(--app-field-background-hover); }
}
ion-textarea:focus-within,
.select-wrap:focus-within,
.price-input:focus-within { background: var(--app-field-background-hover); border-color: var(--ion-color-primary); box-shadow: var(--app-field-focus-shadow); }
ion-textarea:focus-within { --background: var(--app-field-background-hover); }
ion-textarea.has-error {
  --background: #fef2f2;
  border-color: var(--ion-color-danger);
}

/* ---------- Segments ---------- */
.type-segment {
  --background: #f2f3f6;
  border-radius: 10px;
  padding: 3px;
  height: 52px;
  margin-bottom: 16px;
}
.type-segment ion-segment-button {
  --background-checked: #fff;
  --color: #6b7280;
  --color-checked: #111827;
  --indicator-color: transparent;
  --border-radius: 8px;
  font-size: 15px;
  font-weight: 600;
  min-height: 46px;
  margin: 0;
}
.type-segment ion-segment-button::part(indicator-background) {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  border-radius: 8px;
}

/* ---------- Prix & Fréquence ---------- */
.location-price-row {
  display: grid;
  grid-template-columns: minmax(140px, 1.15fr) minmax(150px, .85fr);
  gap: 10px;
}
.frequency-field,
.price-field {
  min-width: 0;
}
.frequency-field label,
.price-field label {
  display: block;
}

/* ---------- Wrapper de dropdown avec chevron custom ---------- */
.select-wrap {
  position: relative;
  height: 48px;
  border-radius: 12px;
  background: var(--app-field-background);
  border: 1.5px solid var(--app-field-border);
  box-sizing: border-box;
  transition: background .2s ease, border-color .2s ease, box-shadow .2s ease;
  display: flex;
  align-items: center;
}
.select-wrap.has-error {
  background: #fef2f2;
  border-color: var(--ion-color-danger);
}

.select-wrap ion-select {
  width: 100%;
  height: 100%;
  --padding-start: 14px;
  --padding-end: 38px;
  --border-width: 0;
  --highlight-height: 0;
  cursor: pointer;
  --placeholder-color: #9ca3af;
  --placeholder-opacity: .72;
  font-size: 15px;
  font-weight: 600;
  color: #111827;
  min-height: 100%;
  margin: 0;
}
.select-wrap ion-select::part(icon) {
  display: none;
}
.select-wrap ion-select::part(text) {
  font-weight: 600;
  color: #111827;
}
.select-wrap ion-select.select-placeholder::part(text) {
  color: #9ca3af;
  font-weight: 500;
}

.select-chevron {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 16px;
  color: #9ca3af;
  pointer-events: none;
}

/* ---------- Prix ---------- */
.price-input {
  display: flex;
  align-items: center;
  background: var(--app-field-background);
  border: 1.5px solid var(--app-field-border);
  box-sizing: border-box;
  border-radius: 12px;
  padding: 0 14px;
  height: 48px;
  transition: background .2s ease, border-color .2s ease, box-shadow .2s ease;
}
.price-input input {
  flex: 1;
  border: 0;
  outline: 0;
  background: transparent;
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  min-width: 0;
}
.price-input .suffix {
  color: #9ca3af;
  font-size: 14px;
  font-weight: 600;
}
.price-input.has-error {
  background: #fef2f2;
  border-color: var(--ion-color-danger);
}

/* ---------- Responsive ---------- */
@media (min-width: 700px) {
  .publish-form { padding-top: 20px; }
  .photo-grid { grid-template-columns: repeat(4, 1fr); }
}
</style>
