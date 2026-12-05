<template>
  <ion-page>
    <ion-header class="app-header">
      <ion-toolbar>
        <div class="fav-topbar">
          <h1>Favoris</h1>
          <span v-if="favoris.favoris.length" class="count-pill">
            {{ formaterNombre(favoris.favoris.length) }} annonce{{ favoris.favoris.length > 1 ? 's' : '' }} sauvegardée{{ favoris.favoris.length > 1 ? 's' : '' }}
          </span>
        </div>
      </ion-toolbar>
    </ion-header>

    <ion-content class="fav-page">
      <main class="page-main page-main--tab fav-main">
        <SkeletonLoading v-if="favoris.chargement" variant="cards" :lignes="2" />

        <ErrorAlert v-else-if="erreur" :message="erreur" />

        <EmptyState
          v-else-if="!favoris.favoris.length"
          titre="Aucun favori"
          message="Touchez le cœur d'une annonce pour la retrouver ici."
          action-label="Explorer les annonces"
          :icon-name="heartOutline"
          @action="router.push('/accueil')"
        />

        <div v-else class="fav-list">
          <article
            v-for="favori in favoris.favoris"
            :key="favori.id"
            class="fav-card"
            role="button"
            tabindex="0"
            :aria-label="`Voir l'annonce ${favori.titre}`"
            @click="ouvrir(favori.id)"
            @keydown.enter="ouvrir(favori.id)"
          >
            <div class="fav-media">
              <img :src="favori.miniature || placeholder" :alt="favori.titre" loading="lazy">
              <span class="type-badge" :class="typeBadgeClass(favori.typeTransaction)">
                {{ typeBadgeLabel(favori.typeTransaction) }}
              </span>
              <button
                type="button"
                class="heart-button"
                aria-label="Retirer des favoris"
                @click.stop="retirer(favori.id)"
              >
                <ion-icon :icon="heart" />
              </button>
            </div>

            <div class="fav-body">
              <span class="fav-category">{{ categorie(favori.categorieId, favori.typeTransaction) }}</span>
              <h2 class="fav-title">{{ favori.titre }}</h2>
              <p class="fav-price">
                {{ formaterPrix(favori.prix) }}<small v-if="favori.periodicite">/{{ favori.periodicite }}</small>
              </p>
              <div class="fav-foot">
                <p class="fav-location">
                  <ion-icon :icon="locationOutline" aria-hidden="true" />
                  <span>{{ favori.villeNom }}</span>
                </p>
                <span class="fav-status">Disponible</span>
              </div>
            </div>
          </article>
        </div>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { IonPage, IonHeader, IonToolbar, IonContent, IonIcon } from '@ionic/vue'
import { heart, heartOutline, locationOutline } from 'ionicons/icons'
import SkeletonLoading from '@/components/SkeletonLoading.vue'
import EmptyState from '@/components/EmptyState.vue'
import ErrorAlert from '@/components/ErrorAlert.vue'
import { useFavorisStore } from '@/stores/favoris'
import { useCategories } from '@/composables/useCategories'
import { formaterPrix } from '@/services/annonces'
import { formaterNombre } from '@/utils/nombres'
import { TYPES_TRANSACTION } from '@/constants/typesTransaction'
import { messageErreurClient } from '@/utils/errors'
import placeholder from '@/assets/images/placeholder-annonce.svg'
import type { TypeTransaction } from '@/constants/typesTransaction'

const router = useRouter()
const favoris = useFavorisStore()
const { nomCategorie, charger: chargerCategories } = useCategories()
const erreur = ref('')

function categorie(categorieId?: string, typeTransaction?: TypeTransaction): string {
  const nom = nomCategorie(categorieId)
  const type = typeTransaction ? TYPES_TRANSACTION[typeTransaction].libelle : 'Annonce'
  return nom ? `${nom} • ${type}` : type
}

function typeBadgeLabel(typeTransaction?: TypeTransaction): string {
  if (typeTransaction) return TYPES_TRANSACTION[typeTransaction].libelle
  return 'Favori'
}

function typeBadgeClass(typeTransaction?: TypeTransaction): string {
  return typeTransaction === 'vente' ? 'type-badge--sale' : 'type-badge--rent'
}

async function charger() {
  erreur.value = ''
  try {
    await favoris.chargerListe()
  } catch (e) {
    erreur.value = messageErreurClient(e, 'Impossible de charger vos favoris')
  }
}

async function retirer(id: string) {
  erreur.value = ''
  try {
    await favoris.retirer(id)
  } catch (e) {
    erreur.value = messageErreurClient(e, 'Impossible de retirer ce favori')
  }
}

function ouvrir(id: string): void {
  void router.push(`/annonces/${id}`)
}

onMounted(async () => {
  await Promise.all([charger(), chargerCategories()])
})
</script>

<style scoped>
.fav-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  padding: 0 16px;
}

.fav-topbar h1 {
  margin: 0;
  color: var(--app-text);
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -0.04em;
}

.count-pill {
  flex: 0 1 auto;
  min-height: 30px;
  padding: 0 12px;
  border-radius: var(--app-radius-pill);
  background: var(--app-primary-soft);
  color: var(--app-primary);
  font-size: 11px;
  font-weight: 700;
  line-height: 30px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.fav-page {
  --background: var(--app-bg);
}

.fav-main {
  padding-top: 14px;
}

.fav-list {
  display: grid;
  gap: 18px;
}

.fav-card {
  overflow: hidden;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-lg);
  background: var(--app-surface);
  box-shadow: var(--app-shadow-card);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: transform 160ms ease, box-shadow 160ms ease;
}

.fav-card:active {
  transform: scale(0.99);
}

.fav-card:focus-visible {
  outline: 3px solid var(--app-primary);
  outline-offset: 2px;
}

.fav-media {
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: var(--app-field-background);
}

.fav-media img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.type-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 5px 12px;
  border-radius: var(--app-radius-pill);
  font-size: 11px;
  font-weight: 800;
  line-height: 1;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.14);
}

.type-badge--sale {
  background: #fef0c7;
  color: #b45309;
}

.type-badge--rent {
  background: var(--app-primary-soft-strong);
  color: var(--app-primary);
}

.ion-palette-dark .type-badge--sale {
  background: #3c2b0e;
  color: #ffc46b;
}

.heart-button {
  position: absolute;
  top: 10px;
  right: 10px;
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.92);
  color: #dc2626;
  font-size: 21px;
  box-shadow: 0 3px 12px rgba(15, 23, 42, 0.16);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  cursor: pointer;
  transition: transform 150ms ease;
}

.heart-button:active {
  transform: scale(0.92);
}

.ion-palette-dark .heart-button {
  border-color: rgba(255, 255, 255, 0.14);
  background: rgba(19, 30, 51, 0.88);
}

.fav-body {
  padding: 13px 14px 15px;
}

.fav-category {
  display: block;
  color: var(--app-text-secondary);
  font-size: 12px;
  font-weight: 600;
}

.fav-title {
  display: -webkit-box;
  margin: 4px 0 6px;
  overflow: hidden;
  color: var(--app-text);
  font-size: 17px;
  font-weight: 800;
  letter-spacing: -0.025em;
  line-height: 1.3;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.fav-price {
  display: flex;
  align-items: baseline;
  gap: 3px;
  margin: 0 0 9px;
  color: var(--app-primary);
  font-size: 21px;
  font-weight: 800;
  letter-spacing: -0.035em;
  line-height: 1.1;
}

.fav-price small {
  color: var(--app-text-muted);
  font-size: 13px;
  font-weight: 600;
}

.ion-palette-dark .fav-price {
  color: #b6c4ff;
}

.fav-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.fav-location {
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  margin: 0;
  color: var(--app-text-secondary);
  font-size: 12px;
  font-weight: 500;
}

.fav-location ion-icon {
  flex: 0 0 auto;
  color: var(--app-text-muted);
  font-size: 15px;
}

.fav-location span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.fav-status {
  flex: 0 0 auto;
  color: var(--app-accent-strong);
  font-size: 12px;
  font-weight: 700;
}

@media (max-width: 360px) {
  .count-pill {
    font-size: 10px;
    padding: 0 9px;
  }
}
</style>
