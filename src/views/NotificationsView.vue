<template>
  <ion-page>
    <ion-header>
      <ion-toolbar><ion-title>Notifications</ion-title></ion-toolbar>
    </ion-header>

    <ion-content class="notifications-content">
      <main class="notifications-main">
        <SkeletonLoading v-if="notifications.chargement" />

        <EmptyState
          v-else-if="!notifications.notifications.length"
          titre="Aucune notification"
          message="Vous serez informé lorsqu’une annonce est signalée."
        />

        <section v-else class="notification-list" aria-label="Liste des signalements">
          <article
            v-for="notification in notifications.notifications"
            :key="notification.id"
            class="notification-card"
            role="button"
            tabindex="0"
            @click="ouvrirAnnonce(notification.annonceId)"
            @keydown.enter="ouvrirAnnonce(notification.annonceId)"
          >
            <div class="notification-icon" aria-hidden="true">
              <ion-icon :icon="flagOutline" />
            </div>

            <div class="notification-copy">
              <span class="notification-label">Annonce signalée</span>
              <h2>{{ notification.annonceTitre }}</h2>
              <p>{{ formaterDate(notification.creeLe) }}</p>
            </div>

            <ion-icon :icon="chevronForwardOutline" class="notification-chevron" aria-hidden="true" />
          </article>
        </section>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonIcon, onIonViewWillEnter,
} from '@ionic/vue'
import { chevronForwardOutline, flagOutline } from 'ionicons/icons'
import SkeletonLoading from '@/components/SkeletonLoading.vue'
import EmptyState from '@/components/EmptyState.vue'
import { useNotificationsStore } from '@/stores/notifications'

const router = useRouter()
const notifications = useNotificationsStore()

onMounted(() => void notifications.charger())
onIonViewWillEnter(() => {
  notifications.marquerCommeVues()
  void notifications.charger()
})

function ouvrirAnnonce(annonceId: string): void {
  void router.push(`/annonces/${annonceId}`)
}

function formaterDate(valeur: unknown): string {
  if (!valeur || typeof (valeur as { toDate?: unknown }).toDate !== 'function') return ''
  const date = (valeur as { toDate: () => Date }).toDate()
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date)
}
</script>

<style scoped>
.notifications-content {
  --background: #f7f8fa;
}
.notifications-main {
  width: min(680px, 100%);
  margin: 0 auto;
  padding: 16px 16px 100px;
}
.notification-list {
  display: grid;
  gap: 12px;
}
.notification-card {
  display: grid;
  grid-template-columns: 48px minmax(0, 1fr) 24px;
  align-items: center;
  gap: 14px;
  min-height: 92px;
  padding: 16px;
  border: 1px solid #fecaca;
  border-radius: 18px;
  background: linear-gradient(135deg, #fff7f7 0%, #ffeded 100%);
  box-shadow: 0 6px 18px rgba(185, 28, 28, 0.08);
  cursor: pointer;
  transition: transform 0.16s ease, box-shadow 0.16s ease, border-color 0.16s ease;
  -webkit-tap-highlight-color: transparent;
}
.notification-card:active {
  transform: scale(0.985);
  box-shadow: 0 3px 10px rgba(185, 28, 28, 0.10);
}
.notification-card:focus-visible {
  outline: 3px solid rgba(239, 68, 68, 0.22);
  outline-offset: 2px;
}
.notification-icon {
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  border-radius: 14px;
  color: #b91c1c;
  background: rgba(239, 68, 68, 0.12);
}
.notification-icon ion-icon {
  font-size: 24px;
}
.notification-copy {
  min-width: 0;
}
.notification-label {
  display: block;
  margin-bottom: 4px;
  color: #dc2626;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.55px;
  text-transform: uppercase;
}
.notification-copy h2 {
  margin: 0 0 6px;
  color: #7f1d1d;
  font-size: 17px;
  line-height: 1.25;
  overflow-wrap: anywhere;
}
.notification-copy p {
  margin: 0;
  color: #9f5252;
  font-size: 12px;
  font-weight: 600;
}
.notification-chevron {
  color: #b91c1c;
  font-size: 20px;
}
</style>
