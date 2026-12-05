<template>
  <ion-page>
    <ion-header class="app-header">
      <ion-toolbar>
        <div class="fav-topbar">
          <h1>Favoris</h1>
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

        <TransitionGroup v-else name="fav-fade" tag="div" class="fav-list">
          <AnnonceCard
            v-for="favori in favoris.favoris"
            :key="favori.id"
            class="fav-card"
            variant="featured"
            :annonce="favori"
            @select="ouvrir(favori.id)"
          >
            <template #media-overlay>
              <button
                type="button"
                class="heart-button"
                aria-label="Retirer des favoris"
                @click.stop="retirer(favori.id)"
              >
                <ion-icon :icon="heart" />
              </button>
            </template>
          </AnnonceCard>
        </TransitionGroup>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { IonPage, IonHeader, IonToolbar, IonContent, IonIcon } from '@ionic/vue'
import { heart, heartOutline } from 'ionicons/icons'
import AnnonceCard from '@/components/AnnonceCard.vue'
import SkeletonLoading from '@/components/SkeletonLoading.vue'
import EmptyState from '@/components/EmptyState.vue'
import ErrorAlert from '@/components/ErrorAlert.vue'
import { useFavorisStore } from '@/stores/favoris'
import { useCategories } from '@/composables/useCategories'
import { messageErreurClient } from '@/utils/errors'

const router = useRouter()
const favoris = useFavorisStore()
const { charger: chargerCategories } = useCategories()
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

.fav-list .fav-card.fav-fade-leave-active {
  transition: opacity 600ms ease, transform 600ms ease;
}

.fav-list .fav-card.fav-fade-leave-to {
  opacity: 0;
  transform: translateX(56px);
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

</style>

