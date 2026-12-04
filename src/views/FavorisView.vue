<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar class="favoris-toolbar">
        <div class="favoris-header-inner">
          <h1 class="favoris-title">Favoris</h1>
          <span v-if="favoris.favoris.length" class="count-pill">
            {{ favoris.favoris.length }} {{ favoris.favoris.length > 1 ? 'annonces sauvegardées' : 'annonce sauvegardée' }}
          </span>
        </div>
      </ion-toolbar>
    </ion-header>

    <ion-content class="favoris-content">
      <main class="favoris-main">
        <SkeletonLoading v-if="favoris.chargement" :lignes="5" />

        <ErrorAlert v-else-if="erreur" :message="erreur" />

        <EmptyState
          v-else-if="!favoris.favoris.length"
          titre="Aucun favori"
          message="Explorez les annonces et appuyez sur le cœur pour les sauvegarder ici."
          action-label="Voir les annonces"
          :icon-name="heartOutline"
          @action="router.push('/accueil')"
        />

        <div v-else class="favoris-list">
          <article
            v-for="favori in favoris.favoris"
            :key="favori.id"
            class="favori-card"
            @click="router.push(`/annonces/${favori.id}`)"
          >
            <div class="favori-media">
              <img :src="favori.miniature || placeholder" :alt="favori.titre" loading="lazy">
              <span class="type-badge app-badge" :class="favori.periodicite ? 'type-badge--location' : 'type-badge--vente'">
                {{ favori.periodicite ? 'Location' : 'Vente' }}
              </span>
              <div class="favori-heart">
                <BoutonFavori
                  :annonce-id="favori.id"
                  :titre="favori.titre"
                  :prix="favori.prix"
                  :periodicite="favori.periodicite"
                  :ville-nom="favori.villeNom"
                  :miniature="favori.miniature"
                />
              </div>
            </div>

            <div class="favori-body">
              <div class="meta-row">
                <span class="meta-type">{{ favori.periodicite ? 'Location' : 'Vente' }}</span>
                <span class="meta-availability">Disponible</span>
              </div>

              <h2 class="favori-title">{{ favori.titre }}</h2>

              <p class="favori-price">
                {{ formaterPrix(favori.prix) }}<small v-if="favori.periodicite"> / {{ favori.periodicite }}</small>
              </p>

              <div class="favori-location">
                <ion-icon :icon="locationOutline" />
                <span class="ellipsis">{{ favori.villeNom }}</span>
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
import { heartOutline, locationOutline } from 'ionicons/icons'
import SkeletonLoading from '@/components/SkeletonLoading.vue'
import EmptyState from '@/components/EmptyState.vue'
import ErrorAlert from '@/components/ErrorAlert.vue'
import BoutonFavori from '@/components/BoutonFavori.vue'
import { useFavorisStore } from '@/stores/favoris'
import { formaterPrix } from '@/services/annonces'
import { messageErreurClient } from '@/utils/errors'
import placeholder from '@/assets/images/placeholder-annonce.svg'

const router = useRouter()
const favoris = useFavorisStore()
const erreur = ref('')

async function charger() {
  erreur.value = ''
  try {
    await favoris.chargerListe()
  } catch (e) {
    erreur.value = messageErreurClient(e, 'Impossible de charger vos favoris')
  }
}

onMounted(charger)
</script>

<style scoped>
/* ---------- Header ---------- */
.favoris-toolbar {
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

.ion-palette-dark .favoris-toolbar {
  --background: rgba(11, 28, 48, 0.96);
}

.favoris-header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  max-width: 720px;
  margin: 0 auto;
}

.favoris-title {
  margin: 0;
  font-size: 24px;
  font-weight: 800;
  line-height: 30px;
  letter-spacing: -0.03em;
  color: var(--ion-text-color);
}

.count-pill {
  padding: 6px 12px;
  border-radius: var(--app-radius-pill);
  background: var(--app-primary-soft);
  color: var(--app-primary);
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

/* ---------- Contenu ---------- */
.favoris-content {
  --background: var(--ion-background-color);
}

.favoris-main {
  max-width: 720px;
  margin: 0 auto;
  padding: 16px 16px calc(96px + env(safe-area-inset-bottom));
}

.favoris-list {
  display: grid;
  gap: 14px;
}

/* ---------- Carte ---------- */
.favori-card {
  background: var(--app-surface);
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius);
  overflow: hidden;
  box-shadow: var(--app-shadow);
  cursor: pointer;
  transition: transform 150ms ease, box-shadow 200ms ease;
  -webkit-tap-highlight-color: transparent;
}

.favori-card:active {
  transform: scale(0.985);
  box-shadow: var(--app-shadow-md);
}

.favori-media {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  background: var(--app-surface-container);
  overflow: hidden;
}

.favori-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.type-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 5px 11px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-transform: none;
}

.type-badge--vente {
  background: var(--app-tertiary-soft);
  color: var(--app-tertiary-text);
}

.type-badge--location {
  background: var(--app-primary-soft);
  color: var(--app-primary-container);
}

.favori-heart {
  position: absolute;
  top: 10px;
  right: 10px;
}

.favori-body {
  padding: 12px 14px 14px;
}

.meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 4px;
}

.meta-type,
.meta-availability {
  font-size: 11px;
  font-weight: 600;
  color: var(--app-text-muted);
}

.meta-availability {
  color: var(--app-secondary);
}

.favori-title {
  margin: 0 0 4px;
  font-size: 17px;
  font-weight: 600;
  line-height: 22px;
  letter-spacing: -0.01em;
  color: var(--ion-text-color);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.favori-price {
  margin: 0 0 7px;
  font-size: 20px;
  font-weight: 700;
  line-height: 26px;
  letter-spacing: -0.02em;
  color: var(--app-primary-container);
}

.ion-palette-dark .favori-price {
  color: var(--app-primary);
}

.favori-price small {
  font-size: 13px;
  font-weight: 500;
  color: var(--app-text-secondary);
}

.favori-location {
  display: flex;
  align-items: center;
  gap: 4px;
  color: var(--app-text-muted);
  font-size: 13px;
  min-width: 0;
}

.favori-location ion-icon {
  font-size: 16px;
  color: var(--app-primary-container);
  flex-shrink: 0;
}

.ion-palette-dark .favori-location ion-icon {
  color: var(--app-primary);
}
</style>
