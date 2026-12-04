<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar class="home-toolbar">
        <div class="home-header-inner">
          <div class="brand-row">
            <button type="button" class="brand" aria-label="Dealio — Accueil" @click="router.push('/accueil')">
              <img src="/icon-app.png" alt="" class="brand-logo">
              <span class="brand-name">Dealio</span>
            </button>

            <button type="button" class="app-icon-button notif-button" aria-label="Notifications" @click="router.push('/notifications')">
              <ion-icon :icon="notificationsOutline" />
              <span v-if="notifications.nombre > 0" class="notif-dot" />
            </button>
          </div>

          <div class="search-row">
            <div class="search-bar">
              <ion-icon :icon="searchOutline" class="search-icon" />
              <input
                v-model="recherche"
                type="search"
                class="search-input"
                placeholder="Rechercher à Madagascar (villa, 4x4...)"
                aria-label="Rechercher une annonce"
              >
              <button v-if="recherche" type="button" class="search-clear" aria-label="Effacer la recherche" @click="recherche = ''">
                <ion-icon :icon="closeCircle" />
              </button>
            </div>
            <button type="button" class="filter-button" aria-label="Ouvrir les filtres" @click="ouvrirFiltres = true">
              <ion-icon :icon="optionsOutline" />
            </button>
          </div>

          <div class="chips-row no-scrollbar">
            <button
              type="button"
              class="app-chip"
              :class="{ 'app-chip--active': !filtres.categorieId && !filtres.typeTransaction }"
              @click="choisirTout"
            >
              Tout
            </button>
            <button
              v-for="categorie in categories"
              :key="categorie.id"
              type="button"
              class="app-chip"
              :class="{ 'app-chip--active': filtres.categorieId === categorie.id }"
              @click="choisirCategorie(categorie.id)"
            >
              {{ categorie.libelle }}
            </button>
            <button
              type="button"
              class="app-chip"
              :class="{ 'app-chip--active': filtres.typeTransaction === 'location' }"
              @click="choisirTransaction('location')"
            >
              Location
            </button>
            <button
              type="button"
              class="app-chip"
              :class="{ 'app-chip--active': filtres.typeTransaction === 'vente' }"
              @click="choisirTransaction('vente')"
            >
              Vente
            </button>
          </div>
        </div>
      </ion-toolbar>
    </ion-header>

    <ion-content class="accueil-content" :scroll-y="true">
      <ion-refresher slot="fixed" @ion-refresh="rafraichir">
        <ion-refresher-content />
      </ion-refresher>

      <main class="accueil-main">
        <div class="section-head">
          <h1 class="section-title">À la une</h1>
          <span class="section-place">
            <ion-icon :icon="locationOutline" />
            Madagascar
          </span>
        </div>

        <SkeletonLoading v-if="chargement" :lignes="6" />

        <ErrorMessage v-else-if="erreur" :message="erreur" />

        <EmptyState
          v-else-if="!annonces.length"
          titre="Aucune annonce"
          message="Il n'y a encore aucune annonce à découvrir."
          action-label="Créer une annonce"
          @action="router.push('/publier')"
        />

        <div v-else-if="!annoncesFiltrees.length" class="no-results">
          <ion-icon :icon="searchOutline" />
          <h2>Aucun résultat</h2>
          <p>Aucune annonce ne correspond à « {{ recherche }} ».</p>
          <button type="button" class="app-chip" @click="recherche = ''">Effacer la recherche</button>
        </div>

        <div v-else class="grid">
          <article
            v-for="annonce in annoncesFiltrees"
            :key="annonce.id"
            class="listing-card"
            @click="router.push(`/annonces/${annonce.id}`)"
          >
            <div class="card-media">
              <img :src="annonce.miniature || placeholder" :alt="annonce.titre" loading="lazy">
              <div class="media-overlay" aria-hidden="true" />

              <span
                class="type-badge app-badge"
                :class="annonce.typeTransaction === 'location' ? 'type-badge--location' : 'type-badge--vente'"
              >
                {{ TYPES_TRANSACTION[annonce.typeTransaction].libelle }}
              </span>

              <div class="card-favorite">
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

            <div class="card-body">
              <div class="meta-row">
                <span class="meta-category">
                  {{ categorieLibelle(annonce.categorieId) }} • {{ annonce.localisation.villeNom }}
                </span>
                <span class="meta-time">{{ formaterDateRelative(annonce.publieLe) }}</span>
              </div>

              <h3 class="card-title">{{ annonce.titre }}</h3>

              <p class="price-block" :class="{ 'price-block--rent': annonce.typeTransaction === 'location' }">
                {{ formaterPrix(annonce.prix) }}<small v-if="annonce.periodicite"> / {{ annonce.periodicite }}</small>
              </p>

              <div class="location-row">
                <ion-icon :icon="locationOutline" />
                <span>{{ annonce.localisation.villeNom }}</span>
              </div>
            </div>
          </article>
        </div>

        <ion-infinite-scroll v-if="!fin && !recherche" @ion-infinite="chargerPlus">
          <ion-infinite-scroll-content />
        </ion-infinite-scroll>
      </main>
    </ion-content>

    <ModalFiltres
      :is-open="ouvrirFiltres"
      :filtres="filtres"
      @close="ouvrirFiltres = false"
      @appliquer="appliquerFiltres"
      @reinitialiser="reinitialiserFiltres"
    />
  </ion-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  IonPage, IonHeader, IonToolbar, IonContent, IonIcon,
  IonRefresher, IonRefresherContent,
  IonInfiniteScroll, IonInfiniteScrollContent,
  type InfiniteScrollCustomEvent, type RefresherCustomEvent,
} from '@ionic/vue'
import {
  closeCircle, locationOutline, notificationsOutline, optionsOutline, searchOutline,
} from 'ionicons/icons'
import SkeletonLoading from '@/components/SkeletonLoading.vue'
import ErrorMessage from '@/components/ErrorMessage.vue'
import EmptyState from '@/components/EmptyState.vue'
import BoutonFavori from '@/components/BoutonFavori.vue'
import ModalFiltres from '@/components/ModalFiltres.vue'
import placeholder from '@/assets/images/placeholder-annonce.svg'
import {
  listerAnnonces, formaterPrix, formaterDateRelative,
  type FiltresAnnonces, type ResultatListe,
} from '@/services/annonces'
import { listerCategories } from '@/services/categories'
import { TYPES_TRANSACTION } from '@/constants/typesTransaction'
import { messageErreurClient } from '@/utils/errors'
import { useNotificationsStore } from '@/stores/notifications'
import type { AvecId } from '@/types/common'
import type { Annonce } from '@/types/annonce'
import type { Categorie } from '@/types/categorie'

const router = useRouter()
const notifications = useNotificationsStore()

const annonces = ref<AvecId<Annonce>[]>([])
const categories = ref<AvecId<Categorie>[]>([])
const chargement = ref(true)
const erreur = ref('')
const fin = ref(false)
const recherche = ref('')
const ouvrirFiltres = ref(false)
const filtres = ref<FiltresAnnonces>({})
let curseur: ResultatListe['curseur'] = null

const categoriesParId = computed(() => {
  const map = new Map<string, string>()
  categories.value.forEach((categorie) => map.set(categorie.id, categorie.libelle))
  return map
})

const annoncesFiltrees = computed(() => {
  const requete = recherche.value.trim().toLowerCase()
  if (!requete) return annonces.value
  return annonces.value.filter((annonce) => {
    const texte = [
      annonce.titre,
      annonce.description,
      annonce.localisation.villeNom,
      categorieLibelle(annonce.categorieId),
    ].join(' ').toLowerCase()
    return texte.includes(requete)
  })
})

function categorieLibelle(id: string): string {
  return categoriesParId.value.get(id) ?? 'Annonce'
}

async function chargerCategories() {
  try {
    categories.value = await listerCategories()
  } catch {
    categories.value = []
  }
}

async function charger(reset = false) {
  if (reset) { curseur = null; annonces.value = [] }
  chargement.value = reset
  erreur.value = ''
  try {
    const r: ResultatListe = await listerAnnonces(filtres.value, curseur ?? undefined)
    annonces.value.push(...r.annonces)
    curseur = r.curseur
    fin.value = !r.curseur || r.annonces.length === 0
  } catch (e) {
    erreur.value = messageErreurClient(e, 'Impossible de charger les annonces')
  } finally {
    chargement.value = false
  }
}

async function chargerPlus(e: InfiniteScrollCustomEvent) { await charger(false); e.target.complete() }
async function rafraichir(e: RefresherCustomEvent) { await charger(true); e.target.complete() }

async function choisirTout() {
  const nouveaux: FiltresAnnonces = { ...filtres.value }
  delete nouveaux.categorieId
  delete nouveaux.typeTransaction
  filtres.value = nouveaux
  await charger(true)
}

async function choisirCategorie(id: string) {
  const nouveaux: FiltresAnnonces = { ...filtres.value }
  if (filtres.value.categorieId === id) delete nouveaux.categorieId
  else nouveaux.categorieId = id
  filtres.value = nouveaux
  await charger(true)
}

async function choisirTransaction(type: 'vente' | 'location') {
  const nouveaux: FiltresAnnonces = { ...filtres.value }
  if (filtres.value.typeTransaction === type) delete nouveaux.typeTransaction
  else nouveaux.typeTransaction = type
  filtres.value = nouveaux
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

onMounted(async () => {
  void chargerCategories()
  await charger(true)
})
</script>

<style scoped>
/* ---------- Header ---------- */
.home-toolbar {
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

.home-header-inner {
  padding: 10px 16px 10px;
}

.ion-palette-dark .home-toolbar {
  --background: rgba(11, 28, 48, 0.96);
}

.brand-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  border: 0;
  padding: 0;
  background: transparent;
  color: inherit;
}

.brand-logo {
  width: 36px;
  height: 36px;
  border-radius: 12px;
  object-fit: cover;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.14);
}

.brand-name {
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.04em;
  color: var(--app-primary);
}

.ion-palette-dark .brand-name {
  color: var(--app-primary);
}

.notif-button {
  position: relative;
  background: var(--app-surface-low);
}

.notif-button ion-icon {
  font-size: 22px;
  color: var(--ion-text-color);
}

.notif-dot {
  position: absolute;
  top: 8px;
  right: 9px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--app-error);
  box-shadow: 0 0 0 2px var(--app-surface-low);
}

/* ---------- Recherche ---------- */
.search-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 12px;
}

.search-bar {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  height: 44px;
  padding: 0 12px;
  border-radius: var(--app-radius-sm);
  background: var(--app-surface-low);
}

.search-icon {
  font-size: 20px;
  color: var(--app-text-muted);
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--ion-text-color);
  font-family: var(--ion-font-family);
  font-size: 16px;
}

.search-input::placeholder {
  color: var(--app-text-muted);
  opacity: 0.85;
}

.search-input::-webkit-search-cancel-button {
  display: none;
}

.search-clear {
  display: grid;
  place-items: center;
  border: 0;
  padding: 0;
  background: transparent;
  color: var(--app-text-muted);
  font-size: 20px;
}

.filter-button {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border: 0;
  border-radius: var(--app-radius-sm);
  background: var(--app-surface);
  color: var(--app-primary-container);
  box-shadow: var(--app-shadow);
  transition: transform 140ms ease;
}

.filter-button:active {
  transform: scale(0.94);
}

.filter-button ion-icon {
  font-size: 20px;
}

/* ---------- Chips ---------- */
.chips-row {
  display: flex;
  gap: 8px;
  margin-top: 12px;
  overflow-x: auto;
  padding-bottom: 2px;
  margin-left: -16px;
  margin-right: -16px;
  padding-left: 16px;
  padding-right: 16px;
}

/* ---------- Contenu ---------- */
.accueil-content {
  --background: var(--ion-background-color);
}

.accueil-main {
  padding: 18px 16px calc(28px + env(safe-area-inset-bottom));
  max-width: 720px;
  margin: 0 auto;
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.section-title {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  line-height: 30px;
  letter-spacing: -0.03em;
  color: var(--ion-text-color);
}

.section-place {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 600;
  color: var(--app-primary-container);
}

.section-place ion-icon {
  font-size: 16px;
}

/* ---------- Grille ---------- */
.grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
}

@media (min-width: 620px) {
  .grid { grid-template-columns: repeat(2, 1fr); }
}

/* ---------- Carte ---------- */
.listing-card {
  background: var(--app-surface);
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius);
  overflow: hidden;
  box-shadow: var(--app-shadow);
  cursor: pointer;
  transition: transform 150ms ease, box-shadow 200ms ease;
  -webkit-tap-highlight-color: transparent;
}

.listing-card:active {
  transform: scale(0.985);
  box-shadow: var(--app-shadow-md);
}

.card-media {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  background: var(--app-surface-container);
  overflow: hidden;
}

.card-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.media-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.10) 0%, transparent 32%, transparent 100%);
  pointer-events: none;
}

.type-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 5px 10px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.type-badge--vente {
  background: var(--app-tertiary-soft);
  color: var(--app-tertiary-text);
}

.type-badge--location {
  background: var(--app-primary-soft);
  color: var(--app-primary-container);
}

.card-favorite {
  position: absolute;
  top: 10px;
  right: 10px;
}

.card-body {
  padding: 12px 14px 14px;
}

.meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 5px;
}

.meta-category,
.meta-time {
  font-size: 11px;
  font-weight: 600;
  color: var(--app-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.meta-category {
  min-width: 0;
}

.card-title {
  margin: 0 0 6px;
  font-size: 17px;
  font-weight: 600;
  line-height: 22px;
  color: var(--ion-text-color);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.price-block {
  margin: 0 0 7px;
  font-size: 20px;
  font-weight: 700;
  line-height: 26px;
  letter-spacing: -0.02em;
  color: var(--app-primary-container);
}

.ion-palette-dark .price-block {
  color: var(--app-primary);
}

.price-block--rent {
  color: var(--app-secondary);
}

.price-block small {
  font-size: 13px;
  font-weight: 600;
}

.location-row {
  display: flex;
  align-items: center;
  gap: 4px;
  color: var(--app-text-muted);
  font-size: 13px;
}

.location-row ion-icon {
  font-size: 16px;
  color: var(--app-primary-container);
  flex-shrink: 0;
}

/* ---------- Aucun résultat ---------- */
.no-results {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 6px;
  padding: 48px 24px;
  color: var(--app-text-secondary);
}

.no-results ion-icon {
  font-size: 42px;
  color: var(--app-text-muted);
}

.no-results h2 {
  margin: 6px 0 0;
  font-size: 18px;
  color: var(--ion-text-color);
}

.no-results p {
  margin: 0 0 12px;
  font-size: 14px;
}
</style>
