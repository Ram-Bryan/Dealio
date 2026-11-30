<template>
  <ion-page>
    <ion-header>
      <ion-toolbar><ion-title>Favoris</ion-title></ion-toolbar>
    </ion-header>
    <ion-content class="favoris-content">
      <main class="favoris-main">
        <SkeletonLoading v-if="favoris.chargement" />

        <ErrorAlert v-else-if="erreur" :message="erreur" />

        <EmptyState
          v-else-if="!favoris.favoris.length"
          titre="Aucun favori"
          message="Ajoutez des annonces pour les retrouver ici."
          action-label="Voir les annonces"
          @action="router.push('/accueil')"
        />

        <div v-else class="favoris-list">
          <article
            v-for="favori in favoris.favoris"
            :key="favori.id"
            class="favori-card"
            @click="router.push(`/annonces/${favori.id}`)"
          >
            <ion-thumbnail class="favori-thumbnail">
              <img :src="favori.miniature || placeholder" :alt="favori.titre">
            </ion-thumbnail>

            <div class="favori-copy">
              <h2>{{ favori.titre }}</h2>
              <p class="favori-price">{{ formaterPrix(favori.prix) }}{{ favori.periodicite ? ` / ${favori.periodicite}` : '' }}</p>
              <p class="favori-city">{{ favori.villeNom }}</p>
            </div>

            <ion-button
              fill="clear"
              color="danger"
              class="favori-remove"
              aria-label="Retirer des favoris"
              @click.stop="retirer(favori.id)"
            >
              Retirer
            </ion-button>
          </article>
        </div>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonThumbnail, IonButton } from '@ionic/vue'
import SkeletonLoading from '@/components/SkeletonLoading.vue'
import EmptyState from '@/components/EmptyState.vue'
import ErrorAlert from '@/components/ErrorAlert.vue'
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
.favoris-content { --background: #f7f8fa; }
.favoris-main { max-width: 680px; margin: 0 auto; padding: 16px 16px 100px; }
.favoris-list { display: grid; gap: 12px; }
.favori-card {
  display: grid;
  grid-template-columns: 92px minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
  padding: 10px;
  border: 1px solid #edf0f4;
  border-radius: 16px;
  background: #fff;
  cursor: pointer;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
}
.favori-thumbnail { --size: 92px; width: 92px; height: 92px; border-radius: 12px; overflow: hidden; }
.favori-thumbnail img { width: 100%; height: 100%; object-fit: cover; }
.favori-copy { min-width: 0; }
.favori-copy h2 { margin: 0 0 5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 16px; color: #111827; }
.favori-price { margin: 0 0 4px; font-weight: 700; color: #2563eb; }
.favori-city { margin: 0; color: #6b7280; font-size: 13px; }
.favori-remove { --padding-start: 8px; --padding-end: 8px; font-size: 12px; }
@media (max-width: 420px) {
  .favori-card { grid-template-columns: 78px minmax(0, 1fr); }
  .favori-thumbnail { --size: 78px; width: 78px; height: 78px; }
  .favori-remove { grid-column: 2; justify-self: start; height: 32px; margin: -8px 0 -4px -8px; }
}
</style>
