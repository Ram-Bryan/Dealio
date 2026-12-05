<template>
  <ion-page>
    <ion-header class="app-header home-header">
      <ion-toolbar>
        <div class="home-topbar">
          <div class="brand">
            <img src="/icon-app.png" alt="" class="brand-logo">
            <span class="brand-name">Dealio</span>
          </div>

          <button type="button" class="notif-button" aria-label="Voir les notifications" @click="router.push('/notifications')">
            <ion-icon :icon="notificationsOutline" />
            <span v-if="notifications.nombre > 0" class="notif-dot" />
          </button>
        </div>
      </ion-toolbar>
    </ion-header>

    <ion-content class="accueil-content">
      <ion-refresher slot="fixed" @ion-refresh="rafraichir">
        <ion-refresher-content />
      </ion-refresher>

      <main class="page-main page-main--tab home-main">
        <div class="search-controls">
          <div class="search-shell">
            <input
              v-model="recherche"
              type="search"
              class="search-input"
              placeholder="Rechercher des lieux ou des noms d'annonces"
              aria-label="Rechercher une annonce"
              @keydown.enter.prevent="lancerRecherche"
            >
            <button type="button" class="search-submit" aria-label="Rechercher" @click="lancerRecherche">
              <ion-icon :icon="searchOutline" />
            </button>
          </div>
          <button
            type="button"
            class="filter-button"
            :class="{ 'filter-button--active': filtresActifs }"
            aria-label="Ouvrir les filtres"
            @click="ouvrirFiltres = true"
          >
            <ion-icon :icon="optionsOutline" />
          </button>
        </div>

        <div class="chip-row category-row" aria-label="Filtrer par catégorie">
          <button type="button" class="chip" :class="{ 'chip--active': !filtres.categorieIds?.length }" @click="filtrerCategorie(null)">
            Tout
          </button>
          <button
            v-for="categorie in categories"
            :key="categorie.id"
            type="button"
            class="chip"
            :class="{ 'chip--active': filtres.categorieIds?.includes(categorie.id) }"
            @click="filtrerCategorie(categorie.id)"
          >
            {{ categorie.libelle }}
          </button>
        </div>

        <p v-if="!chargement && (filtresActifs || rechercheValidee)" class="home-results-count">
          {{ formaterNombre(annoncesAffichees.length) }} annonce{{ annoncesAffichees.length === 1 ? '' : 's' }}
        </p>

        <SkeletonLoading v-if="chargement" variant="cards" :lignes="3" />

        <ErrorMessage v-else-if="erreur" :message="erreur" retry-label="Réessayer" @retry="charger(true)" />

        <EmptyState
          v-else-if="!annoncesAffichees.length"
          titre="Aucune annonce"
          :message="rechercheValidee ? 'Aucun résultat pour cette recherche. Essayez un autre mot-clé.' : 'Il n’y a encore aucune annonce à découvrir.'"
          action-label="Créer une annonce"
          :icon-name="searchOutline"
          @action="router.push('/publier')"
        />

        <div v-else class="feed-grid">
          <AnnonceCard
            v-for="annonce in annoncesAffichees"
            :key="annonce.id"
            variant="grid"
            :annonce="annonce"
            @select="router.push(`/annonces/${annonce.id}`)"
          >
            <template #media-overlay>
              <div class="favorite-slot">
                <BoutonFavori
                  :annonce-id="annonce.id"
                  :titre="annonce.titre"
                  :prix="annonce.prix"
                  :periodicite="annonce.periodicite"
                  :ville-nom="annonce.localisation.villeNom"
                  :miniature="annonce.miniature"
                  :type-transaction="annonce.typeTransaction"
                  :categorie-id="annonce.categorieId"
                />
              </div>
            </template>
          </AnnonceCard>
        </div>

        <ion-infinite-scroll v-if="!fin && !rechercheValidee" @ion-infinite="chargerPlus">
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
import type { DocumentSnapshot } from 'firebase/firestore'
import {
  IonPage, IonHeader, IonToolbar, IonContent, IonIcon,
  IonRefresher, IonRefresherContent,
  IonInfiniteScroll, IonInfiniteScrollContent,
} from '@ionic/vue'
import {
  notificationsOutline, optionsOutline, searchOutline,
} from 'ionicons/icons'
import SkeletonLoading from '@/components/SkeletonLoading.vue'
import ErrorMessage from '@/components/ErrorMessage.vue'
import EmptyState from '@/components/EmptyState.vue'
import ModalFiltres from '@/components/ModalFiltres.vue'
import AnnonceCard from '@/components/AnnonceCard.vue'
import BoutonFavori from '@/components/BoutonFavori.vue'
import { listerAnnonces, type FiltresAnnonces, type ResultatListe } from '@/services/annonces'
import { useCategories } from '@/composables/useCategories'
import { useNotificationsStore } from '@/stores/notifications'
import { messageErreurClient } from '@/utils/errors'
import { formaterNombre } from '@/utils/nombres'
import type { AvecId } from '@/types/common'
import type { Annonce } from '@/types/annonce'

const router = useRouter()
const notifications = useNotificationsStore()
const { categories, charger: chargerCategories } = useCategories()

const annonces = ref<AvecId<Annonce>[]>([])
const chargement = ref(true)
const erreur = ref('')
const fin = ref(false)
const recherche = ref('')
const rechercheValidee = ref('')
let curseur: DocumentSnapshot | null = null
const ouvrirFiltres = ref(false)
const filtres = ref<FiltresAnnonces>({})

const filtresActifs = computed(() =>
  Boolean(filtres.value.categorieIds?.length || filtres.value.typeTransaction || filtres.value.villeId || filtres.value.prixMin !== undefined || filtres.value.prixMax !== undefined),
)

const annoncesAffichees = computed(() => {
  const terme = normaliser(rechercheValidee.value)
  if (!terme) return annonces.value
  return annonces.value.filter((annonce) => {
    const contenu = normaliser([
      annonce.titre,
      annonce.description,
      annonce.localisation.villeNom,
      annonce.proprietaireNom,
    ].join(' '))
    return contenu.includes(terme)
  })
})

function normaliser(valeur: string): string {
  return valeur.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr')
}

function lancerRecherche(): void {
  rechercheValidee.value = recherche.value.trim()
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

async function chargerPlus(e: CustomEvent) {
  await charger(false)
  await (e.target as unknown as { complete: () => Promise<void> }).complete()
}

async function rafraichir(e: CustomEvent) {
  await charger(true)
  await (e.target as unknown as { complete: () => Promise<void> }).complete()
}

async function filtrerCategorie(categorieId: string | null) {
  const prochain: FiltresAnnonces = { ...filtres.value }
  if (!categorieId) {
    delete prochain.categorieIds
  } else {
    const selection = new Set(prochain.categorieIds ?? [])
    if (selection.has(categorieId)) selection.delete(categorieId)
    else selection.add(categorieId)
    if (selection.size) prochain.categorieIds = [...selection]
    else delete prochain.categorieIds
  }
  filtres.value = prochain
  await charger(true)
}

async function appliquerFiltres(nouveauxFiltres: FiltresAnnonces) {
  filtres.value = nouveauxFiltres
  ouvrirFiltres.value = false
  await charger(true)
}

async function reinitialiserFiltres() {
  filtres.value = {}
  recherche.value = ''
  rechercheValidee.value = ''
  ouvrirFiltres.value = false
  await charger(true)
}

onMounted(async () => {
  await Promise.all([charger(true), chargerCategories()])
})
</script>

<style scoped>
.home-header ion-toolbar {
  --min-height: 60px;
}

.home-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  padding: 0 16px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 9px;
}

.brand-logo {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  object-fit: cover;
  box-shadow: 0 4px 10px rgba(30, 58, 138, 0.2);
}

.brand-name {
  color: var(--app-primary);
  font-size: 21px;
  font-weight: 800;
  letter-spacing: -0.045em;
}

.notif-button {
  position: relative;
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--app-primary-soft);
  color: var(--app-primary);
  cursor: pointer;
}

.notif-button ion-icon {
  font-size: 21px;
}

.notif-dot {
  position: absolute;
  top: 8px;
  right: 9px;
  width: 9px;
  height: 9px;
  border: 2px solid var(--app-primary-soft);
  border-radius: 50%;
  background: #ef4444;
}

.home-main {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding-top: 12px;
}

/* Barre de recherche */
.search-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.search-shell {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 8px;
  min-height: 54px;
  padding: 6px 7px 6px 16px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-lg);
  background: var(--app-surface);
  box-shadow: var(--app-shadow-card);
}

.search-input {
  flex: 1;
  min-width: 0;
  height: 40px;
  padding: 0;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--app-text);
  font-family: inherit;
  font-size: 14px;
  font-weight: 500;
}

.search-input::placeholder {
  color: var(--app-text-muted);
  font-weight: 500;
}

.search-input::-webkit-search-cancel-button {
  display: none;
}

.search-submit {
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--app-text-muted);
  cursor: pointer;
}

.search-submit ion-icon {
  font-size: 20px;
}

.filter-button {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  flex: 0 0 auto;
  padding: 0;
  border: 0;
  border-radius: var(--app-radius);
  background: var(--app-primary-soft);
  color: var(--app-primary);
  cursor: pointer;
}

.filter-button--active {
  background: var(--app-primary);
  color: #ffffff;
}

.filter-button ion-icon {
  font-size: 20px;
}

.category-row {
  margin: 0 -16px;
  padding: 0 16px 2px;
}

.feed-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.favorite-slot {
  position: absolute;
  top: 9px;
  right: 9px;
  z-index: 2;
}

.home-results-count {
  margin: -8px 0 0;
  color: var(--app-text-secondary);
  font-size: 11px;
  font-weight: 600;
  text-align: right;
}

@media (min-width: 620px) {
  .feed-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
  }
}

@media (max-width: 350px) {
  .feed-grid {
    grid-template-columns: 1fr;
  }
}
</style>  