<template>
  <ion-page>
    <ion-content class="detail-content" :fullscreen="true">
      <!-- Chargement -->
      <div v-if="chargement" class="detail-skeleton" aria-label="Chargement de l’annonce" aria-busy="true">
        <div class="skeleton-hero">
          <button type="button" class="icon-button icon-button--glass skeleton-back" aria-label="Retour" @click="retour">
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
          <img
            class="hero-image"
            :src="photoHero?.donnees || placeholder"
            :alt="`Photo de l'annonce ${data.annonce.titre}`"
          >
          <div class="hero-shade" aria-hidden="true" />

          <div class="hero-top">
            <button type="button" class="icon-button icon-button--glass" aria-label="Retour" @click="retour">
              <ion-icon :icon="arrowBackOutline" />
            </button>
            <div class="hero-actions">
              <button type="button" class="icon-button icon-button--glass" aria-label="Partager l'annonce" @click="partager">
                <ion-icon :icon="shareSocialOutline" />
              </button>
              <BoutonFavori
                :annonce-id="data.annonce.id"
                :titre="data.annonce.titre"
                :prix="data.annonce.prix"
                :periodicite="data.annonce.periodicite"
                :ville-nom="data.annonce.localisation.villeNom"
                :miniature="data.annonce.miniature"
                :type-transaction="data.annonce.typeTransaction"
                :categorie-id="data.annonce.categorieId"
              />
            </div>
          </div>

          <span
            class="hero-badge"
            :class="data.annonce.statut === 'conclu' ? 'badge-conclu' : (data.annonce.typeTransaction === 'vente' ? 'badge-sale' : 'badge-rent')"
          >
            {{ badgeStatut }}
          </span>

          <div v-if="photosTriees.length > 1" class="hero-pagination">
            <span class="dots" aria-hidden="true">
              <span
                v-for="(photo, index) in photosTriees"
                :key="photo.ordre ?? index"
                class="dot"
                :class="{ 'dot--active': index === photoIndex }"
              />
            </span>
            <span class="counter">{{ formaterNombre(photoIndex + 1) }}/{{ formaterNombre(photosTriees.length) }}</span>
          </div>
        </section>

        <!-- Miniatures -->
        <div v-if="photosTriees.length > 1" class="gallery-strip" aria-label="Choisir une photo">
          <button
            v-for="(photo, index) in photosTriees"
            :key="photo.ordre ?? index"
            type="button"
            class="thumbnail"
            :class="{ 'thumbnail--active': index === photoIndex }"
            :aria-label="`Afficher la photo ${index + 1}`"
            :aria-pressed="index === photoIndex"
            @click="selectionnerPhoto(photo, index)"
          >
            <img :src="photo.donnees" alt="" loading="lazy">
          </button>
        </div>

        <main class="detail-main">
          <div class="badge-row">
            <span class="pill" :class="data.annonce.typeTransaction === 'vente' ? 'pill--amber' : 'pill--primary'">
              {{ TYPES_TRANSACTION[data.annonce.typeTransaction].libelle }}
            </span>
          </div>

          <h1 class="detail-title">{{ data.annonce.titre }}</h1>
          <span v-if="categorie" class="detail-category app-badge app-badge--category">{{ categorie }}</span>

          <p class="detail-price">
            {{ formaterPrix(data.annonce.prix) }}<small v-if="data.annonce.periodicite">/{{ data.annonce.periodicite }}</small>
          </p>

          <p class="detail-location">
            <ion-icon :icon="locationOutline" aria-hidden="true" />
            <span>{{ data.annonce.localisation.villeNom }}</span>
          </p>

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
            <div class="spec-card">
              <div class="spec-icon"><ion-icon :icon="locationOutline" /></div>
              <div class="spec-copy">
                <span>Localisation</span>
                <strong>{{ data.annonce.localisation.villeNom }}</strong>
              </div>
            </div>
            <div class="spec-card">
              <div class="spec-icon"><ion-icon :icon="calendarOutline" /></div>
              <div class="spec-copy">
                <span>Publication</span>
                <strong>{{ datePublication }}</strong>
              </div>
            </div>
          </section>

          <section class="content-card description-card">
            <h2>Description</h2>
            <p>{{ data.annonce.description }}</p>
          </section>

          <!-- Propriétaire -->
          <section v-if="!proprietaire" class="content-card owner-card">
            <div class="owner-main">
              <div class="owner-avatar">
                <img
                  v-if="profile?.urlPhoto && !photoContactErreur"
                  :src="profile.urlPhoto"
                  alt=""
                  @error="photoContactErreur = true"
                >
                <span v-else>{{ initialeProprietaire }}</span>
              </div>
              <div class="owner-copy">
                <strong>{{ profile?.nom || data.annonce.proprietaireNom }}</strong>
                <span>
                  Membre Dealio
                  <ion-icon :icon="checkmarkCircle" class="owner-check" aria-hidden="true" />
                </span>
              </div>
              <span v-if="telephone" class="pill pill--success owner-fast">Répond vite</span>
            </div>

            <div class="owner-contact">
              <p v-if="telephone">
                <ion-icon :icon="callOutline" aria-hidden="true" />
                <a :href="`tel:${telephone}`">{{ formaterTelephone(telephone) }}</a>
              </p>
              <p v-if="email">
                <ion-icon :icon="mailOutline" aria-hidden="true" />
                <a :href="`mailto:${email}`">{{ email }}</a>
              </p>
            </div>
          </section>

          <button
            v-if="!proprietaire"
            type="button"
            class="report-link"
            @click="modal = true"
          >
            <ion-icon :icon="flagOutline" aria-hidden="true" />
            Signaler cette annonce
          </button>

          <div v-else class="owner-note">
            <ion-icon :icon="informationCircleOutline" aria-hidden="true" />
            <span>Vous êtes le propriétaire de cette annonce.</span>
          </div>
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

    <!-- Barre d'action fixe -->
    <footer v-if="data && !photoZoom" class="detail-dock">
      <template v-if="!proprietaire">
        <template v-if="telephone">
          <button type="button" class="app-btn dock-btn dock-btn--whatsapp" @click="contacterWhatsApp">
            <ion-icon :icon="logoWhatsapp" aria-hidden="true" />
            WhatsApp
          </button>
          <button type="button" class="app-btn dock-btn dock-btn--call" @click="appeler">
            <ion-icon :icon="callOutline" aria-hidden="true" />
            Appeler
          </button>
        </template>
        <a
          v-else-if="email"
          :href="`mailto:${email}`"
          class="app-btn app-btn--primary dock-btn dock-btn--wide"
        >
          <ion-icon :icon="mailOutline" aria-hidden="true" />
          Envoyer un email
        </a>
        <button v-else type="button" class="app-btn dock-btn dock-btn--wide" disabled>
          Contact indisponible
        </button>
      </template>

      <template v-else>
        <RouterLink
          :to="`/annonces/${data.annonce.id}/modifier`"
          class="app-btn app-btn--ghost dock-btn"
        >
          <ion-icon :icon="createOutline" aria-hidden="true" />
          Modifier
        </RouterLink>
        <button
          v-if="data.annonce.statut === 'publie'"
          type="button"
          class="app-btn app-btn--primary dock-btn"
          @click="conclureAnnonce"
        >
          <ion-icon :icon="checkmarkDoneOutline" aria-hidden="true" />
          {{ data.annonce.typeTransaction === 'vente' ? 'Vendue' : 'Louée' }}
        </button>
        <button
          v-else
          type="button"
          class="app-btn app-btn--primary dock-btn"
          @click="republierAnnonce"
        >
          <ion-icon :icon="refreshOutline" aria-hidden="true" />
          Republier
        </button>
      </template>
    </footer>

    <ModalSignalement
      v-if="modal && data"
      :annonce-id="data.annonce.id"
      :annonce-titre="data.annonce.titre"
      :annonce-miniature="data.annonce.miniature"
      @close="modal = false"
    />
  </ion-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import {
  IonPage, IonContent, IonIcon, IonSkeletonText, toastController,
} from '@ionic/vue'
import {
  arrowBackOutline, calendarOutline, callOutline, checkmarkCircle, checkmarkDoneOutline,
  closeOutline, createOutline, flagOutline, informationCircleOutline, locationOutline,
  logoWhatsapp, mailOutline, pricetagsOutline, refreshOutline, shareSocialOutline,
  swapHorizontalOutline,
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
const photoZoom = ref<PhotoAnnonce | null>(null)
const photoIndex = ref(0)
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
const initialeProprietaire = computed(() =>
  (profile.value?.nom || data.value?.annonce.proprietaireNom || 'V').charAt(0).toUpperCase(),
)

const badgeStatut = computed(() => {
  const annonce = data.value?.annonce
  if (!annonce) return ''
  if (annonce.statut === 'conclu') return annonce.typeTransaction === 'vente' ? 'Vendue' : 'Louée'
  return TYPES_TRANSACTION[annonce.typeTransaction].libelle
})

const datePublication = computed(() => formaterDateRelative(data.value?.annonce.publieLe) || 'Récemment')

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

function contacterWhatsApp() {
  const annonce = data.value?.annonce
  if (!annonce) return
  const tel = normaliserTelephone(profile.value?.telephone || '')
  if (!tel) {
    void afficherToast("Le numéro de téléphone du vendeur n'est pas disponible.", 'error-toast')
    return
  }
  const message = encodeURIComponent(`Bonjour, je suis intéressé par « ${annonce.titre} »`)
  window.open(`https://wa.me/${tel.replace('+', '')}?text=${message}`, '_blank')
}

function appeler() {
  if (telephone.value) window.location.href = `tel:${telephone.value}`
}

async function partager() {
  if (!data.value) return
  const url = window.location.href
  const payload = {
    title: data.value.annonce.titre,
    text: `Découvrez cette annonce sur Dealio : ${data.value.annonce.titre}`,
    url,
  }

  try {
    if (navigator.share) {
      await navigator.share(payload)
      return
    }
    await navigator.clipboard.writeText(url)
    await afficherToast('Lien de l’annonce copié', 'success-toast')
  } catch {
    // Partage annulé par l'utilisateur : rien à signaler.
  }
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
  cursor: zoom-in;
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

.hero-actions {
  display: flex;
  align-items: center;
  gap: 9px;
}

.hero-badge {
  position: absolute;
  left: 14px;
  bottom: 14px;
  z-index: 3;
  padding: 6px 12px;
  border-radius: var(--app-radius-pill);
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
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

/* Miniatures */
.gallery-strip {
  display: flex;
  gap: 9px;
  overflow-x: auto;
  padding: 12px 16px 2px;
  scrollbar-width: none;
  background: var(--app-bg);
}

.gallery-strip::-webkit-scrollbar { display: none; }

.thumbnail {
  flex: 0 0 68px;
  width: 68px;
  height: 58px;
  padding: 0;
  overflow: hidden;
  border: 2px solid transparent;
  border-radius: var(--app-radius-md);
  background: var(--app-field-background);
  cursor: pointer;
  opacity: 0.7;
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

.badge-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.pill--amber {
  background: var(--app-amber-soft);
  color: var(--app-amber);
}

.detail-title {
  margin: 0 0 8px;
  color: var(--app-text);
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -0.035em;
  line-height: 1.25;
}

.detail-category {
  display: inline-flex;
  margin: 0 0 12px;
  padding: 4px 9px;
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

.detail-location {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0 0 20px;
  color: var(--app-text-secondary);
  font-size: 13px;
  font-weight: 600;
}

.detail-location ion-icon {
  color: var(--app-primary);
  font-size: 17px;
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

/* Propriétaire */
.owner-main {
  display: flex;
  align-items: center;
  gap: 12px;
}

.owner-avatar {
  position: relative;
  display: grid;
  place-items: center;
  width: 54px;
  height: 54px;
  flex: 0 0 54px;
  overflow: hidden;
  border-radius: 50%;
  background: var(--app-primary-soft);
  color: var(--app-primary);
  font-size: 20px;
  font-weight: 800;
}

.owner-avatar img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.owner-copy {
  display: grid;
  flex: 1;
  gap: 3px;
  min-width: 0;
}

.owner-copy strong {
  overflow: hidden;
  color: var(--app-text);
  font-size: 16px;
  font-weight: 800;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.owner-copy span {
  display: flex;
  align-items: center;
  gap: 5px;
  color: var(--app-text-secondary);
  font-size: 12px;
  font-weight: 600;
}

.owner-check {
  color: var(--app-accent);
  font-size: 14px;
}

.owner-fast {
  flex: 0 0 auto;
  font-size: 10px;
}

.owner-contact {
  display: grid;
  gap: 7px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--app-border);
}

.owner-contact p {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
  margin: 0;
  color: var(--app-text-secondary);
  font-size: 12px;
}

.owner-contact ion-icon {
  flex: 0 0 auto;
  color: var(--app-primary);
  font-size: 17px;
}

.owner-contact a {
  overflow: hidden;
  color: var(--app-text);
  font-weight: 600;
  text-decoration: none;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.report-link {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  width: 100%;
  min-height: 46px;
  margin-top: 6px;
  border: 0;
  border-radius: var(--app-radius-md);
  background: transparent;
  color: var(--app-text-secondary);
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

.report-link ion-icon {
  font-size: 17px;
}

.owner-note {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 13px 14px;
  border-radius: var(--app-radius-md);
  background: var(--app-primary-soft);
  color: var(--app-primary);
  font-size: 12px;
  font-weight: 600;
}

.owner-note ion-icon {
  flex: 0 0 auto;
  font-size: 18px;
}

/* ------------------------------------------------------------------ */
/* Dock d'action                                                       */
/* ------------------------------------------------------------------ */
.detail-dock {
  display: flex;
  gap: 10px;
  padding: 11px 16px calc(11px + env(safe-area-inset-bottom));
  border-top: 1px solid var(--app-border);
  background: var(--app-surface);
  box-shadow: var(--app-shadow-dock);
}

.dock-btn {
  flex: 1;
  min-height: 52px;
  font-size: 15px;
}

.dock-btn--wide {
  flex: 1 1 100%;
}

.dock-btn--whatsapp {
  background: var(--app-whatsapp);
  color: #ffffff;
  box-shadow: 0 8px 20px rgba(37, 211, 102, 0.28);
}

.dock-btn--call {
  background: var(--app-primary);
  color: #ffffff;
  box-shadow: 0 8px 20px rgba(30, 58, 138, 0.24);
}

.ion-palette-dark .dock-btn--call {
  color: #0b1c30;
  box-shadow: none;
}

.dock-btn ion-icon {
  font-size: 20px;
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

.sk--short { width: 40%; height: 12px; }
.sk--title { width: 82%; height: 25px; }
.sk--price { width: 56%; height: 30px; margin-bottom: 22px; }
.sk--block { width: 100%; height: 150px; margin-top: 8px; }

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

.lightbox-close ion-icon { font-size: 23px; }

.lightbox-enter-active,
.lightbox-leave-active { transition: opacity 0.26s ease; }
.lightbox-enter-from,
.lightbox-leave-to { opacity: 0; }

@media (max-width: 360px) {
  .detail-title { font-size: 21px; }
  .detail-price { font-size: 24px; }
  .spec-copy strong { font-size: 12px; }
}
</style>
