<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Annonces</ion-title>
        <ion-buttons slot="end">
          <ion-button aria-label="Filtres" @click="ouvrirFiltres = true">
            <ion-icon :icon="optionsOutline" slot="icon-only" />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="accueil-content">
      <ion-refresher slot="fixed" @ion-refresh="rafraichir">
        <ion-refresher-content />
      </ion-refresher>

      <main class="accueil-main">
        <SkeletonLoading v-if="chargement" :lignes="5" />

        <ErrorMessage v-else-if="erreur" :message="erreur" />

        <EmptyState
          v-else-if="!annonces.length"
          titre="Aucune annonce"
          message="Il n'y a encore aucune annonce à découvrir."
          action-label="Créer une annonce"
          @action="router.push('/publier')"
        />

        <div v-else class="grid">
          <article
            v-for="annonce in annonces"
            :key="annonce.id"
            class="card"
            @click="router.push(`/annonces/${annonce.id}`)"
          >
            <!-- Image -->
            <div class="card-media">
              <img :src="annonce.miniature || placeholder" :alt="annonce.titre" loading="lazy">
              <div class="media-overlay" aria-hidden="true" />

              <span class="badge-type">
                {{ TYPES_TRANSACTION[annonce.typeTransaction].libelle }}
              </span>
            </div>

            <!-- Body -->
            <div class="card-body">
              <!-- Ligne : infos à gauche, favori à droite -->
              <div class="card-head">
                <div class="title-block">
                  <h3 class="card-title">{{ annonce.titre }}</h3>

                  <div class="price-block">
                    <span class="price-value">{{ formaterPrix(annonce.prix) }}</span>
                    <span v-if="annonce.periodicite" class="price-period">/{{ annonce.periodicite }}</span>
                  </div>

                  <div class="card-location">{{ annonce.localisation.villeNom }}</div>
                </div>

                <div class="card-favorite" @click.stop>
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

              <!-- Description tronquée -->
              <p class="card-description">{{ annonce.description }}</p>
            </div>
          </article>
        </div>

        <ion-infinite-scroll v-if="!fin" @ion-infinite="chargerPlus">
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
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton,
  IonIcon, IonContent,
  IonRefresher, IonRefresherContent,
  IonInfiniteScroll, IonInfiniteScrollContent,
} from '@ionic/vue'
import { optionsOutline } from 'ionicons/icons'
import SkeletonLoading from '@/components/SkeletonLoading.vue'
import ErrorMessage from '@/components/ErrorMessage.vue'
import EmptyState from '@/components/EmptyState.vue'
import BoutonFavori from '@/components/BoutonFavori.vue'
import ModalFiltres from '@/components/ModalFiltres.vue'
import placeholder from '@/assets/images/placeholder-annonce.svg'
import { listerAnnonces, formaterPrix, type FiltresAnnonces, type ResultatListe } from '@/services/annonces'
import { TYPES_TRANSACTION } from '@/constants/typesTransaction'
import { messageErreurClient } from '@/utils/errors'
import type { AvecId } from '@/types/common'
import type { Annonce } from '@/types/annonce'

const router = useRouter()
const annonces = ref<AvecId<Annonce>[]>([])
const chargement = ref(true)
const erreur = ref('')
const fin = ref(false)
let curseur: any = null
const ouvrirFiltres = ref(false)
const filtres = ref<FiltresAnnonces>({})

async function charger(reset = false) {
  if (reset) { curseur = null; annonces.value = [] }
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
async function chargerPlus(e: any) { await charger(false); e.target.complete() }
async function rafraichir(e: any) { await charger(true); e.target.complete() }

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
/* ---------- Page ---------- */
.accueil-content {
  --background: #f7f8fa;
}
.accueil-main {
  padding: 0 16px 100px;
  max-width: 720px;
  margin: 0 auto;
}

/* ---------- Grille ---------- */
.grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
  margin-top: 16px;
}
@media (min-width: 600px) {
  .grid { grid-template-columns: repeat(2, 1fr); }
}

/* ---------- Carte ---------- */
.card {
  background: #ffffff;
  border: 1px solid #eef0f3;
  border-radius: 20px;
  overflow: hidden;
  cursor: pointer;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  transition: transform 0.15s ease, box-shadow 0.2s ease, border-color 0.15s;
  -webkit-tap-highlight-color: transparent;
}
.card:active {
  transform: scale(0.98);
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08);
  border-color: #e0e3e8;
}

/* Média */
.card-media {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 10;
  background: #f2f3f6;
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
  background: linear-gradient(
    180deg,
    rgba(0, 0, 0, 0.10) 0%,
    rgba(0, 0, 0, 0) 30%,
    rgba(0, 0, 0, 0) 75%,
    rgba(0, 0, 0, 0.20) 100%
  );
  pointer-events: none;
}
.badge-type {
  position: absolute;
  top: 12px;
  left: 12px;
  background: rgba(255, 255, 255, 0.96);
  color: #111827;
  padding: 5px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.3px;
  text-transform: uppercase;
  backdrop-filter: blur(8px);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

/* Body */
.card-body {
  padding: 16px;
}

/* Ligne : infos à gauche, favori à droite */
.card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}
.title-block {
  flex: 1;
  min-width: 0;
}

/* Titre gras grand */
.card-title {
  margin: 0 0 6px;
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.4px;
  line-height: 1.2;
  color: #0f172a;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Prix petit + périodicité */
.price-block {
  display: flex;
  align-items: baseline;
  gap: 3px;
  margin-bottom: 4px;
}
.price-value {
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.2px;
  color: #0f172a;
  line-height: 1.2;
  white-space: nowrap;
}
.price-period {
  font-size: 12px;
  font-weight: 500;
  color: #9ca3af;
  line-height: 1.2;
}

/* Lieu */
.card-location {
  font-size: 12px;
  color: #6b7280;
  font-weight: 500;
  opacity: 0.75;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Favori à droite */
.card-favorite {
  flex-shrink: 0;
}

/* Description tronquée — espace supplémentaire avant */
.card-description {
  margin: 16px 0 0;
  font-size: 13px;
  line-height: 1.5;
  color: #6b7280;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>