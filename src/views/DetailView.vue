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

    <ion-content v-if="data" class="detail-content">
      <!-- HERO -->
      <div class="hero">
        <img :src="photoHero?.donnees || placeholder" alt="Photo principale de l'annonce">
        <div class="hero-overlay">
          <span class="badge">{{ data.annonce.statut === 'conclu' ? (data.annonce.typeTransaction === 'vente' ? 'Vendue' : 'Louée') : TYPES_TRANSACTION[data.annonce.typeTransaction].libelle }}</span>
        </div>
      </div>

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

        <!-- Galerie : TOUTES les photos (hero incluse) -->
        <section v-if="photosTriees.length" class="section">
          <h2>Photos</h2>
          <div class="thumbnail-grid">
            <button
              v-for="(photo, i) in photosTriees"
              :key="photo.ordre ?? i"
              type="button"
              class="thumbnail"
              @click="ouvrirZoom(photo)"
            >
              <img :src="photo.donnees" :alt="`Photo ${i + 1}`" loading="lazy">
            </button>
          </div>
        </section>

        <!-- CONTACT : nom + téléphone + email -->
        <section v-if="!proprietaire" class="contact-section">
          <h2>Contact</h2>

          <div class="info-row">
            <ion-icon :icon="personOutline" class="info-icon" />
            <span>{{ data.annonce.proprietaireNom }}</span>
          </div>

          <div v-if="telephone" class="info-row">
            <ion-icon :icon="callOutline" class="info-icon" />
            <a :href="`tel:${telephone}`" class="info-link">{{ formaterTelephone(telephone) }}</a>
          </div>

          <div v-if="email" class="info-row">
            <ion-icon :icon="mailOutline" class="info-icon" />
            <a :href="`mailto:${email}`" class="info-link">{{ email }}</a>
          </div>
        </section>
      </main>

      <!-- Barre d'actions fixe : WhatsApp + Appeler uniquement -->
      <div v-if="!proprietaire && telephone" class="action-bar">
        <ion-button expand="block" class="btn-primary" @click="contacter">
          <ion-icon :icon="logoWhatsapp" slot="start" />
          WhatsApp
        </ion-button>
        <ion-button expand="block" fill="solid" class="btn-secondary" @click="appeler">
          <ion-icon :icon="callOutline" slot="start" />
          Appeler
        </ion-button>
      </div>

      <!-- Actions du propriétaire ou actions de contact -->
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
  flagOutline, locationOutline, personOutline,
  callOutline, mailOutline, logoWhatsapp, closeOutline,
} from 'ionicons/icons'
import { lireAnnonce, formaterPrix, changerStatut } from '@/services/annonces'
import { lireProfil } from '@/services/utilisateurs'
import { TYPES_TRANSACTION } from '@/constants/typesTransaction'
import { useAuthStore } from '@/stores/auth'
import { normaliserTelephone } from '@/utils/telephone'
import ModalSignalement from '@/components/ModalSignalement.vue'
import BoutonFavori from '@/components/BoutonFavori.vue'
import placeholder from '@/assets/images/placeholder-annonce.svg'
import type { Annonce, PhotoAnnonce } from '@/types/annonce'
import type { Utilisateur } from '@/types/utilisateur'
import type { AvecId } from '@/types/common'

const route = useRoute()
const auth = useAuthStore()
const data = ref<{ annonce: AvecId<Annonce>; photos: PhotoAnnonce[] } | null>(null)
const photos = ref<PhotoAnnonce[]>([])
const profile = ref<Utilisateur | null>(null)
const modal = ref(false)
const photoZoom = ref<PhotoAnnonce | null>(null)
const proprietaire = computed(() => auth.utilisateur?.uid === data.value?.annonce.proprietaireId)

const photosTriees = computed(() =>
  [...photos.value].sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0)),
)
const photoHero = computed(() => photosTriees.value[0] ?? null)

const telephone = computed(() => {
  const brut = profile.value?.telephone || ''
  return brut ? normaliserTelephone(brut) : ''
})
const email = computed(() => profile.value?.email || '')

onMounted(async () => {
  data.value = await lireAnnonce(String(route.params.id))
  photos.value = data.value.photos
  profile.value = await lireProfil(data.value.annonce.proprietaireId)
})

function formaterTelephone(tel: string): string {
  const nettoye = tel.replace(/\s+/g, '')
  const m = nettoye.match(/^\+261(\d{2})(\d{2})(\d{3})(\d{2})$/)
  if (m) return `+261 ${m[1]} ${m[2]} ${m[3]} ${m[4]}`
  return nettoye
}

function contacter() {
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

function ouvrirZoom(photo: PhotoAnnonce) { photoZoom.value = photo }
function fermerZoom() { photoZoom.value = null }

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
  --padding-bottom: 96px;
}

/* ---------- Hero ---------- */
.hero {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  background: #f2f3f6;
}
.hero img { width: 100%; height: 100%; object-fit: cover; display: block; }
.hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0,0,0,.35) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 70%, rgba(0,0,0,.15) 100%);
  pointer-events: none;
}
.badge {
  position: absolute;
  bottom: 16px;
  left: 16px;
  background: #fff;
  color: #111827;
  border-radius: 999px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: .3px;
  text-transform: uppercase;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
}

/* ---------- Body ---------- */
.content {
  padding: 24px 20px 32px;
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

/* ---------- Section contact ---------- */
.contact-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 20px;
  border-top: 1px solid #f0f1f4;
  margin-bottom: 24px;
}
.contact-section h2 {
  margin: 0 0 4px;
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: #6b7280;
}

/* ---------- Action bar fixe ---------- */
.action-bar {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  padding: 12px 20px calc(12px + env(safe-area-inset-bottom));
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(16px);
  border-top: 1px solid #f0f1f4;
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
.btn-secondary { --background: #f2f3f6; --background-activated: #e5e7ed; --color: #111827; }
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