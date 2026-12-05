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

    <ion-content class="detail-content" :scroll-y="true">
      <SkeletonLoading v-if="chargement" variant="detail" />

      <div v-else-if="erreur" class="detail-error">
        <ErrorMessage :message="erreur" retry-label="Réessayer" @retry="charger" />
      </div>

      <template v-else-if="data">
        <!-- ═════════ HERO GALLERY ═════════ -->
        <section class="hero" aria-label="Galerie photos de l'annonce">
          <div
            class="hero__track"
            :style="{ transform: `translateX(-${photoIndex * 100}%)` }"
            @touchstart.passive="onTouchStart"
            @touchend.passive="onTouchEnd"
          >
            <button
              v-for="(photo, index) in photosTriees"
              :key="photo.ordre ?? index"
              type="button"
              class="hero__slide"
              :aria-label="`Photo ${index + 1} de l'annonce, agrandir`"
              @click="ouvrirZoom(photo)"
            >
              <img :src="photo.donnees" :alt="`Photo ${index + 1}`" />
            </button>

            <div v-if="!photosTriees.length" class="hero__slide">
              <img :src="placeholder" alt="" />
            </div>
          </div>

          <div class="hero__gradient" aria-hidden="true" />

          <div v-if="photosTriees.length > 1" class="hero__dots" aria-hidden="true">
            <span
              v-for="(photo, index) in photosTriees"
              :key="photo.ordre ?? index"
              class="hero__dot"
              :class="{ 'hero__dot--active': index === photoIndex }"
            />
          </div>

          <span
            class="hero__badge"
            :class="badgeClass"
          >
            {{ badgeLabel }}
          </span>
        </section>

        <!-- ═════════ CONTENU ═════════ -->
        <main class="detail-main">
          <!-- Titre + favori -->
          <header class="detail-title">
            <div class="detail-title__row">
              <h1 class="detail-title__text">{{ data.annonce.titre }}</h1>
              <BoutonFavori
                :annonce-id="data.annonce.id"
                :titre="data.annonce.titre"
                :prix="data.annonce.prix"
                :periodicite="data.annonce.periodicite"
                :ville-nom="data.annonce.localisation.villeNom"
                :miniature="data.annonce.miniature"
              />
            </div>

            <p class="detail-price">
              {{ formaterPrix(data.annonce.prix) }}
              <span v-if="data.annonce.periodicite" class="detail-price__period">
                / {{ data.annonce.periodicite }}
              </span>
            </p>
          </header>

          <!-- Localisation -->
          <div class="detail-location">
            <div class="detail-location__icon">
              <ion-icon :icon="locationOutline" />
            </div>
            <span class="detail-location__text">{{ data.annonce.localisation.villeNom }}</span>
          </div>

          <!-- Description -->
          <section class="detail-section">
            <h2 class="detail-section__title">Description</h2>
            <p class="detail-description">{{ data.annonce.description }}</p>
          </section>

          <!-- Contact -->
          <section v-if="!proprietaire" class="contact-card">
            <h2 class="contact-card__title">Contact</h2>

            <div class="contact-card__owner">
              <div class="contact-card__avatar">
                <img
                  v-if="profile?.urlPhoto && !photoContactErreur"
                  :src="profile.urlPhoto"
                  alt=""
                  @error="photoContactErreur = true"
                />
                <span v-else>{{ initialeProprietaire }}</span>
              </div>
              <div class="contact-card__owner-body">
                <strong class="contact-card__owner-name">
                  {{ profile?.nom || data.annonce.proprietaireNom }}
                </strong>
                <span class="contact-card__owner-meta">Membre Dealio</span>
              </div>
            </div>

            <div class="contact-card__details">
              <div class="contact-card__detail">
                <ion-icon :icon="callOutline" aria-hidden="true" />
                <a v-if="telephone" :href="`tel:${telephone}`">{{ formaterTelephone(telephone) }}</a>
                <span v-else>Numéro non disponible</span>
              </div>
              <div v-if="email" class="contact-card__detail">
                <ion-icon :icon="mailOutline" aria-hidden="true" />
                <a :href="`mailto:${email}`">{{ email }}</a>
              </div>
            </div>
          </section>

          <div v-if="!proprietaire" class="detail-report">
            <button type="button" class="detail-report__btn" @click="modal = true">
              <ion-icon :icon="flagOutline" />
              Signaler cette annonce
            </button>
          </div>
        </main>

        <!-- ═════════ BOTTOM ACTION BAR ═════════ -->
        <div v-if="!proprietaire && data.annonce.statut === 'publie'" class="detail-actionbar">
          <button
            type="button"
            class="detail-action detail-action--secondary"
            :disabled="!telephone"
            @click="contacterWhatsApp"
          >
            <ion-icon :icon="logoWhatsapp" />
            <span>WhatsApp</span>
          </button>
          <button
            type="button"
            class="detail-action detail-action--primary"
            :disabled="!telephone"
            @click="appeler"
          >
            <ion-icon :icon="callOutline" />
            <span>Appeler</span>
          </button>
        </div>

        <div v-else-if="proprietaire && data.annonce.statut === 'publie'" class="detail-actionbar">
          <button
            type="button"
            class="detail-action detail-action--primary detail-action--full"
            @click="conclureAnnonce"
          >
            {{ data.annonce.typeTransaction === 'vente' ? 'Marquer comme vendue' : 'Marquer comme louée' }}
          </button>
        </div>

        <div v-else-if="proprietaire && data.annonce.statut === 'conclu'" class="detail-actionbar">
          <button
            type="button"
            class="detail-action detail-action--outlined detail-action--full"
            @click="republierAnnonce"
          >
            Republier l'annonce
          </button>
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
            <button type="button" class="lightbox__close" aria-label="Fermer" @click.stop="fermerZoom">
              <ion-icon :icon="closeOutline" />
            </button>
            <img :src="photoZoom.donnees" alt="Photo agrandie" @click.stop />
          </div>
        </Transition>
      </template>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import {
  IonPage, IonHeader, IonToolbar, IonButtons, IonBackButton,
  IonContent, IonButton, IonIcon, toastController,
} from '@ionic/vue'
import {
  flagOutline, locationOutline, callOutline, mailOutline,
  logoWhatsapp, closeOutline,
} from 'ionicons/icons'
import { lireAnnonce, formaterPrix, changerStatut } from '@/services/annonces'
import { lireProfil } from '@/services/utilisateurs'
import { useAuthStore } from '@/stores/auth'
import { normaliserTelephone } from '@/utils/telephone'
import ModalSignalement from '@/components/ModalSignalement.vue'
import ErrorMessage from '@/components/ErrorMessage.vue'
import SkeletonLoading from '@/components/SkeletonLoading.vue'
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

let touchStartX = 0

const proprietaire = computed(() => auth.utilisateur?.uid === data.value?.annonce.proprietaireId)

const photosTriees = computed(() =>
  [...photos.value].sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0)),
)

const telephone = computed(() => {
  const brut = profile.value?.telephone || ''
  return brut ? normaliserTelephone(brut) : ''
})

const email = computed(() => profile.value?.email || '')

const initialeProprietaire = computed(() =>
  (profile.value?.nom || data.value?.annonce.proprietaireNom || 'V').charAt(0).toUpperCase(),
)

const badgeLabel = computed(() => {
  if (!data.value) return ''
  if (data.value.annonce.statut === 'conclu') {
    return data.value.annonce.typeTransaction === 'vente' ? 'Vendue' : 'Louée'
  }
  return data.value.annonce.typeTransaction === 'vente' ? 'Vente' : 'Location'
})

const badgeClass = computed(() =>
  data.value?.annonce.typeTransaction === 'location'
    ? 'hero__badge--location'
    : 'hero__badge--vente',
)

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
    erreur.value = messageErreurClient(e, 'Impossible de charger cette annonce.')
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
  if (!tel) return
  const message = encodeURIComponent(`Bonjour, je suis intéressé par « ${annonce.titre} »`)
  window.open(`https://wa.me/${tel.replace('+', '')}?text=${message}`, '_blank')
}

function appeler() {
  if (telephone.value) window.location.href = `tel:${telephone.value}`
}

function ouvrirZoom(photo: PhotoAnnonce) {
  photoZoom.value = photo
}
function fermerZoom() {
  photoZoom.value = null
}

function onTouchStart(e: TouchEvent) {
  touchStartX = e.changedTouches[0].clientX
}
function onTouchEnd(e: TouchEvent) {
  const delta = e.changedTouches[0].clientX - touchStartX
  if (Math.abs(delta) < 40) return
  const total = photosTriees.value.length
  if (total < 2) return
  if (delta > 0) {
    photoIndex.value = (photoIndex.value - 1 + total) % total
  } else {
    photoIndex.value = (photoIndex.value + 1) % total
  }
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
    const toast = await toastController.create({
      message: e instanceof Error ? e.message : 'Impossible de changer le statut',
      duration: 2200,
      position: 'top',
      cssClass: 'error-toast',
    })
    await toast.present()
  }
}

async function republierAnnonce() {
  if (!data.value) return
  try {
    await changerStatut(data.value.annonce.id, data.value.annonce.statut, 'publie')
    data.value.annonce.statut = 'publie'
    const toast = await toastController.create({
      message: 'Annonce republiée',
      duration: 2200,
      position: 'top',
      cssClass: 'success-toast',
    })
    await toast.present()
  } catch (e) {
    const toast = await toastController.create({
      message: e instanceof Error ? e.message : 'Impossible de republier',
      duration: 2200,
      position: 'top',
      cssClass: 'error-toast',
    })
    await toast.present()
  }
}
</script>

<style scoped>
/* ═════════════════════════════════════════════════════════════════════════
   PAGE
   ═════════════════════════════════════════════════════════════════════════ */

.detail-content {
  --background: var(--md-surface);
}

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
  filter: drop-shadow(0 1px 4px rgba(0, 0, 0, 0.35));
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

.detail-error {
  padding: 80px 20px 20px;
}

/* ═════════════════════════════════════════════════════════════════════════
   HERO GALLERY
   ═════════════════════════════════════════════════════════════════════════ */

.hero {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  background: var(--md-surface-container-high);
  overflow: hidden;
}

.hero__track {
  display: flex;
  width: 100%;
  height: 100%;
  transition: transform var(--duration-long) var(--ease-emphasized);
}

.hero__slide {
  position: relative;
  flex: 0 0 100%;
  width: 100%;
  height: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: zoom-in;
  overflow: hidden;
}

.hero__slide img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.hero__gradient {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(0, 0, 0, 0.30) 0%,
    rgba(0, 0, 0, 0) 28%,
    rgba(0, 0, 0, 0) 70%,
    rgba(0, 0, 0, 0.18) 100%
  );
  pointer-events: none;
}

/* Dots */
.hero__dots {
  position: absolute;
  bottom: 16px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: var(--app-radius-pill);
  background: rgba(0, 0, 0, 0.35);
  backdrop-filter: blur(8px);
}

.hero__dot {
  width: 6px;
  height: 6px;
  border-radius: var(--app-radius-pill);
  background: rgba(255, 255, 255, 0.5);
  transition:
    width var(--duration-medium) var(--ease-emphasized),
    background var(--duration-medium) var(--ease-standard);
}

.hero__dot--active {
  width: 20px;
  background: rgba(255, 255, 255, 0.95);
}

/* Badge */
.hero__badge {
  position: absolute;
  bottom: 16px;
  left: 16px;
  padding: 6px 12px;
  border-radius: var(--app-radius-pill);
  font: var(--typescale-label-sm);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  backdrop-filter: blur(10px);
  box-shadow: var(--app-elevation-1);
}

.hero__badge--vente {
  background: var(--md-tertiary-container);
  color: var(--md-on-tertiary-container);
}

.hero__badge--location {
  background: var(--md-primary-container);
  color: var(--md-on-primary-container);
}

/* ═════════════════════════════════════════════════════════════════════════
   MAIN
   ═════════════════════════════════════════════════════════════════════════ */

.detail-main {
  padding: 24px 20px calc(120px + env(safe-area-inset-bottom));
  max-width: 640px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* ─── TITRE ─── */
.detail-title__row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.detail-title__text {
  margin: 0;
  flex: 1;
  font: var(--typescale-title-lg);
  color: var(--md-on-surface);
  letter-spacing: -0.02em;
  line-height: 1.3;
}

.detail-price {
  margin: 0;
  font: var(--typescale-headline-sm);
  color: var(--md-primary);
  letter-spacing: -0.02em;
}

.detail-price__period {
  font: var(--typescale-body-md);
  color: var(--md-on-surface-variant);
  font-weight: 500;
}

/* ─── LOCALISATION ─── */
.detail-location {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 0;
  border-top: 1px solid var(--md-outline-variant);
  border-bottom: 1px solid var(--md-outline-variant);
}

.detail-location__icon {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--md-primary-container);
  color: var(--md-on-primary-container);
  flex-shrink: 0;
}
.detail-location__icon ion-icon { font-size: 18px; }

.detail-location__text {
  font: var(--typescale-body-md);
  color: var(--md-on-surface);
  font-weight: 500;
}

/* ─── SECTION ─── */
.detail-section__title {
  margin: 0 0 10px;
  font: var(--typescale-label-md);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--md-on-surface-variant);
  font-weight: 600;
}

.detail-description {
  margin: 0;
  font: var(--typescale-body-md);
  color: var(--md-on-surface);
  line-height: 1.65;
  white-space: pre-line;
}

/* ═════════════════════════════════════════════════════════════════════════
   CONTACT CARD
   ═════════════════════════════════════════════════════════════════════════ */

.contact-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px;
  border-radius: var(--app-radius-md);
  background: var(--md-surface-container-lowest);
  box-shadow: var(--app-elevation-1);
}

.contact-card__title {
  margin: 0;
  font: var(--typescale-title-md);
  color: var(--md-on-surface);
  letter-spacing: -0.01em;
}

.contact-card__owner {
  display: flex;
  align-items: center;
  gap: 12px;
}

.contact-card__avatar {
  display: grid;
  place-items: center;
  position: relative;
  width: 48px;
  height: 48px;
  flex-shrink: 0;
  overflow: hidden;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--md-primary), var(--md-primary-fixed-dim));
  color: var(--md-on-primary);
  font: var(--typescale-title-md);
  font-weight: 700;
}
.contact-card__avatar img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.contact-card__owner-body {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.contact-card__owner-name {
  font: var(--typescale-body-md);
  font-weight: 600;
  color: var(--md-on-surface);
  overflow-wrap: anywhere;
}

.contact-card__owner-meta {
  font: var(--typescale-label-md);
  color: var(--md-on-surface-variant);
  font-weight: 400;
}

.contact-card__details {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid var(--md-outline-variant);
}

.contact-card__detail {
  display: flex;
  align-items: center;
  gap: 10px;
  font: var(--typescale-body-sm);
  color: var(--md-on-surface-variant);
}
.contact-card__detail ion-icon {
  font-size: 18px;
  color: var(--md-primary);
  flex-shrink: 0;
}
.contact-card__detail a {
  color: var(--md-on-surface);
  text-decoration: none;
  font-weight: 500;
  overflow-wrap: anywhere;
}

/* ─── SIGNALER ─── */
.detail-report {
  display: flex;
  justify-content: center;
  padding-top: 8px;
}

.detail-report__btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  border: 0;
  border-radius: var(--app-radius-pill);
  background: transparent;
  color: var(--md-on-surface-variant);
  font: var(--typescale-label-md);
  cursor: pointer;
  transition: color var(--duration-short) var(--ease-standard);
}
.detail-report__btn:hover { color: var(--md-error); }
.detail-report__btn ion-icon { font-size: 16px; }

/* ═════════════════════════════════════════════════════════════════════════
   BOTTOM ACTION BAR
   ═════════════════════════════════════════════════════════════════════════ */

.detail-actionbar {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  display: grid;
  grid-template-columns: 1fr 1fr;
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

.detail-action {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 48px;
  padding: 0 20px;
  border: 1px solid transparent;
  border-radius: var(--app-radius-md);
  font: var(--typescale-label-lg);
  cursor: pointer;
  transition:
    background var(--duration-short) var(--ease-standard),
    color var(--duration-short) var(--ease-standard),
    transform var(--duration-short) var(--ease-emphasized);
  -webkit-tap-highlight-color: transparent;
}
.detail-action:disabled { opacity: 0.55; cursor: not-allowed; }
.detail-action:active:not(:disabled) { transform: scale(0.97); }
.detail-action ion-icon { font-size: 20px; }

.detail-action--primary {
  background: var(--md-primary);
  color: var(--md-on-primary);
  box-shadow: var(--app-elevation-1);
}
.detail-action--primary:hover:not(:disabled) {
  box-shadow: var(--app-elevation-2);
}

.detail-action--secondary {
  background: var(--md-secondary-container);
  color: var(--md-on-secondary-container);
}

.detail-action--outlined {
  background: transparent;
  border-color: var(--md-outline-variant);
  color: var(--md-primary);
}

.detail-action--full {
  grid-column: 1 / -1;
}

/* ═════════════════════════════════════════════════════════════════════════
   LIGHTBOX
   ═════════════════════════════════════════════════════════════════════════ */

.lightbox {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(0, 0, 0, 0.94);
}

.lightbox img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 8px;
}

.lightbox__close {
  position: absolute;
  top: calc(16px + env(safe-area-inset-top));
  right: 16px;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.16);
  color: #fff;
  cursor: pointer;
  backdrop-filter: blur(8px);
  z-index: 1001;
}
.lightbox__close ion-icon { font-size: 22px; }

.lightbox-enter-active,
.lightbox-leave-active {
  transition: opacity var(--duration-medium) var(--ease-standard);
}
.lightbox-enter-from,
.lightbox-leave-to { opacity: 0; }
</style>