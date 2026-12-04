<template>
  <ion-page>
    <ion-header v-if="!photoZoom" class="detail-header">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/accueil" text="" />
        </ion-buttons>
        <ion-buttons v-if="data && !proprietaire" slot="end">
          <ion-button class="icon-btn" @click="modal = true" aria-label="Signaler">
            <ion-icon :icon="flagOutline" />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="detail-content">
      <div v-if="chargement" class="detail-skeleton" aria-label="Chargement de l’annonce" aria-busy="true">
        <div class="detail-skeleton-hero">
          <ion-skeleton-text animated />
          <ion-skeleton-text class="detail-skeleton-badge" animated />
        </div>

        <main class="content detail-skeleton-content">
          <div class="detail-skeleton-heading">
            <ion-skeleton-text class="detail-skeleton-title" animated />
            <ion-skeleton-text class="detail-skeleton-title-short" animated />
            <ion-skeleton-text class="detail-skeleton-price" animated />
          </div>
          <div class="detail-skeleton-location">
            <ion-skeleton-text class="detail-skeleton-location-icon" animated />
            <ion-skeleton-text class="detail-skeleton-location-text" animated />
          </div>
          <section class="detail-skeleton-section">
            <ion-skeleton-text class="detail-skeleton-heading-line" animated />
            <ion-skeleton-text animated />
            <ion-skeleton-text animated />
            <ion-skeleton-text class="detail-skeleton-description-short" animated />
          </section>
          <section class="detail-skeleton-section">
            <ion-skeleton-text class="detail-skeleton-heading-line" animated />
            <div class="detail-skeleton-thumbnails">
              <ion-skeleton-text v-for="item in 3" :key="item" animated />
            </div>
          </section>
        </main>
      </div>

      <div v-else-if="erreur" class="detail-error">
        <ErrorMessage :message="erreur" retry-label="Réessayer" @retry="charger" />
      </div>

      <template v-else-if="data">
      <section class="gallery" aria-label="Galerie photos de l’annonce">
        <div class="hero">
          <button
            class="hero-image"
            type="button"
            :disabled="!photoHero"
            :aria-label="photoHero ? 'Agrandir la photo principale' : 'Aucune photo disponible'"
            @click="photoHero && ouvrirZoom(photoHero)"
          >
            <div
              class="hero-track"
              :style="{ transform: `translateX(-${photoIndex * 100}%)` }"
              aria-hidden="true"
            >
              <img
                v-for="(photo, index) in photosTriees"
                :key="photo.ordre ?? index"
                :src="photo.donnees"
                :alt="`Photo ${index + 1} de l’annonce ${data.annonce.titre}`"
              >
              <img v-if="!photosTriees.length" :src="placeholder" alt="">
            </div>
            <span class="hero-overlay">
              <span class="badge app-badge app-badge--category">{{ data.annonce.statut === 'conclu' ? (data.annonce.typeTransaction === 'vente' ? 'Vendue' : 'Louée') : TYPES_TRANSACTION[data.annonce.typeTransaction].libelle }}</span>
            </span>
          </button>

        </div>

        <div v-if="photosTriees.length > 1" class="gallery-strip">
          <button
            class="thumbnail-arrow"
            type="button"
            aria-label="Défiler vers les photos précédentes"
            @click="naviguerPhotos(-1)"
          >
            <ion-icon :icon="chevronBackOutline" aria-hidden="true" />
          </button>

          <div ref="galleryThumbnails" class="gallery-thumbnails" aria-label="Choisir une photo">
            <button
              v-for="(photo, index) in photosTriees"
              :key="photo.ordre"
              class="thumbnail"
              :class="{ 'thumbnail--active': index === photoIndex }"
              type="button"
              :aria-label="index === photoIndex ? `Agrandir la photo ${index + 1}` : `Afficher la photo ${index + 1}`"
              :aria-pressed="index === photoIndex"
              @click="selectionnerPhoto(photo, index)"
            >
              <img :src="photo.donnees" :alt="''" loading="lazy">
            </button>
          </div>

          <button
            class="thumbnail-arrow"
            type="button"
            aria-label="Défiler vers les photos suivantes"
            @click="naviguerPhotos(1)"
          >
            <ion-icon :icon="chevronForwardOutline" aria-hidden="true" />
          </button>
        </div>
      </section>

      <main class="content">
        <!-- Titre + Prix -->
        <header class="title-block">
          <div class="title-row">
            <h1>{{ data.annonce.titre }}</h1>
            <BoutonFavori
              :annonce-id="data.annonce.id"
              :titre="data.annonce.titre"
              :prix="data.annonce.prix"
              :periodicite="data.annonce.periodicite"
              :ville-nom="data.annonce.localisation.villeNom"
              :miniature="data.annonce.miniature"
            />
          </div>
          <div class="price">
            <span class="price-value">{{ formaterPrix(data.annonce.prix) }}</span>
            <span v-if="data.annonce.periodicite" class="price-period">/{{ data.annonce.periodicite }}</span>
          </div>
        </header>

        <!-- Ville uniquement (nom déplacé dans Contact) -->
        <section class="quick-info">
          <div class="info-row">
            <ion-icon :icon="locationOutline" class="info-icon" />
            <span>{{ data.annonce.localisation.villeNom }}</span>
          </div>
        </section>

        <!-- Description -->
        <section class="section">
          <h2>Description</h2>
          <p class="description">{{ data.annonce.description }}</p>
        </section>

        <section v-if="!proprietaire" class="contact-card">
          <h2 class="contact-title">Contact</h2>
          <div class="contact-owner">
            <div class="contact-avatar">
              <img
                v-if="profile?.urlPhoto && !photoContactErreur"
                :src="profile.urlPhoto"
                alt=""
                @error="photoContactErreur = true"
              >
              <span v-else>{{ initialeProprietaire }}</span>
            </div>
            <div class="contact-owner-copy">
              <strong>{{ profile?.nom || data.annonce.proprietaireNom }}</strong>
            </div>
          </div>

          <div class="contact-details">
            <div class="contact-detail">
              <ion-icon :icon="callOutline" aria-hidden="true" />
              <a v-if="telephone" :href="`tel:${telephone}`">{{ formaterTelephone(telephone) }}</a>
              <span v-else>Numéro non disponible</span>
            </div>
            <div v-if="email" class="contact-detail">
              <ion-icon :icon="mailOutline" aria-hidden="true" />
              <a :href="`mailto:${email}`">{{ email }}</a>
            </div>
          </div>

          <ion-button
            class="contact-button"
            expand="block"
            :disabled="!telephone && !email"
            @click="contactSheetOuvert = true"
          >
            <ion-icon :icon="callOutline" slot="start" />
            Contacter
          </ion-button>

          <ion-action-sheet
            :is-open="contactSheetOuvert"
            header="Choisir un moyen de contact"
            :buttons="optionsContact"
            @did-dismiss="contactSheetOuvert = false"
          />
        </section>
      </main>

      <!-- Owner actions -->
      <div v-if="proprietaire && data.annonce.statut === 'publie'" class="action-bar owner-action-bar">
        <ion-button expand="block" class="btn-conclude" @click="conclureAnnonce">
          {{ data.annonce.typeTransaction === 'vente' ? 'Vendue' : 'Louée' }}
        </ion-button>
      </div>

      <div v-else-if="proprietaire && data.annonce.statut === 'conclu'" class="action-bar owner-action-bar">
        <ion-button expand="block" fill="outline" @click="republierAnnonce">
          Republier
        </ion-button>
      </div>

      <ModalSignalement
        v-if="modal"
        :annonce-id="data.annonce.id"
        :annonce-titre="data.annonce.titre"
        @close="modal = false"
      />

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
  IonContent, IonButton, IonIcon, IonSkeletonText, IonActionSheet, toastController,
} from '@ionic/vue'
import {
  chevronBackOutline, chevronForwardOutline, flagOutline, locationOutline,
  callOutline, mailOutline, logoWhatsapp, closeOutline,
} from 'ionicons/icons'
import { lireAnnonce, formaterPrix, changerStatut } from '@/services/annonces'
import { lireProfil } from '@/services/utilisateurs'
import { TYPES_TRANSACTION } from '@/constants/typesTransaction'
import { useAuthStore } from '@/stores/auth'
import { normaliserTelephone } from '@/utils/telephone'
import ModalSignalement from '@/components/ModalSignalement.vue'
import ErrorMessage from '@/components/ErrorMessage.vue'
import BoutonFavori from '@/components/BoutonFavori.vue'
import placeholder from '@/assets/images/placeholder-annonce.svg'
import type { Annonce, PhotoAnnonce } from '@/types/annonce'
import type { Utilisateur } from '@/types/utilisateur'
import type { AvecId } from '@/types/common'
import { messageErreurClient } from '@/utils/errors'

const route = useRoute()
const auth = useAuthStore()
const data = ref<{ annonce: AvecId<Annonce>; photos: PhotoAnnonce[] } | null>(null)
const chargement = ref(true)
const erreur = ref('')
const photos = ref<PhotoAnnonce[]>([])
const profile = ref<Utilisateur | null>(null)
const modal = ref(false)
const photoZoom = ref<PhotoAnnonce | null>(null)
const photoIndex = ref(0)
const photoContactErreur = ref(false)
const galleryThumbnails = ref<HTMLDivElement | null>(null)
const proprietaire = computed(() => auth.utilisateur?.uid === data.value?.annonce.proprietaireId)

const photosTriees = computed(() =>
  [...photos.value].sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0)),
)
const photoHero = computed(() => photosTriees.value[photoIndex.value] ?? null)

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
    profile.value = await lireProfil(resultat.annonce.proprietaireId)
  } catch (e) {
    erreur.value = messageErreurClient(e, 'Impossible de charger cette annonce.') || 'Impossible de charger cette annonce.'
  } finally {
    chargement.value = false
  }
}

onMounted(charger)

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
  --color: #fff;
}
.detail-header ion-back-button {
  --color: #fff;
  --icon-font-size: 22px;
  filter: drop-shadow(0 1px 4px rgba(0, 0, 0, 0.3));
}
.icon-btn {
  --color: #fff;
  --background: rgba(0, 0, 0, 0.32);
  --background-activated: rgba(0, 0, 0, 0.5);
  --border-radius: 50%;
  width: 38px;
  height: 38px;
  margin-left: 8px;
  backdrop-filter: blur(8px);
}
.icon-btn ion-icon { font-size: 19px; }

/* ---------- Contenu ---------- */
.detail-content {
  --background: #fff;
  --padding-bottom: 0;
}

.detail-skeleton-hero {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: var(--app-field-background);
}
.detail-skeleton-hero > ion-skeleton-text {
  width: 100%;
  height: 100%;
  margin: 0;
  border-radius: 0;
}
.detail-skeleton-badge {
  position: absolute;
  bottom: 16px;
  left: 16px;
  width: 96px;
  height: 28px;
  border-radius: 999px !important;
}
.detail-skeleton-content { padding-top: 24px; }
.detail-skeleton-heading { display: grid; gap: 9px; margin-bottom: 20px; }
.detail-skeleton-title { width: 86%; height: 23px; margin: 0; }
.detail-skeleton-title-short { width: 58%; height: 23px; margin: 0; }
.detail-skeleton-price { width: 118px; height: 30px; margin: 5px 0 0; }
.detail-skeleton-location {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 0;
  margin-bottom: 24px;
  border-top: 1px solid var(--app-border);
  border-bottom: 1px solid var(--app-border);
}
.detail-skeleton-location-icon { width: 20px; height: 20px; margin: 0; }
.detail-skeleton-location-text { width: min(52%, 190px); height: 16px; margin: 0; }
.detail-skeleton-section { display: grid; gap: 10px; margin-bottom: 24px; }
.detail-skeleton-heading-line { width: 92px; height: 13px; margin: 0 0 2px; }
.detail-skeleton-section > ion-skeleton-text { height: 15px; margin: 0; }
.detail-skeleton-section > .detail-skeleton-description-short { width: 72%; }
.detail-skeleton-thumbnails { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.detail-skeleton-thumbnails ion-skeleton-text { aspect-ratio: 1; height: auto; margin: 0; border-radius: 10px; }
.detail-error { width: min(640px, 100%); margin: 32px auto; padding: 0 20px; }

/* ---------- Hero ---------- */
.hero {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: #f2f3f6;
}
.hero-image {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: zoom-in;
}
.hero-image:disabled { cursor: default; }
.hero-track {
  display: flex;
  width: 100%;
  height: 100%;
  transition: transform 360ms cubic-bezier(.22, .61, .36, 1);
}
.hero-track img {
  display: block;
  flex: 0 0 100%;
  min-width: 100%;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.hero-overlay {
  position: absolute;
  inset: 0;
  display: block;
  background: linear-gradient(180deg, rgba(0,0,0,.35) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 70%, rgba(0,0,0,.15) 100%);
  pointer-events: none;
}
.badge {
  position: absolute;
  bottom: 16px;
  left: 16px;
  padding: 6px 12px;
  letter-spacing: .3px;
  text-transform: uppercase;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
}
.thumbnail-arrow {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border-radius: 50%;
  border: 1px solid var(--app-border);
  background: var(--app-surface);
  color: var(--ion-text-color);
  cursor: pointer;
  appearance: none;
  -webkit-tap-highlight-color: transparent;
  transition: background 160ms ease, border-color 160ms ease, transform 160ms ease;
}
.thumbnail-arrow ion-icon { font-size: 20px; }
.thumbnail-arrow:hover,
.thumbnail-arrow:active { background: var(--app-field-background-hover); }
.thumbnail-arrow:active { transform: scale(.94); }
.thumbnail-arrow:focus:not(:focus-visible) { outline: none; box-shadow: none; }
.thumbnail-arrow:focus-visible,
.thumbnail:focus-visible,
.hero-image:focus-visible { outline: 3px solid var(--ion-color-primary-tint); outline-offset: 3px; }
.gallery-strip {
  display: grid;
  grid-template-columns: 36px minmax(0, 1fr) 36px;
  align-items: center;
  gap: 8px;
  width: min(640px, 100%);
  margin: 0 auto;
  padding: 14px 20px 0;
}
.gallery-thumbnails {
  display: flex;
  justify-content: safe center;
  gap: 10px;
  min-width: 0;
  overflow-x: auto;
  padding: 3px 4px 6px;
  scrollbar-width: none;
  scroll-behavior: smooth;
  scroll-snap-type: x mandatory;
}
.gallery-thumbnails::-webkit-scrollbar { display: none; }
.thumbnail {
  position: relative;
  flex: 0 0 68px;
  width: 68px;
  height: 68px;
  padding: 0;
  overflow: hidden;
  border: 2px solid transparent;
  border-radius: 12px;
  background: var(--app-field-background);
  cursor: pointer;
  opacity: .68;
  transition: border-color 160ms ease, opacity 160ms ease, transform 160ms ease;
  scroll-snap-align: center;
}
.thumbnail img { display: block; width: 100%; height: 100%; object-fit: cover; }
.thumbnail--active {
  border-color: var(--ion-color-primary);
  opacity: 1;
  transform: translateY(-2px);
  box-shadow: 0 3px 10px rgba(var(--ion-color-primary-rgb), .22);
}

@media (prefers-reduced-motion: reduce) {
  .gallery-thumbnails { scroll-behavior: auto; }
  .hero-track,
  .thumbnail,
  .thumbnail-arrow { transition-duration: 0.01ms; }
}

/* ---------- Body ---------- */
.content {
  padding: 24px 20px 16px;
  max-width: 640px;
  margin: 0 auto;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', Roboto, sans-serif;
}
.title-block { margin-bottom: 20px; }
.title-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.title-block h1 {
  margin: 0 0 12px;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.4px;
  line-height: 1.25;
  color: #111827;
}
.price { display: flex; align-items: baseline; gap: 6px; }
.price-value { font-size: 28px; font-weight: 800; letter-spacing: -0.6px; color: #111827; }
.price-period { font-size: 15px; font-weight: 600; color: #6b7280; }

/* Ville (en haut) */
.quick-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 0;
  border-top: 1px solid #f0f1f4;
  border-bottom: 1px solid #f0f1f4;
  margin-bottom: 24px;
}
.info-row {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 15px;
  color: #374151;
  font-weight: 500;
}
.info-icon { font-size: 20px; color: #2563eb; flex-shrink: 0; }
.info-link { color: #2563eb; text-decoration: none; font-weight: 600; }

/* Sections */
.section { margin-bottom: 24px; }
.section h2 {
  margin: 0 0 10px;
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: #6b7280;
}
.description { margin: 0; font-size: 15px; line-height: 1.65; color: #374151; white-space: pre-line; }

/* ---------- Galerie ---------- */
.thumbnail-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.thumbnail {
  position: relative;
  aspect-ratio: 1;
  padding: 0;
  border: 0;
  border-radius: 10px;
  overflow: hidden;
  background: #f2f3f6;
  cursor: pointer;
}
.thumbnail img { width: 100%; height: 100%; object-fit: cover; display: block; }

/* ---------- Contact card ---------- */
.contact-card {
  display: grid;
  gap: 12px;
  margin: 20px 0 0;
  padding: 14px;
  border: 1px solid var(--app-border);
  border-radius: 18px;
  background: var(--app-surface);
  box-shadow: var(--app-shadow);
}
.contact-title { margin: 0; color: var(--ion-text-color); font-size: 17px; font-weight: 700; }
.contact-owner { display: flex; align-items: center; gap: 12px; min-width: 0; }
.contact-avatar {
  display: grid;
  place-items: center;
  position: relative;
  box-sizing: border-box;
  width: 40px;
  height: 40px;
  aspect-ratio: 1;
  flex: 0 0 40px;
  overflow: hidden;
  border-radius: 50%;
  background: linear-gradient(135deg, #2563eb, #60a5fa);
  color: #fff;
  font-size: 16px;
  font-weight: 800;
}
.contact-avatar img { position: absolute; inset: 0; display: block; width: 100%; height: 100%; min-width: 100%; min-height: 100%; object-fit: cover; object-position: center; }
.contact-owner-copy { min-width: 0; }
.contact-owner-copy strong { color: var(--ion-text-color); font-size: 16px; font-weight: 700; overflow-wrap: anywhere; }
.contact-details { display: grid; gap: 7px; }
.contact-detail { display: flex; align-items: center; gap: 10px; min-width: 0; color: var(--app-text-secondary); font-size: 13px; }
.contact-detail ion-icon { flex: 0 0 auto; color: var(--ion-color-primary); font-size: 18px; }
.contact-detail a { min-width: 0; color: var(--ion-text-color); text-decoration: none; overflow-wrap: anywhere; }
.contact-detail > span { color: var(--app-text-secondary); }
.contact-button { height: 44px; margin: 8px 0 0; --border-radius: 12px; font-weight: 700; }

/* ---------- Action bar fixe ---------- */
.action-bar {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  padding: 12px 20px calc(12px + env(safe-area-inset-bottom));
  background: var(--app-surface);
  backdrop-filter: blur(16px);
  border-top: 1px solid var(--app-border);
  max-width: 640px;
  margin: 0 auto;
}
.action-bar ion-button {
  margin: 0;
  height: 48px;
  font-weight: 700;
  font-size: 15px;
  --border-radius: 12px;
}
.btn-primary { --background: #25d366; --background-activated: #1ebe5b; --color: #fff; }
.owner-action-bar { grid-template-columns: 1fr; }
.btn-conclude { --background: #2563eb; --background-activated: #1d4ed8; --color: #fff; }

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
.lightbox img { max-width: 100%; max-height: 100%; object-fit: contain; border-radius: 6px; }
.lightbox-close {
  position: absolute;
  top: calc(16px + env(safe-area-inset-top));
  right: 16px;
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.15);
  color: #fff;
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
</style>