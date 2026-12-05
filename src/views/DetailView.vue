<template>
  <ion-page>
    <ion-content class="detail-content" :fullscreen="true">
      <!-- Chargement -->
      <div v-if="chargement" class="detail-skeleton" aria-label="Chargement de l’annonce" aria-busy="true">
        <div class="skeleton-hero">
          <button type="button" class="icon-button icon-button--glass detail-back-button skeleton-back"
            aria-label="Retour" @click="retour">
            <ion-icon :icon="arrowBackOutline" />
          </button>
          <ion-skeleton-text animated />
        </div>
        <main class="detail-main">
          <ion-skeleton-text class="sk sk--short" animated />
          <ion-skeleton-text class="sk sk--title" animated />
          <ion-skeleton-text class="sk sk--price" animated />
          <div class="skeleton-grid">
            <ion-skeleton-text v-for="item in 4" :key="item" animated />
          </div>
          <ion-skeleton-text class="sk sk--block" animated />
        </main>
      </div>

      <!-- Erreur -->
      <div v-else-if="erreur" class="detail-error">
        <button type="button" class="icon-button detail-error-back" aria-label="Retour" @click="retour">
          <ion-icon :icon="arrowBackOutline" />
        </button>
        <ErrorMessage :message="erreur" retry-label="Réessayer" @retry="charger" />
      </div>

      <template v-else-if="data">
        <!-- Galerie -->
        <section class="hero" aria-label="Photos de l'annonce">
          <img class="hero-image" :src="photoHero?.donnees || placeholder"
            :alt="`Photo de l'annonce ${data.annonce.titre}`" @touchstart.passive="commencerBalayage"
            @touchmove.passive="suivreBalayage" @touchend="terminerBalayage">
          <div class="hero-shade" aria-hidden="true" />

          <div class="hero-top">
            <button type="button" class="icon-button icon-button--glass detail-back-button" aria-label="Retour"
              @click="retour">
              <ion-icon :icon="arrowBackOutline" />
            </button>
            <button v-if="!proprietaire" type="button" class="icon-button icon-button--glass report-button"
              aria-label="Signaler l'annonce" @click="modal = true">
              <ion-icon :icon="flagOutline" />
            </button>
          </div>

          <div v-if="photosTriees.length > 1" class="hero-pagination">
            <span class="dots" aria-hidden="true">
              <span v-for="(photo, index) in photosTriees" :key="photo.ordre ?? index" class="dot"
                :class="{ 'dot--active': index === photoIndex }" />
            </span>
            <span class="counter">{{ formaterNombre(photoIndex + 1) }}/{{ formaterNombre(photosTriees.length) }}</span>
          </div>
        </section>


        <!-- Miniatures centrées -->
        <div v-if="photosTriees.length > 1" class="gallery-strip" aria-label="Choisir une photo">
          <button v-for="(photo, index) in photosTriees" :key="photo.ordre ?? index" type="button" class="thumbnail"
            :class="{ 'thumbnail--active': index === photoIndex }" :aria-label="`Afficher la photo ${index + 1}`"
            :aria-pressed="index === photoIndex" @click="selectionnerPhoto(photo, index)">
            <img :src="photo.donnees" alt="" loading="lazy">
          </button>
        </div>


        <main class="detail-main">
          <div class="detail-title-row">
            <h1 class="detail-title">{{ data.annonce.titre }}</h1>
            <BoutonFavori :annonce-id="data.annonce.id" :titre="data.annonce.titre" :prix="data.annonce.prix"
              :periodicite="data.annonce.periodicite" :ville-nom="data.annonce.localisation.villeNom"
              :miniature="data.annonce.miniature" :type-transaction="data.annonce.typeTransaction"
              :categorie-id="data.annonce.categorieId" />
          </div>

          <p class="detail-price">
            {{ formaterPrix(data.annonce.prix) }}<small v-if="data.annonce.periodicite">/{{ data.annonce.periodicite
              }}</small>
          </p>

          <div class="detail-meta">
            <p class="detail-location">
              <ion-icon :icon="locationOutline" aria-hidden="true" />
              <span>{{ data.annonce.localisation.villeNom }}</span>
            </p>
            <time class="detail-publication">{{ datePublication }}</time>
          </div>



          <!-- Bento caractéristiques -->
          <section class="spec-grid" aria-label="Caractéristiques de l'annonce">
            <div class="spec-card">
              <div class="spec-icon"><ion-icon :icon="pricetagsOutline" /></div>
              <div class="spec-copy">
                <span>Catégorie</span>
                <strong>{{ categorie || 'Annonce' }}</strong>
              </div>
            </div>
            <div class="spec-card">
              <div class="spec-icon"><ion-icon :icon="swapHorizontalOutline" /></div>
              <div class="spec-copy">
                <span>Transaction</span>
                <strong>{{ TYPES_TRANSACTION[data.annonce.typeTransaction].libelle }}</strong>
              </div>
            </div>
          </section>

          <section class="content-card description-card">
            <h2>Description</h2>
            <p>{{ data.annonce.description }}</p>
          </section>

          <!-- Actions propriétaire, sous la description -->
          <div v-if="proprietaire" class="owner-actions">
            <RouterLink :to="`/annonces/${data.annonce.id}/modifier`" class="app-btn app-btn--ghost owner-action">
              <ion-icon :icon="createOutline" aria-hidden="true" />
              Modifier
            </RouterLink>
            <button v-if="data.annonce.statut === 'publie'" type="button" class="app-btn app-btn--primary owner-action"
              @click="conclureAnnonce">
              <ion-icon :icon="checkmarkDoneOutline" aria-hidden="true" />
              {{ data.annonce.typeTransaction === 'vente' ? 'Vendu' : 'Loué' }}
            </button>
            <button v-else type="button" class="app-btn app-btn--primary owner-action" @click="republierAnnonce">
              <ion-icon :icon="refreshOutline" aria-hidden="true" />
              Republier
            </button>
          </div>

          <!-- Propriétaire -->
          <section v-if="!proprietaire" class="content-card owner-card">
            <span class="owner-section-title">Proprietaire</span>
            <div class="owner-head">
              <div class="owner-avatar">
                <img v-if="profile?.urlPhoto && !photoContactErreur" :src="profile.urlPhoto" alt=""
                  @error="photoContactErreur = true">
                <span v-else>{{ initialeProprietaire }}</span>
              </div>
              <div class="owner-identity">
                <strong class="owner-name">{{ profile?.nom || data.annonce.proprietaireNom }}</strong>



                <div v-if="email || telephone" class="owner-links">
                  <a v-if="telephone" :href="`tel:${telephone}`" class="owner-link">
                    <ion-icon :icon="callOutline" aria-hidden="true" />
                    <span class="owner-link-text">{{ formaterTelephone(telephone) }}</span>
                  </a>
                  <a v-if="email" :href="`mailto:${email}`" class="owner-link">
                    <ion-icon :icon="mailOutline" aria-hidden="true" />
                    <span class="owner-link-text">{{ email }}</span>
                  </a>
                </div>
              </div>
            </div>

            <button type="button" class="app-btn app-btn--primary contact-open-button" :disabled="!telephone && !email"
              @click="contactModalOuvert = true">
              <ion-icon :icon="chatbubbleEllipsesOutline" aria-hidden="true" />
              {{ telephone || email ? 'Contacter le propriétaire' : 'Contact indisponible' }}
            </button>
          </section>
        </main>

        <!-- Lightbox -->
        <Transition name="lightbox">
          <div v-if="photoZoom" class="lightbox" @click="fermerZoom">
            <button type="button" class="lightbox-close" aria-label="Fermer" @click.stop="fermerZoom">
              <ion-icon :icon="closeOutline" />
            </button>
            <img :src="photoZoom.donnees" alt="Photo agrandie" @click.stop>
          </div>
        </Transition>
      </template>
    </ion-content>

    <ModalSignalement v-if="modal && data" :annonce-id="data.annonce.id" @close="modal = false" />

    <ion-modal :is-open="contactModalOuvert" class="contact-modal" :breakpoints="[0, 0.42, 0.62]"
      :initial-breakpoint="0.42" :handle="true" handle-behavior="cycle" @did-dismiss="contactModalOuvert = false">
      <ion-content class="contact-sheet-content" :scroll-y="false">
        <section class="contact-sheet">
          <h2>Contacter le propriétaire</h2>
          <a v-if="email" class="contact-option" :href="`mailto:${email}`">
            <span class="contact-option-icon contact-option-icon--email">
              <ion-icon :icon="mailOutline" aria-hidden="true" />
            </span>
            <span class="contact-option-copy">
              <strong>Email</strong>
              <small>{{ email }}</small>
            </span>
            <ion-icon class="contact-option-arrow" :icon="chevronForwardOutline" aria-hidden="true" />
          </a>
          <a v-if="telephone" class="contact-option" :href="whatsappHref" target="_blank" rel="noopener noreferrer">
            <span class="contact-option-icon contact-option-icon--whatsapp">
              <ion-icon :icon="logoWhatsapp" aria-hidden="true" />
            </span>
            <span class="contact-option-copy">
              <strong>WhatsApp</strong>
              <small>{{ formaterTelephone(telephone) }}</small>
            </span>
            <ion-icon class="contact-option-arrow" :icon="chevronForwardOutline" aria-hidden="true" />
          </a>
          <a v-if="telephone" class="contact-option" :href="`tel:${telephone}`">
            <span class="contact-option-icon contact-option-icon--phone">
              <ion-icon :icon="callOutline" aria-hidden="true" />
            </span>
            <span class="contact-option-copy">
              <strong>Téléphone</strong>
              <small>{{ formaterTelephone(telephone) }}</small>
            </span>
            <ion-icon class="contact-option-arrow" :icon="chevronForwardOutline" aria-hidden="true" />
          </a>
        </section>
      </ion-content>
    </ion-modal>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import {
  IonPage, IonContent, IonIcon, IonSkeletonText, IonModal, toastController,
} from '@ionic/vue'
import {
  arrowBackOutline, callOutline, chatbubbleEllipsesOutline, checkmarkDoneOutline,
  chevronForwardOutline, closeOutline, createOutline, flagOutline, locationOutline,
  logoWhatsapp, mailOutline, pricetagsOutline, refreshOutline, swapHorizontalOutline,
} from 'ionicons/icons'
import { lireAnnonce, formaterPrix, formaterDateRelative, changerStatut } from '@/services/annonces'
import { lireProfil } from '@/services/utilisateurs'
import { TYPES_TRANSACTION } from '@/constants/typesTransaction'
import { useAuthStore } from '@/stores/auth'
import { useCategories } from '@/composables/useCategories'
import { normaliserTelephone } from '@/utils/telephone'
import { formaterNombre } from '@/utils/nombres'
import ModalSignalement from '@/components/ModalSignalement.vue'
import ErrorMessage from '@/components/ErrorMessage.vue'
import BoutonFavori from '@/components/BoutonFavori.vue'
import placeholder from '@/assets/images/placeholder-annonce.svg'
import type { Annonce, PhotoAnnonce } from '@/types/annonce'
import type { Utilisateur } from '@/types/utilisateur'
import type { AvecId } from '@/types/common'
import { messageErreurClient } from '@/utils/errors'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const { nomCategorie, charger: chargerCategories } = useCategories()

const data = ref<{ annonce: AvecId<Annonce>; photos: PhotoAnnonce[] } | null>(null)
const chargement = ref(true)
const erreur = ref('')
const photos = ref<PhotoAnnonce[]>([])
const profile = ref<Utilisateur | null>(null)
const modal = ref(false)
const contactModalOuvert = ref(false)
const photoZoom = ref<PhotoAnnonce | null>(null)
const photoIndex = ref(0)
const touchStartX = ref<number | null>(null)
const touchDeltaX = ref(0)
const photoContactErreur = ref(false)

const proprietaire = computed(() => auth.utilisateur?.uid === data.value?.annonce.proprietaireId)
const photosTriees = computed(() => [...photos.value].sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0)))
const photoHero = computed(() => photosTriees.value[photoIndex.value] ?? null)
const categorie = computed(() => nomCategorie(data.value?.annonce.categorieId))

const telephone = computed(() => {
  const brut = profile.value?.telephone || ''
  return brut ? normaliserTelephone(brut) : ''
})
const email = computed(() => profile.value?.email || '')
const whatsappHref = computed(() => {
  if (!telephone.value) return ''
  const texte = encodeURIComponent(`Bonjour, je suis intéressé par « ${data.value?.annonce.titre ?? ''} »`)
  return `https://wa.me/${telephone.value.replace('+', '')}?text=${texte}`
})
const initialeProprietaire = computed(() =>
  (profile.value?.nom || data.value?.annonce.proprietaireNom || 'V').charAt(0).toUpperCase(),
)

const datePublication = computed(() => formaterDateRelative(data.value?.annonce.publieLe) || 'Récemment')

async function charger() {
  chargement.value = true 
  erreur.value = ''
  photoContactErreur.value = false
  try {
    const resultat = await lireAnnonce(String(route.params.id))
    data.value = resultat
    photos.value = resultat.photos
    photoIndex.value = 0
    profile.value = await lireProfil(resultat.annonce.proprietaireId)
  } catch (e) {
    erreur.value = messageErreurClient(e, 'Impossible de charger cette annonce.') || 'Impossible de charger cette annonce.'
  } finally {
    chargement.value = false
  }
}

onMounted(async () => {
  await Promise.all([charger(), chargerCategories()])
})

function retour(): void {
  if (window.history.length > 1) router.back()
  else void router.replace('/accueil')
}

function formaterTelephone(tel: string): string {
  const nettoye = tel.replace(/\s+/g, '')
  const m = nettoye.match(/^\+261(\d{2})(\d{2})(\d{3})(\d{2})$/)
  if (m) return `+261 ${m[1]} ${m[2]} ${m[3]} ${m[4]}`
  return nettoye
}

function ouvrirZoom(photo: PhotoAnnonce) { photoZoom.value = photo }
function fermerZoom() { photoZoom.value = null }

function commencerBalayage(event: TouchEvent): void {
  touchStartX.value = event.changedTouches[0]?.clientX ?? null
  touchDeltaX.value = 0
}

function suivreBalayage(event: TouchEvent): void {
  if (touchStartX.value === null) return
  const x = event.changedTouches[0]?.clientX ?? touchStartX.value
  touchDeltaX.value = x - touchStartX.value
}

function terminerBalayage(event: TouchEvent): void {
  const depart = touchStartX.value
  const delta = touchDeltaX.value
  touchStartX.value = null
  touchDeltaX.value = 0
  if (depart === null || photosTriees.value.length < 2) return

  const difference = event.changedTouches[0]?.clientX !== undefined
    ? event.changedTouches[0].clientX - depart
    : delta
  if (Math.abs(difference) < 48) return

  const direction = difference < 0 ? 1 : -1
  photoIndex.value = (photoIndex.value + direction + photosTriees.value.length) % photosTriees.value.length
}

function selectionnerPhoto(photo: PhotoAnnonce, index: number) {
  if (index === photoIndex.value) {
    ouvrirZoom(photo)
    return
  }
  photoIndex.value = index
}

async function afficherToast(message: string, cssClass: string) {
  const toast = await toastController.create({ message, duration: 2200, position: 'top', cssClass })
  await toast.present()
}

async function conclureAnnonce() {
  if (!data.value) return
  try {
    await changerStatut(data.value.annonce.id, data.value.annonce.statut, 'conclu')
    data.value.annonce.statut = 'conclu'
    await afficherToast(
      data.value.annonce.typeTransaction === 'vente' ? 'Annonce vendue' : 'Annonce louée',
      'success-toast',
    )
  } catch (e) {
    await afficherToast(e instanceof Error ? e.message : 'Impossible de changer le statut', 'error-toast')
  }
}

async function republierAnnonce() {
  if (!data.value) return
  try {
    await changerStatut(data.value.annonce.id, data.value.annonce.statut, 'publie')
    data.value.annonce.statut = 'publie'
    await afficherToast('Annonce republiée', 'success-toast')
  } catch (e) {
    await afficherToast(e instanceof Error ? e.message : 'Impossible de republier', 'error-toast')
  }
}
</script>

<style scoped>
.detail-content {
  --background: var(--app-bg);
  --padding-bottom: 0;
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */
.hero {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: var(--app-field-background);
}

.hero-image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  touch-action: pan-y;
  cursor: zoom-in;
  user-select: none;
}

.hero-shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.36) 0%, rgba(0, 0, 0, 0) 28%, rgba(0, 0, 0, 0) 65%, rgba(0, 0, 0, 0.32) 100%);
  pointer-events: none;
}

.hero-top {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: calc(12px + env(safe-area-inset-top)) 14px 0;
  z-index: 3;
}

.detail-back-button,
.report-button {
  border-color: rgba(255, 255, 255, 0.3);
  background: rgba(15, 23, 42, 0.62);
  color: #ffffff;
}

.report-button {
  flex: 0 0 auto;
}

.hero-pagination {
  position: absolute;
  right: 14px;
  bottom: 14px;
  z-index: 3;
  display: flex;
  align-items: center;
  gap: 10px;
}

.dots {
  display: flex;
  align-items: center;
  gap: 5px;
}

.dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.55);
  transition: width 180ms ease, background 180ms ease;
}

.dot--active {
  width: 16px;
  border-radius: 999px;
  background: #ffffff;
}

.counter {
  padding: 4px 9px;
  border-radius: var(--app-radius-pill);
  background: rgba(15, 23, 42, 0.62);
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
  backdrop-filter: blur(6px);
}

/* Miniatures centrées sous le hero */
.gallery-strip {
  display: flex;
  justify-content: center;
  gap: 8px;
  overflow-x: auto;
  padding: 12px 16px 0;
  scrollbar-width: none;
  background: var(--app-bg);
}

.gallery-strip::-webkit-scrollbar {
  display: none;
}

.thumbnail {
  flex: 0 0 62px;
  width: 62px;
  height: 54px;
  padding: 0;
  overflow: hidden;
  border: 2px solid transparent;
  border-radius: var(--app-radius-md);
  background: var(--app-field-background);
  cursor: pointer;
  opacity: 0.65;
  transition: border-color 160ms ease, opacity 160ms ease, transform 160ms ease;
}

.thumbnail img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumbnail--active {
  border-color: var(--app-primary);
  opacity: 1;
  transform: translateY(-1px);
}

/* ------------------------------------------------------------------ */
/* Contenu                                                             */
/* ------------------------------------------------------------------ */
.detail-main {
  width: min(640px, 100%);
  margin: 0 auto;
  padding: 16px 16px 28px;
}

.detail-title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 9px;
}

.detail-title {
  flex: 1;
  min-width: 0;
  margin: 0;
  color: var(--app-text);
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -0.035em;
  line-height: 1.25;
}

.detail-price {
  margin: 0 0 10px;
  color: var(--app-primary);
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.045em;
  line-height: 1.1;
}

.detail-price small {
  color: var(--app-text-secondary);
  font-size: 15px;
  font-weight: 700;
}

/* Lieu et date empilés, tous alignés à gauche sur le titre/prix */
.detail-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  min-width: 0;
  margin: 0 0 14px;
}

.detail-location {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  margin: 0;
  color: var(--app-text-secondary);
  font-size: 13px;
  font-weight: 600;
}

.detail-location ion-icon {
  flex: 0 0 auto;
  color: var(--app-primary);
  font-size: 17px;
}

.detail-location span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.detail-publication {
  margin: 6px 0 0;
  color: var(--app-text-muted);
  font-size: 11px;
  font-weight: 600;
  line-height: 1.4;
}

/* Bento */
.spec-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 16px;
}

.spec-card {
  display: flex;
  align-items: center;
  gap: 11px;
  min-height: 76px;
  padding: 12px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-md);
  background: var(--app-surface);
  box-shadow: var(--app-shadow-card);
}

.spec-icon {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  flex: 0 0 auto;
  border-radius: 12px;
  background: var(--app-primary-soft);
  color: var(--app-primary);
  font-size: 20px;
}

.spec-copy {
  display: grid;
  gap: 2px;
  min-width: 0;
}

.spec-copy span {
  color: var(--app-text-secondary);
  font-size: 10px;
  font-weight: 700;
}

.spec-copy strong {
  overflow: hidden;
  color: var(--app-text);
  font-size: 13px;
  font-weight: 700;
  line-height: 1.25;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Cartes de contenu */
.content-card {
  padding: 18px;
  margin-bottom: 14px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-lg);
  background: var(--app-surface);
  box-shadow: var(--app-shadow-card);
}

.content-card h2 {
  margin: 0 0 10px;
  font-size: 18px;
  font-weight: 800;
  letter-spacing: -0.025em;
}

.description-card p {
  margin: 0;
  color: var(--app-text-secondary);
  font-size: 14px;
  line-height: 1.7;
  white-space: pre-line;
}

/* Actions propriétaire, sous la description */
.owner-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin: 4px 0 16px;
}

.owner-action {
  min-height: 50px;
  padding: 0 16px;
  font-size: 14px;
  font-weight: 700;
  border-radius: var(--app-radius-md);
}

.owner-section-title {
  display: block;
  color: var(--app-text-muted);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  line-height: 1.2;
}

/* Propriétaire — coordonnées directes sous le nom */
.owner-card {
  display: grid;
  gap: 16px;
}

.owner-head {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.owner-avatar {
  position: relative;
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  flex: 0 0 52px;
  overflow: hidden;
  border-radius: 50%;
  background: var(--app-primary-soft);
  color: var(--app-primary);
  font-size: 19px;
  font-weight: 800;
  border: 1px solid var(--app-border);
}

.owner-avatar img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.owner-identity {
  display: grid;
  gap: 6px;
  min-width: 0;
  flex: 1;
}

.owner-name {
  overflow: hidden;
  color: var(--app-text);
  font-size: 16px;
  font-weight: 800;
  line-height: 1.25;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Coordonnées en clair, sous le nom */
.owner-links {
  display: flex;
  flex-direction: column;
  gap: 10px;
  /* espace entre chaque contact (téléphone / email) */
  min-width: 0;
  margin-top: 8px;
  /* espace entre le nom et le premier contact */
}

.owner-link {
  display: flex;            /* flex pour aligner icône + texte */
  align-items: center;
  gap: 7px;
  min-width: 0;             /* indispensable pour que l'enfant puisse rétrécir */
  color: var(--app-text-secondary);
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  transition: color 160ms ease;
}

.owner-link ion-icon {
  flex: 0 0 auto;           /* l'icône ne rétrécit pas */
  color: var(--app-primary);
  font-size: 15px;
}

.owner-link-text {
  min-width: 0;             /* autorise la troncature */
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.owner-link span,
.owner-link {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.owner-link:active {
  color: var(--app-primary);
}

.contact-open-button {
  width: 100%;
  min-height: 50px;
  font-size: 15px;
  font-weight: 700;
}

/* ------------------------------------------------------------------ */
/* Modal contact                                                       */
/* ------------------------------------------------------------------ */
.contact-modal {
  --border-radius: var(--app-radius-xl) var(--app-radius-xl) 0 0;
  --backdrop-opacity: 0.4;
}

.contact-sheet-content {
  --background: var(--app-surface);
}

.contact-sheet {
  display: grid;
  gap: 10px;
  max-width: 620px;
  margin: 0 auto;
  padding: 18px 18px calc(18px + env(safe-area-inset-bottom));
}

.contact-sheet h2 {
  margin: 6px 0 12px;
  color: var(--app-text);
  font-size: 18px;
  font-weight: 800;
}

.contact-option {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  min-height: 62px;
  padding: 9px 10px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-md);
  background: var(--app-bg);
  color: var(--app-text);
  text-decoration: none;
}

.contact-option-icon {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  flex: 0 0 40px;
  border-radius: 12px;
  font-size: 20px;
}

.contact-option-icon--email,
.contact-option-icon--phone {
  background: var(--app-primary-soft);
  color: var(--app-primary);
}

.contact-option-icon--whatsapp {
  background: var(--app-accent-soft);
  color: var(--app-accent-strong);
}

.contact-option-copy {
  display: grid;
  flex: 1;
  gap: 3px;
  min-width: 0;
}

.contact-option-copy strong {
  color: var(--app-text);
  font-size: 14px;
  font-weight: 800;
}

.contact-option-copy small {
  overflow: hidden;
  color: var(--app-text-secondary);
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.contact-option-arrow {
  flex: 0 0 auto;
  color: var(--app-text-muted);
  font-size: 18px;
}

/* ------------------------------------------------------------------ */
/* Squelette / erreur                                                  */
/* ------------------------------------------------------------------ */
.detail-skeleton {
  min-height: 100%;
}

.skeleton-hero {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: var(--app-field-background);
}

.skeleton-hero ion-skeleton-text {
  width: 100%;
  height: 100%;
  margin: 0;
  border-radius: 0;
}

.skeleton-back {
  position: absolute;
  top: calc(12px + env(safe-area-inset-top));
  left: 14px;
  z-index: 2;
}

.sk {
  height: 15px;
  margin: 0 0 10px;
  border-radius: 7px;
}

.sk--short {
  width: 40%;
  height: 12px;
}

.sk--title {
  width: 82%;
  height: 25px;
}

.sk--price {
  width: 56%;
  height: 30px;
  margin-bottom: 22px;
}

.sk--block {
  width: 100%;
  height: 150px;
  margin-top: 8px;
}

.skeleton-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 18px;
}

.skeleton-grid ion-skeleton-text {
  height: 76px;
  margin: 0;
  border-radius: var(--app-radius-md);
}

.detail-error {
  position: relative;
  display: grid;
  min-height: 100%;
  place-items: center;
  padding: 80px 20px 40px;
}

.detail-error-back {
  position: absolute;
  top: calc(12px + env(safe-area-inset-top));
  left: 16px;
}

/* Lightbox */
.lightbox {
  position: fixed;
  inset: 0;
  z-index: 3000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(0, 0, 0, 0.94);
}

.lightbox img {
  max-width: 100%;
  max-height: 100%;
  border-radius: 6px;
  object-fit: contain;
}

.lightbox-close {
  position: absolute;
  top: calc(16px + env(safe-area-inset-top));
  right: 16px;
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.16);
  color: #ffffff;
  cursor: pointer;
  backdrop-filter: blur(8px);
}

.lightbox-close ion-icon {
  font-size: 23px;
}

.lightbox-enter-active,
.lightbox-leave-active {
  transition: opacity 0.26s ease;
}

.lightbox-enter-from,
.lightbox-leave-to {
  opacity: 0;
}

@media (max-width: 360px) {
  .detail-title {
    font-size: 21px;
  }

  .detail-price {
    font-size: 24px;
  }

  .spec-copy strong {
    font-size: 12px;
  }

  .thumbnail {
    flex: 0 0 56px;
    width: 56px;
    height: 48px;
  }
}
</style>