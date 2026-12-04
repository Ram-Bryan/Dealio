<template>
  <ion-page>
    <ion-header v-if="!photoZoom" class="detail-header">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/accueil" text="" />
        </ion-buttons>
        <ion-buttons v-if="data" slot="end">
          <button
            v-if="!proprietaire"
            type="button"
            class="overlay-btn"
            aria-label="Signaler l’annonce"
            @click="modal = true"
          >
            <ion-icon :icon="flagOutline" />
          </button>
          <BoutonFavori
            :annonce-id="data.annonce.id"
            :titre="data.annonce.titre"
            :prix="data.annonce.prix"
            :periodicite="data.annonce.periodicite"
            :ville-nom="data.annonce.localisation.villeNom"
            :miniature="data.annonce.miniature"
          />
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="detail-content">
      <div v-if="chargement" class="detail-skeleton" aria-label="Chargement de l’annonce" aria-busy="true">
        <div class="detail-skeleton-hero">
          <ion-skeleton-text animated />
        </div>
        <main class="content detail-skeleton-content">
          <div class="detail-skeleton-heading">
            <ion-skeleton-text class="detail-skeleton-title" animated />
            <ion-skeleton-text class="detail-skeleton-title-short" animated />
            <ion-skeleton-text class="detail-skeleton-price" animated />
          </div>
          <section class="detail-skeleton-section">
            <ion-skeleton-text class="detail-skeleton-heading-line" animated />
            <ion-skeleton-text animated />
            <ion-skeleton-text animated />
            <ion-skeleton-text class="detail-skeleton-description-short" animated />
          </section>
        </main>
      </div>

      <div v-else-if="erreur" class="detail-error">
        <ErrorMessage :message="erreur" retry-label="Réessayer" @retry="charger" />
      </div>

      <template v-else-if="data">
        <!-- Galerie -->
        <section class="gallery" aria-label="Galerie photos de l’annonce">
          <div class="hero">
            <div
              class="hero-track"
              :style="{ transform: `translateX(-${photoIndex * 100}%)` }"
            >
              <button
                v-for="(photo, index) in photosTriees"
                :key="photo.ordre ?? index"
                class="hero-slide"
                type="button"
                :aria-label="`Agrandir la photo ${index + 1}`"
                @click="ouvrirZoom(photo)"
              >
                <img :src="photo.donnees" :alt="`Photo ${index + 1} de l’annonce ${data.annonce.titre}`">
              </button>
              <div v-if="!photosTriees.length" class="hero-slide">
                <img :src="placeholder" alt="">
              </div>
            </div>

            <div class="hero-gradient" aria-hidden="true" />

            <button
              v-if="photosTriees.length > 1"
              type="button"
              class="hero-nav hero-nav--prev"
              aria-label="Photo précédente"
              @click.stop="naviguerPhotos(-1)"
            >
              <ion-icon :icon="chevronBackOutline" />
            </button>
            <button
              v-if="photosTriees.length > 1"
              type="button"
              class="hero-nav hero-nav--next"
              aria-label="Photo suivante"
              @click.stop="naviguerPhotos(1)"
            >
              <ion-icon :icon="chevronForwardOutline" />
            </button>

            <div v-if="photosTriees.length" class="gallery-ui">
              <div v-if="photosTriees.length > 1" class="gallery-dots" aria-hidden="true">
                <span
                  v-for="(photo, index) in photosTriees"
                  :key="`dot-${photo.ordre ?? index}`"
                  class="gallery-dot"
                  :class="{ 'gallery-dot--active': index === photoIndex }"
                />
              </div>
              <span class="gallery-counter">{{ photoIndex + 1 }} / {{ photosTriees.length }}</span>
            </div>
          </div>

          <div
            v-if="photosTriees.length > 1"
            ref="galleryThumbnails"
            class="gallery-thumbnails no-scrollbar"
            aria-label="Choisir une photo"
          >
            <button
              v-for="(photo, index) in photosTriees"
              :key="`thumb-${photo.ordre ?? index}`"
              class="thumbnail"
              :class="{ 'thumbnail--active': index === photoIndex }"
              type="button"
              :aria-label="`Afficher la photo ${index + 1}`"
              :aria-pressed="index === photoIndex"
              @click="selectionnerPhoto(photo, index)"
            >
              <img :src="photo.donnees" alt="" loading="lazy">
            </button>
          </div>
        </section>

        <main class="content">
          <section class="badges">
            <span
              class="badge-pill"
              :class="data.annonce.typeTransaction === 'location' ? 'badge-pill--location' : 'badge-pill--vente'"
            >
              {{ libelleType }}
            </span>
            <span v-if="categorieLibelle" class="badge-pill badge-pill--neutral">{{ categorieLibelle }}</span>
          </section>

          <p class="price">
            {{ formaterPrix(data.annonce.prix) }}<small v-if="data.annonce.periodicite"> / {{ data.annonce.periodicite }}</small>
          </p>

          <h1 class="title">{{ data.annonce.titre }}</h1>

          <div class="location-line">
            <ion-icon :icon="locationOutline" />
            <span>{{ data.annonce.localisation.villeNom }}</span>
          </div>

          <section class="bento">
            <div class="bento-card">
              <div class="bento-icon"><ion-icon :icon="swapHorizontalOutline" /></div>
              <div class="bento-copy">
                <span class="bento-label">Transaction</span>
                <span class="bento-value">{{ libelleType }}</span>
              </div>
            </div>
            <div class="bento-card">
              <div class="bento-icon"><ion-icon :icon="gridOutline" /></div>
              <div class="bento-copy">
                <span class="bento-label">Catégorie</span>
                <span class="bento-value">{{ categorieLibelle || 'Annonce' }}</span>
              </div>
            </div>
            <div class="bento-card">
              <div class="bento-icon"><ion-icon :icon="locationOutline" /></div>
              <div class="bento-copy">
                <span class="bento-label">Ville</span>
                <span class="bento-value">{{ data.annonce.localisation.villeNom }}</span>
              </div>
            </div>
            <div class="bento-card">
              <div class="bento-icon"><ion-icon :icon="timeOutline" /></div>
              <div class="bento-copy">
                <span class="bento-label">Publiée</span>
                <span class="bento-value">{{ formaterDateRelative(data.annonce.publieLe) || 'Récemment' }}</span>
              </div>
            </div>
          </section>

          <section class="info-card">
            <h2>Description</h2>
            <p class="description">{{ data.annonce.description }}</p>
          </section>

          <section v-if="!proprietaire" class="seller-card">
            <div class="seller-head">
              <div class="seller-avatar">
                <img
                  v-if="profile?.urlPhoto && !photoContactErreur"
                  :src="profile.urlPhoto"
                  alt=""
                  @error="photoContactErreur = true"
                >
                <span v-else>{{ initialeProprietaire }}</span>
              </div>
              <div class="seller-copy">
                <h2>{{ profile?.nom || data.annonce.proprietaireNom }}</h2>
                <p>Annonceur · {{ data.annonce.localisation.villeNom }}</p>
              </div>
              <span class="seller-tag">Vendeur</span>
            </div>

            <div class="seller-details">
              <div class="seller-detail">
                <ion-icon :icon="callOutline" aria-hidden="true" />
                <a v-if="telephone" :href="`tel:${telephone}`">{{ formaterTelephone(telephone) }}</a>
                <span v-else>Numéro non disponible</span>
              </div>
              <div v-if="email" class="seller-detail">
                <ion-icon :icon="mailOutline" aria-hidden="true" />
                <a :href="`mailto:${email}`">{{ email }}</a>
              </div>
            </div>

            <button
              type="button"
              class="contact-more"
              :disabled="!telephone && !email"
              @click="contactSheetOuvert = true"
            >
              <ion-icon :icon="callOutline" />
              Voir les options de contact
            </button>

            <ion-action-sheet
              :is-open="contactSheetOuvert"
              header="Choisir un moyen de contact"
              :buttons="optionsContact"
              @did-dismiss="contactSheetOuvert = false"
            />
          </section>

          <div v-if="!proprietaire" class="report-row">
            <button type="button" class="report-btn" @click="modal = true">
              <ion-icon :icon="flagOutline" />
              Signaler cette annonce
            </button>
          </div>
        </main>

        <ModalSignalement
          v-if="modal"
          :annonce-id="data.annonce.id"
          :annonce-titre="data.annonce.titre"
          @close="modal = false"
        />

        <!-- Barre d'action fixe -->
        <div v-if="!proprietaire && (telephone || email)" class="bottom-dock">
          <button v-if="telephone" type="button" class="dock-btn dock-btn--whatsapp" @click="contacterWhatsApp">
            <ion-icon :icon="logoWhatsapp" />
            WhatsApp
          </button>
          <button v-if="telephone" type="button" class="dock-btn dock-btn--call" @click="appeler">
            <ion-icon :icon="callOutline" />
            Appeler
          </button>
          <button v-else-if="email" type="button" class="dock-btn dock-btn--call" @click="envoyerEmail">
            <ion-icon :icon="mailOutline" />
            Écrire
          </button>
        </div>

        <div v-else-if="proprietaire && data.annonce.statut === 'publie'" class="bottom-dock">
          <button type="button" class="dock-btn dock-btn--call dock-btn--wide" @click="conclureAnnonce">
            Marquer comme {{ data.annonce.typeTransaction === 'vente' ? 'vendue' : 'louée' }}
          </button>
        </div>

        <div v-else-if="proprietaire && data.annonce.statut === 'conclu'" class="bottom-dock">
          <button type="button" class="dock-btn dock-btn--outline dock-btn--wide" @click="republierAnnonce">
            Republier l’annonce
          </button>
        </div>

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
  </ion-page>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import {
  IonPage, IonHeader, IonToolbar, IonButtons, IonBackButton,
  IonContent, IonIcon, IonSkeletonText, IonActionSheet, toastController,
} from '@ionic/vue'
import {
  chevronBackOutline, chevronForwardOutline, flagOutline, locationOutline,
  callOutline, mailOutline, logoWhatsapp, closeOutline,
  swapHorizontalOutline, gridOutline, timeOutline,
} from 'ionicons/icons'
import { lireAnnonce, formaterPrix, formaterDateRelative, changerStatut } from '@/services/annonces'
import { lireProfil } from '@/services/utilisateurs'
import { listerCategories } from '@/services/categories'
import { TYPES_TRANSACTION } from '@/constants/typesTransaction'
import { useAuthStore } from '@/stores/auth'
import { normaliserTelephone } from '@/utils/telephone'
import ModalSignalement from '@/components/ModalSignalement.vue'
import ErrorMessage from '@/components/ErrorMessage.vue'
import BoutonFavori from '@/components/BoutonFavori.vue'
import placeholder from '@/assets/images/placeholder-annonce.svg'
import type { Annonce, PhotoAnnonce } from '@/types/annonce'
import type { Utilisateur } from '@/types/utilisateur'
import type { Categorie } from '@/types/categorie'
import type { AvecId } from '@/types/common'
import { messageErreurClient } from '@/utils/errors'

const route = useRoute()
const auth = useAuthStore()
const data = ref<{ annonce: AvecId<Annonce>; photos: PhotoAnnonce[] } | null>(null)
const chargement = ref(true)
const erreur = ref('')
const photos = ref<PhotoAnnonce[]>([])
const profile = ref<Utilisateur | null>(null)
const categories = ref<AvecId<Categorie>[]>([])
const modal = ref(false)
const photoZoom = ref<PhotoAnnonce | null>(null)
const photoIndex = ref(0)
const photoContactErreur = ref(false)
const galleryThumbnails = ref<HTMLDivElement | null>(null)
const proprietaire = computed(() => auth.utilisateur?.uid === data.value?.annonce.proprietaireId)

const photosTriees = computed(() =>
  [...photos.value].sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0)),
)

const libelleType = computed(() => {
  if (!data.value) return ''
  if (data.value.annonce.statut === 'conclu') {
    return data.value.annonce.typeTransaction === 'vente' ? 'Vendue' : 'Louée'
  }
  return TYPES_TRANSACTION[data.value.annonce.typeTransaction].libelle
})

const categorieLibelle = computed(() =>
  categories.value.find((categorie) => categorie.id === data.value?.annonce.categorieId)?.libelle ?? '',
)

const telephone = computed(() => {
  const brut = profile.value?.telephone || ''
  return brut ? normaliserTelephone(brut) : ''
})
const email = computed(() => profile.value?.email || '')
const initialeProprietaire = computed(() =>
  (profile.value?.nom || data.value?.annonce.proprietaireNom || 'V').charAt(0).toUpperCase(),
)
const contactSheetOuvert = ref(false)
const optionsContact = computed(() => [
  ...(telephone.value ? [
    { text: 'Appeler', icon: callOutline, handler: appeler },
    { text: 'WhatsApp', icon: logoWhatsapp, handler: contacterWhatsApp },
  ] : []),
  ...(email.value ? [{ text: 'Envoyer un email', icon: mailOutline, handler: envoyerEmail }] : []),
  { text: 'Annuler', role: 'cancel' },
])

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
  void listerCategories().then((liste) => { categories.value = liste }).catch(() => {})
  await charger()
})

function formaterTelephone(tel: string): string {
  const nettoye = tel.replace(/\s+/g, '')
  const m = nettoye.match(/^\+261(\d{2})(\d{2})(\d{3})(\d{2})$/)
  if (m) return `+261 ${m[1]} ${m[2]} ${m[3]} ${m[4]}`
  return nettoye
}

function contacterWhatsApp() {
  const annonce = data.value?.annonce
  if (!annonce) return
  const tel = normaliserTelephone(profile.value?.telephone || '')
  if (!tel) {
    alert("Le numéro de téléphone du vendeur n'est pas disponible.")
    return
  }
  const message = encodeURIComponent(`Bonjour, je suis intéressé par « ${annonce.titre} »`)
  window.open(`https://wa.me/${tel.replace('+', '')}?text=${message}`, '_blank')
}

function appeler() {
  if (telephone.value) window.location.href = `tel:${telephone.value}`
}

function envoyerEmail() {
  if (email.value) window.location.href = `mailto:${email.value}`
}

function ouvrirZoom(photo: PhotoAnnonce) { photoZoom.value = photo }
function fermerZoom() { photoZoom.value = null }

function selectionnerPhoto(photo: PhotoAnnonce, index: number) {
  if (index === photoIndex.value) {
    ouvrirZoom(photo)
    return
  }
  photoIndex.value = index
}

function naviguerPhotos(direction: -1 | 1) {
  const total = photosTriees.value.length
  if (total < 2) return
  photoIndex.value = (photoIndex.value + direction + total) % total
  void nextTick(() => {
    galleryThumbnails.value
      ?.querySelector<HTMLButtonElement>('.thumbnail--active')
      ?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
  })
}

async function conclureAnnonce() {
  if (!data.value) return
  try {
    await changerStatut(data.value.annonce.id, data.value.annonce.statut, 'conclu')
    data.value.annonce.statut = 'conclu'
    const toast = await toastController.create({
      message: data.value.annonce.typeTransaction === 'vente' ? 'Annonce vendue' : 'Annonce louée',
      duration: 2200,
      position: 'top',
      cssClass: 'success-toast',
    })
    await toast.present()
  } catch (e) {
    const toast = await toastController.create({ message: e instanceof Error ? e.message : 'Impossible de changer le statut', duration: 2200, position: 'top', cssClass: 'error-toast' })
    await toast.present()
  }
}

async function republierAnnonce() {
  if (!data.value) return
  try {
    await changerStatut(data.value.annonce.id, data.value.annonce.statut, 'publie')
    data.value.annonce.statut = 'publie'
    const toast = await toastController.create({ message: 'Annonce republiée', duration: 2200, position: 'top', cssClass: 'success-toast' })
    await toast.present()
  } catch (e) {
    const toast = await toastController.create({ message: e instanceof Error ? e.message : 'Impossible de republier', duration: 2200, position: 'top', cssClass: 'error-toast' })
    await toast.present()
  }
}
</script>

<style scoped>
/* ---------- Header transparent ---------- */
.detail-header ion-toolbar {
  --background: transparent;
  --border-width: 0;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 20;
  --color: #ffffff;
}

.detail-header ion-back-button {
  --color: #ffffff;
  --icon-font-size: 22px;
  filter: drop-shadow(0 1px 5px rgba(0, 0, 0, 0.35));
}

.detail-header ion-buttons[slot='end'] {
  gap: 8px;
  padding-right: 12px;
}

.overlay-btn {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.86);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: var(--app-text-secondary);
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.12);
  transition: transform 130ms ease;
}

.overlay-btn:active { transform: scale(0.88); }
.overlay-btn ion-icon { font-size: 20px; }

/* ---------- Contenu ---------- */
.detail-content {
  --background: var(--ion-background-color);
  --padding-bottom: 0;
}

/* ---------- Skeleton ---------- */
.detail-skeleton-hero {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: var(--app-surface-container);
}
.detail-skeleton-hero > ion-skeleton-text {
  width: 100%;
  height: 100%;
  margin: 0;
  border-radius: 0;
}
.detail-skeleton-content { padding-top: 24px; }
.detail-skeleton-heading { display: grid; gap: 9px; margin-bottom: 20px; }
.detail-skeleton-title { width: 86%; height: 23px; margin: 0; }
.detail-skeleton-title-short { width: 58%; height: 23px; margin: 0; }
.detail-skeleton-price { width: 118px; height: 30px; margin: 5px 0 0; }
.detail-skeleton-section { display: grid; gap: 10px; margin-bottom: 24px; }
.detail-skeleton-heading-line { width: 92px; height: 13px; margin: 0 0 2px; }
.detail-skeleton-section > ion-skeleton-text { height: 15px; margin: 0; }
.detail-skeleton-section > .detail-skeleton-description-short { width: 72%; }
.detail-error { width: min(640px, 100%); margin: 32px auto; padding: 0 20px; }

/* ---------- Galerie ---------- */
.gallery {
  background: var(--app-surface);
}

.hero {
  position: relative;
  width: 100%;
  height: 340px;
  overflow: hidden;
  background: var(--app-surface-container);
}

.hero-track {
  display: flex;
  width: 100%;
  height: 100%;
  transition: transform 360ms cubic-bezier(.22, .61, .36, 1);
}

.hero-slide {
  flex: 0 0 100%;
  min-width: 100%;
  width: 100%;
  height: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: zoom-in;
}

.hero-slide img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero-gradient {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(11, 28, 48, 0.24) 0%, transparent 26%, transparent 66%, rgba(11, 28, 48, 0.38) 100%);
  pointer-events: none;
}

.hero-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.82);
  backdrop-filter: blur(8px);
  color: #0b1c30;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.16);
}

.hero-nav:active { transform: translateY(-50%) scale(0.9); }
.hero-nav--prev { left: 12px; }
.hero-nav--next { right: 12px; }
.hero-nav ion-icon { font-size: 20px; }

.gallery-ui {
  position: absolute;
  left: 16px;
  right: 16px;
  bottom: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  pointer-events: none;
}

.gallery-dots {
  display: flex;
  align-items: center;
  gap: 6px;
}

.gallery-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.6);
  transition: width 200ms ease, background-color 200ms ease;
}

.gallery-dot--active {
  width: 20px;
  background: #ffffff;
}

.gallery-counter {
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(11, 28, 48, 0.68);
  backdrop-filter: blur(6px);
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
}

.gallery-thumbnails {
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  overflow-x: auto;
  scroll-behavior: smooth;
}

.thumbnail {
  flex: 0 0 72px;
  width: 72px;
  height: 54px;
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: 10px;
  background: var(--app-surface-container);
  opacity: 0.62;
  transition: opacity 160ms ease, box-shadow 160ms ease, transform 160ms ease;
}

.thumbnail img { display: block; width: 100%; height: 100%; object-fit: cover; }

.thumbnail--active {
  opacity: 1;
  transform: translateY(-1px);
  box-shadow: 0 0 0 2px var(--app-primary-container);
}

/* ---------- Body ---------- */
.content {
  padding: 20px 16px calc(112px + env(safe-area-inset-bottom));
  max-width: 640px;
  margin: 0 auto;
}

.badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.badge-pill {
  display: inline-flex;
  align-items: center;
  padding: 5px 11px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
}

.badge-pill--vente {
  background: var(--app-tertiary-soft);
  color: var(--app-tertiary-text);
}

.badge-pill--location {
  background: var(--app-primary-soft);
  color: var(--app-primary);
}

.badge-pill--neutral {
  background: var(--app-surface-low);
  color: var(--app-text-secondary);
}

.price {
  margin: 0 0 6px;
  font-size: 28px;
  font-weight: 700;
  line-height: 34px;
  letter-spacing: -0.03em;
  color: var(--app-primary-container);
}

.ion-palette-dark .price { color: var(--app-primary); }

.price small {
  font-size: 15px;
  font-weight: 600;
  color: var(--app-text-muted);
}

.title {
  margin: 0 0 10px;
  font-size: 20px;
  font-weight: 600;
  line-height: 27px;
  color: var(--ion-text-color);
}

.location-line {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 20px;
  font-size: 14px;
  color: var(--app-text-secondary);
}

.location-line ion-icon {
  font-size: 18px;
  color: var(--app-primary-container);
}

/* ---------- Bento ---------- */
.bento {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 18px;
}

.bento-card {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  padding: 12px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-sm);
  background: var(--app-surface);
  box-shadow: var(--app-shadow);
}

.bento-icon {
  display: grid;
  place-items: center;
  flex: 0 0 38px;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: var(--app-primary-soft);
  color: var(--app-primary-container);
}

.ion-palette-dark .bento-icon {
  background: var(--app-surface-container);
  color: var(--app-primary);
}

.bento-icon ion-icon { font-size: 20px; }

.bento-copy { display: grid; min-width: 0; }

.bento-label {
  font-size: 11px;
  font-weight: 600;
  color: var(--app-text-muted);
}

.bento-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--ion-text-color);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ---------- Cartes ---------- */
.info-card,
.seller-card {
  padding: 16px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius);
  background: var(--app-surface);
  box-shadow: var(--app-shadow);
  margin-bottom: 14px;
}

.info-card h2,
.seller-card h2 {
  margin: 0 0 8px;
  font-size: 17px;
  font-weight: 600;
  color: var(--ion-text-color);
}

.description {
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  color: var(--app-text-secondary);
  white-space: pre-line;
}

/* ---------- Vendeur ---------- */
.seller-head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.seller-avatar {
  display: grid;
  place-items: center;
  position: relative;
  flex: 0 0 48px;
  width: 48px;
  height: 48px;
  overflow: hidden;
  border-radius: 50%;
  background: var(--app-primary-container);
  color: var(--ion-color-primary-contrast);
  font-size: 18px;
  font-weight: 800;
}

.seller-avatar img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.seller-copy { flex: 1; min-width: 0; }

.seller-copy h2 {
  margin: 0 0 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.seller-copy p {
  margin: 0;
  font-size: 13px;
  color: var(--app-text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.seller-tag {
  flex-shrink: 0;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--app-secondary-soft);
  color: #005236;
  font-size: 11px;
  font-weight: 700;
}

.ion-palette-dark .seller-tag {
  background: var(--app-secondary-soft);
  color: var(--app-secondary);
}

.seller-details {
  display: grid;
  gap: 7px;
  margin: 14px 0 0;
  padding-top: 12px;
  border-top: 1px solid var(--app-border);
}

.seller-detail {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  font-size: 13px;
  color: var(--app-text-secondary);
}

.seller-detail ion-icon {
  flex: 0 0 auto;
  color: var(--app-primary-container);
  font-size: 18px;
}

.seller-detail a {
  min-width: 0;
  color: var(--ion-text-color);
  text-decoration: none;
  overflow-wrap: anywhere;
}

.contact-more {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  height: 44px;
  margin-top: 14px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-sm);
  background: var(--app-surface-low);
  color: var(--app-primary-container);
  font-family: var(--ion-font-family);
  font-size: 14px;
  font-weight: 700;
}

.contact-more:disabled { opacity: 0.5; }
.contact-more ion-icon { font-size: 18px; }

/* ---------- Signaler ---------- */
.report-row {
  display: flex;
  justify-content: center;
  padding: 6px 0 8px;
}

.report-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 10px 14px;
  border: 0;
  border-radius: var(--app-radius-sm);
  background: transparent;
  color: var(--app-text-muted);
  font-family: var(--ion-font-family);
  font-size: 12px;
  font-weight: 600;
}

.report-btn ion-icon { font-size: 18px; }
.report-btn:active { color: var(--app-error); }

/* ---------- Barre fixe ---------- */
.bottom-dock {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 40;
  display: flex;
  gap: 10px;
  padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border-top: 1px solid var(--app-border);
  box-shadow: 0 -6px 24px rgba(15, 23, 42, 0.07);
}

.ion-palette-dark .bottom-dock {
  background: rgba(19, 37, 60, 0.96);
}

.dock-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 50px;
  border: 0;
  border-radius: 999px;
  font-family: var(--ion-font-family);
  font-size: 14px;
  font-weight: 700;
  transition: transform 130ms ease;
}

.dock-btn:active { transform: scale(0.97); }
.dock-btn ion-icon { font-size: 20px; }

.dock-btn--whatsapp {
  background: #25d366;
  color: #ffffff;
}

.dock-btn--call {
  background: var(--app-primary-container);
  color: var(--ion-color-primary-contrast);
}

.ion-palette-dark .dock-btn--call {
  background: var(--ion-color-primary);
  color: var(--ion-color-primary-contrast);
}

.dock-btn--outline {
  background: var(--app-surface);
  color: var(--app-primary-container);
  border: 1.5px solid var(--app-primary-container);
}

.dock-btn--wide { flex: 1; }

/* ---------- Lightbox ---------- */
.lightbox {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(0, 0, 0, 0.92);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.lightbox img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 8px;
}

.lightbox-close {
  position: absolute;
  top: calc(16px + env(safe-area-inset-top));
  right: 16px;
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.15);
  color: #ffffff;
  display: grid;
  place-items: center;
  backdrop-filter: blur(8px);
  z-index: 1001;
}

.lightbox-close ion-icon { font-size: 22px; }

.lightbox-enter-active,
.lightbox-leave-active { transition: opacity .28s ease, transform .28s cubic-bezier(.2,.8,.2,1); }
.lightbox-enter-from,
.lightbox-leave-to { opacity: 0; transform: translateY(30px); }

@media (prefers-reduced-motion: reduce) {
  .hero-track,
  .thumbnail { transition-duration: 0.01ms; }
}
</style>
