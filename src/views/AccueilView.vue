<template>
  <ion-page>
    <ion-content class="accueil-content" :fullscreen="true">
      <ion-refresher slot="fixed" @ion-refresh="rafraichir">
        <ion-refresher-content />
      </ion-refresher>

      <!-- ═════════ HEADER STICKY M3 ═════════ -->
      <header class="accueil-header">
        <div class="accueil-header__top">
          <div class="accueil-brand">
            <img src="/icon-app.png" alt="" class="accueil-brand__logo" />
            <span class="accueil-brand__name">Dealio</span>
          </div>

          <button
            type="button"
            class="accueil-notif"
            aria-label="Notifications"
            @click="router.push('/notifications')"
          >
            <ion-icon :icon="notificationsOutline" />
            <span v-if="notifications.nombre > 0" class="accueil-notif__dot" />
          </button>
        </div>

        <!-- Search bar M3 -->
        <div class="accueil-search">
          <ion-icon :icon="searchOutline" class="accueil-search__icon" />
          <input
            v-model="recherche"
            type="text"
            class="accueil-search__input"
            placeholder="Rechercher à Madagascar (villa, 4x4, iPhone…)"
          />
          <button
            type="button"
            class="accueil-search__filter"
            aria-label="Ouvrir les filtres"
            @click="ouvrirFiltres = true"
          >
            <ion-icon :icon="optionsOutline" />
          </button>
        </div>

        <!-- Chips catégorie -->
        <div class="accueil-chips">
          <button
            type="button"
            class="chip"
            :class="{ 'chip--active': !filtres.typeTransaction }"
            @click="filtrerType(undefined)"
          >
            Tout
          </button>
          <button
            type="button"
            class="chip"
            :class="{ 'chip--active': filtres.typeTransaction === 'vente' }"
            @click="filtrerType('vente')"
          >
            Vente
          </button>
          <button
            type="button"
            class="chip"
            :class="{ 'chip--active': filtres.typeTransaction === 'location' }"
            @click="filtrerType('location')"
          >
            Location
          </button>
        </div>
      </header>

      <!-- ═════════ CONTENU ═════════ -->
      <main class="accueil-main">
        <!-- Titre -->
        <div class="accueil-title-row">
          <h1 class="accueil-title">À la une</h1>
          <span class="accueil-location">
            <ion-icon :icon="locationOutline" />
            Madagascar
          </span>
        </div>

        <SkeletonLoading v-if="chargement" variant="card" :lignes="3" />

        <ErrorMessage
          v-else-if="erreur"
          :message="erreur"
          retry-label="Réessayer"
          @retry="charger(true)"
        />

        <EmptyState
          v-else-if="!annonces.length"
          titre="Aucune annonce"
          message="Il n'y a encore aucune annonce à découvrir."
          action-label="Créer une annonce"
          :icon-name="searchOutline"
          @action="router.push('/publier')"
        />

        <div v-else class="accueil-grid">
          <article
            v-for="(annonce, index) in annonces"
            :key="annonce.id"
            class="annonce-card"
            :style="{ animationDelay: `${index * 60}ms` }"
            @click="router.push(`/annonces/${annonce.id}`)"
          >
            <div class="annonce-card__media">
              <img
                :src="annonce.miniature || placeholder"
                :alt="annonce.titre"
                loading="lazy"
              />
              <div class="annonce-card__overlay" aria-hidden="true" />

              <span
                class="annonce-card__badge"
                :class="annonce.typeTransaction === 'location'
                  ? 'annonce-card__badge--location'
                  : 'annonce-card__badge--vente'"
              >
                {{ TYPES_TRANSACTION[annonce.typeTransaction].libelle }}
              </span>

              <div class="annonce-card__fav" @click.stop>
                <BoutonFavori
                  :annonce-id="annonce.id"
                  :titre="annonce.titre"
                  :prix="annonce.prix"
                  :periodicite="annonce.periodicite"
                  :ville-nom="annonce.localisation.villeNom"
                  :miniature="annonce.miniature"
                />
              </div>
            </div>

            <div class="annonce-card__body">
              <p class="annonce-card__meta">{{ annonce.localisation.villeNom }}</p>

              <h3 class="annonce-card__title">{{ annonce.titre }}</h3>

              <p class="annonce-card__price">
                {{ formaterPrix(annonce.prix) }}
                <span v-if="annonce.periodicite" class="annonce-card__period">
                  / {{ annonce.periodicite }}
                </span>
              </p>
            </div>
          </article>
        </div>

        <ion-infinite-scroll v-if="!fin" @ion-infinite="chargerPlus">
          <ion-infinite-scroll-content />
        </ion-infinite-scroll>
      </main>

      <ModalFiltres
        :is-open="ouvrirFiltres"
        :filtres="filtres"
        @close="ouvrirFiltres = false"
        @appliquer="appliquerFiltres"
        @reinitialiser="reinitialiserFiltres"
      />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  IonPage,
  IonContent,
  IonIcon,
  IonRefresher,
  IonRefresherContent,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
} from '@ionic/vue'
import {
  optionsOutline,
  notificationsOutline,
  searchOutline,
  locationOutline,
} from 'ionicons/icons'
import SkeletonLoading from '@/components/SkeletonLoading.vue'
import ErrorMessage from '@/components/ErrorMessage.vue'
import EmptyState from '@/components/EmptyState.vue'
import BoutonFavori from '@/components/BoutonFavori.vue'
import ModalFiltres from '@/components/ModalFiltres.vue'
import placeholder from '@/assets/images/placeholder-annonce.svg'
import {
  listerAnnonces,
  formaterPrix,
  type FiltresAnnonces,
  type ResultatListe,
} from '@/services/annonces'
import { TYPES_TRANSACTION } from '@/constants/typesTransaction'
import { useNotificationsStore } from '@/stores/notifications'
import { messageErreurClient } from '@/utils/errors'
import type { AvecId } from '@/types/common'
import type { Annonce } from '@/types/annonce'

const router = useRouter()
const notifications = useNotificationsStore()

const annonces = ref<AvecId<Annonce>[]>([])
const chargement = ref(true)
const erreur = ref('')
const fin = ref(false)
const recherche = ref('')
const ouvrirFiltres = ref(false)
const filtres = ref<FiltresAnnonces>({})

let curseur: any = null

async function charger(reset = false) {
  if (reset) {
    curseur = null
    annonces.value = []
  }
  chargement.value = reset
  erreur.value = ''
  try {
    const r: ResultatListe = await listerAnnonces(filtres.value, curseur)
    annonces.value.push(...r.annonces)
    curseur = r.curseur
    fin.value = !r.curseur || r.annonces.length === 0
  } catch (e) {
    erreur.value = messageErreurClient(e, 'Impossible de charger les annonces')
  } finally {
    chargement.value = false
  }
}

async function chargerPlus(e: any) {
  await charger(false)
  e.target.complete()
}

async function rafraichir(e: any) {
  await charger(true)
  e.target.complete()
}

async function filtrerType(type: 'vente' | 'location' | undefined) {
  filtres.value = {
    ...filtres.value,
    ...(type ? { typeTransaction: type } : { typeTransaction: undefined }),
  }
  await charger(true)
}

async function appliquerFiltres(nouveauxFiltres: FiltresAnnonces) {
  filtres.value = nouveauxFiltres
  ouvrirFiltres.value = false
  await charger(true)
}

async function reinitialiserFiltres() {
  filtres.value = {}
  ouvrirFiltres.value = false
  await charger(true)
}

onMounted(() => charger(true))
</script>

<style scoped>
/* ═════════════════════════════════════════════════════════════════════════
   PAGE
   ═════════════════════════════════════════════════════════════════════════ */

.accueil-content {
  --background: var(--md-surface);
}

/* ═════════════════════════════════════════════════════════════════════════
   HEADER STICKY
   ═════════════════════════════════════════════════════════════════════════ */

.accueil-header {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: calc(env(safe-area-inset-top) + 14px) 16px 12px;
  background: color-mix(in srgb, var(--md-surface-container-lowest) 94%, transparent);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--md-outline-variant);
}

.accueil-header__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.accueil-brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.accueil-brand__logo {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  object-fit: cover;
  box-shadow: var(--app-elevation-1);
}

.accueil-brand__name {
  font: var(--typescale-title-lg);
  color: var(--md-primary);
  letter-spacing: -0.02em;
}

.accueil-notif {
  position: relative;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--md-surface-container-low);
  color: var(--md-on-surface);
  cursor: pointer;
  transition:
    background var(--duration-short) var(--ease-standard),
    transform var(--duration-short) var(--ease-emphasized);
  -webkit-tap-highlight-color: transparent;
}
.accueil-notif:active { transform: scale(0.92); }
.accueil-notif ion-icon { font-size: 22px; }

.accueil-notif__dot {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--md-error);
  border: 2px solid var(--md-surface-container-lowest);
  animation: m3-scale-in var(--duration-medium) var(--ease-emphasized) both;
}

/* ═════════════════════════════════════════════════════════════════════════
   SEARCH BAR
   ═════════════════════════════════════════════════════════════════════════ */

.accueil-search {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 48px;
  padding: 0 6px 0 14px;
  background: var(--md-surface-container-low);
  border: 1px solid transparent;
  border-radius: var(--app-radius-sm);
  transition:
    background var(--duration-short) var(--ease-standard),
    border-color var(--duration-short) var(--ease-standard);
}
.accueil-search:focus-within {
  background: var(--md-surface-container-lowest);
  border-color: var(--md-primary);
}

.accueil-search__icon {
  font-size: 20px;
  color: var(--md-on-surface-variant);
  flex-shrink: 0;
}

.accueil-search__input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  font: var(--typescale-body-md);
  color: var(--md-on-surface);
  padding: 0;
}
.accueil-search__input::placeholder {
  color: var(--md-on-surface-variant);
  opacity: 0.7;
}

.accueil-search__filter {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 0;
  border-radius: 10px;
  background: var(--md-surface-container-lowest);
  color: var(--md-primary);
  cursor: pointer;
  flex-shrink: 0;
  box-shadow: var(--app-elevation-1);
  transition: transform var(--duration-short) var(--ease-emphasized);
}
.accueil-search__filter:active { transform: scale(0.92); }
.accueil-search__filter ion-icon { font-size: 18px; }

/* ═════════════════════════════════════════════════════════════════════════
   CHIPS
   ═════════════════════════════════════════════════════════════════════════ */

.accueil-chips {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
  padding-bottom: 2px;
  margin: 0 -16px;
  padding-left: 16px;
  padding-right: 16px;
}
.accueil-chips::-webkit-scrollbar { display: none; }

.chip {
  flex: 0 0 auto;
  height: 34px;
  padding: 0 16px;
  border: 1px solid var(--md-outline-variant);
  border-radius: var(--app-radius-pill);
  background: var(--md-surface-container-lowest);
  color: var(--md-on-surface-variant);
  font: var(--typescale-label-md);
  cursor: pointer;
  transition:
    background var(--duration-short) var(--ease-standard),
    color var(--duration-short) var(--ease-standard),
    border-color var(--duration-short) var(--ease-standard),
    transform var(--duration-short) var(--ease-emphasized);
  -webkit-tap-highlight-color: transparent;
}
.chip:active { transform: scale(0.96); }

.chip--active {
  background: var(--md-primary-container);
  color: var(--md-on-primary-container);
  border-color: transparent;
}

/* ═════════════════════════════════════════════════════════════════════════
   MAIN
   ═════════════════════════════════════════════════════════════════════════ */

.accueil-main {
  padding: 20px 16px calc(120px + env(safe-area-inset-bottom));
  max-width: 720px;
  margin: 0 auto;
}

.accueil-title-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.accueil-title {
  margin: 0;
  font: var(--typescale-headline-sm);
  color: var(--md-on-surface);
  letter-spacing: -0.02em;
}

.accueil-location {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font: var(--typescale-label-md);
  color: var(--md-primary);
}
.accueil-location ion-icon { font-size: 14px; }

/* ═════════════════════════════════════════════════════════════════════════
   GRID
   ═════════════════════════════════════════════════════════════════════════ */

.accueil-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
}

@media (min-width: 640px) {
  .accueil-grid { grid-template-columns: repeat(2, 1fr); }
}

/* ═════════════════════════════════════════════════════════════════════════
   CARD
   ═════════════════════════════════════════════════════════════════════════ */

.annonce-card {
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: var(--app-radius-md);
  background: var(--md-surface-container-lowest);
  box-shadow: var(--app-elevation-1);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  animation: m3-fade-up var(--duration-emphasized) var(--ease-emphasized) both;
  transition:
    transform var(--duration-medium) var(--ease-emphasized),
    box-shadow var(--duration-medium) var(--ease-standard);
}

.annonce-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--app-elevation-3);
}
.annonce-card:active {
  transform: scale(0.98);
  box-shadow: var(--app-elevation-1);
}

/* ─── MEDIA ─── */
.annonce-card__media {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 10;
  background: var(--md-surface-container);
  overflow: hidden;
}

.annonce-card__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform var(--duration-long) var(--ease-emphasized);
}
.annonce-card:hover .annonce-card__media img {
  transform: scale(1.04);
}

.annonce-card__overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(0, 0, 0, 0.14) 0%,
    rgba(0, 0, 0, 0) 32%,
    rgba(0, 0, 0, 0) 70%,
    rgba(0, 0, 0, 0.18) 100%
  );
  pointer-events: none;
}

/* ─── BADGE ─── */
.annonce-card__badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 5px 11px;
  border-radius: var(--app-radius-pill);
  font: var(--typescale-label-sm);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  box-shadow: var(--app-elevation-1);
}

.annonce-card__badge--vente {
  background: var(--md-tertiary-container);
  color: var(--md-on-tertiary-container);
}

.annonce-card__badge--location {
  background: var(--md-primary-container);
  color: var(--md-on-primary-container);
}

/* ─── FAV ─── */
.annonce-card__fav {
  position: absolute;
  top: 12px;
  right: 12px;
}

/* ─── BODY ─── */
.annonce-card__body {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 14px;
}

.annonce-card__meta {
  margin: 0;
  font: var(--typescale-label-sm);
  color: var(--md-on-surface-variant);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-weight: 600;
}

.annonce-card__title {
  margin: 0;
  font: var(--typescale-title-md);
  color: var(--md-on-surface);
  letter-spacing: -0.01em;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.3;
}

.annonce-card__price {
  margin: 2px 0 0;
  font: var(--typescale-title-lg);
  color: var(--md-primary);
  letter-spacing: -0.02em;
  font-weight: 700;
}

.annonce-card__period {
  font: var(--typescale-label-md);
  color: var(--md-on-surface-variant);
  font-weight: 500;
  margin-left: 2px;
}
</style>