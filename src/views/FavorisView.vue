<template>
  <ion-page>
    <ion-header class="app-header">
      <ion-toolbar>
        <ion-title>Favoris</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="favoris-content">
      <main class="favoris-main">
        <SkeletonLoading v-if="favoris.chargement" variant="list" :lignes="4" />

        <ErrorMessage
          v-else-if="erreur"
          :message="erreur"
          retry-label="Réessayer"
          @retry="charger"
        />

        <EmptyState
          v-else-if="!favoris.favoris.length"
          titre="Aucun favori"
          message="Explorez les annonces et appuyez sur le cœur pour les sauvegarder ici."
          action-label="Voir les annonces"
          :icon-name="heartOutline"
          @action="router.push('/accueil')"
        />

        <TransitionGroup
          v-else
          name="favori"
          tag="div"
          class="favoris-list"
        >
          <article
            v-for="favori in favoris.favoris"
            :key="favori.id"
            class="favori-card"
            @click="router.push(`/annonces/${favori.id}`)"
          >
            <div class="favori-card__media">
              <img :src="favori.miniature || placeholder" :alt="favori.titre" />
            </div>

            <div class="favori-card__body">
              <h2 class="favori-card__title">{{ favori.titre }}</h2>
              <p class="favori-card__price">
                {{ formaterPrix(favori.prix) }}
                <span v-if="favori.periodicite" class="favori-card__period">
                  / {{ favori.periodicite }}
                </span>
              </p>
              <p class="favori-card__city">
                <ion-icon :icon="locationOutline" />
                {{ favori.villeNom }}
              </p>
            </div>

            <button
              type="button"
              class="favori-card__remove"
              aria-label="Retirer des favoris"
              @click.stop="retirer(favori.id)"
            >
              <ion-icon :icon="heartDislikeOutline" />
            </button>
          </article>
        </TransitionGroup>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonIcon } from '@ionic/vue'
import {
  heartOutline,
  heartDislikeOutline,
  locationOutline,
} from 'ionicons/icons'
import SkeletonLoading from '@/components/SkeletonLoading.vue'
import EmptyState from '@/components/EmptyState.vue'
import ErrorMessage from '@/components/ErrorMessage.vue'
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

async function retirer(id: string) {
  try {
    await favoris.retirer(id)
  } catch (e) {
    erreur.value = messageErreurClient(e, 'Impossible de retirer ce favori')
  }
}

onMounted(charger)
</script>

<style scoped>
.favoris-content {
  --background: var(--md-surface);
}

.favoris-main {
  max-width: 680px;
  margin: 0 auto;
  padding: 20px 16px calc(120px + env(safe-area-inset-bottom));
}

.favoris-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* ═════════ CARD ═════════ */
.favori-card {
  display: grid;
  grid-template-columns: 96px 1fr auto;
  align-items: center;
  gap: 14px;
  padding: 10px;
  border-radius: var(--app-radius-md);
  background: var(--md-surface-container-lowest);
  box-shadow: var(--app-elevation-1);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    transform var(--duration-medium) var(--ease-emphasized),
    box-shadow var(--duration-medium) var(--ease-standard);
}

.favori-card:hover {
  transform: translateY(-1px);
  box-shadow: var(--app-elevation-2);
}
.favori-card:active {
  transform: scale(0.98);
  box-shadow: var(--app-elevation-1);
}

.favori-card__media {
  width: 96px;
  height: 96px;
  border-radius: var(--app-radius-sm);
  overflow: hidden;
  background: var(--md-surface-container);
  flex-shrink: 0;
}
.favori-card__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.favori-card__body {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.favori-card__title {
  margin: 0;
  font: var(--typescale-title-md);
  color: var(--md-on-surface);
  letter-spacing: -0.01em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.favori-card__price {
  margin: 0;
  font: var(--typescale-title-md);
  color: var(--md-primary);
  font-weight: 700;
  letter-spacing: -0.01em;
}

.favori-card__period {
  font: var(--typescale-label-md);
  color: var(--md-on-surface-variant);
  font-weight: 500;
}

.favori-card__city {
  margin: 0;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font: var(--typescale-label-md);
  color: var(--md-on-surface-variant);
}
.favori-card__city ion-icon { font-size: 14px; }

/* ═════════ REMOVE ═════════ */
.favori-card__remove {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--md-error);
  cursor: pointer;
  flex-shrink: 0;
  transition:
    background var(--duration-short) var(--ease-standard),
    transform var(--duration-short) var(--ease-emphasized);
}
.favori-card__remove:hover { background: var(--md-error-container); }
.favori-card__remove:active { transform: scale(0.9); }
.favori-card__remove ion-icon { font-size: 22px; }

/* ═════════ RESPONSIVE ═════════ */
@media (max-width: 420px) {
  .favori-card {
    grid-template-columns: 80px 1fr auto;
    gap: 12px;
  }
  .favori-card__media { width: 80px; height: 80px; }
}

/* ═════════ TRANSITION RETRAIT ═════════ */
.favori-move,
.favori-enter-active,
.favori-leave-active {
  transition:
    opacity var(--duration-medium) var(--ease-standard),
    transform var(--duration-medium) var(--ease-emphasized);
}

.favori-enter-from {
  opacity: 0;
  transform: translateY(-12px);
}

.favori-leave-to {
  opacity: 0;
  transform: translateX(-24px) scale(0.96);
}

.favori-leave-active {
  position: absolute;
  width: calc(100% - 32px);
}
</style>