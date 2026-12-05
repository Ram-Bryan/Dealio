<template>
  <ion-page>
    <ion-header class="app-header">
      <ion-toolbar>
        <ion-title>Notifications</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="notif-content">
      <main class="notif-main">
        <SkeletonLoading v-if="notifications.chargement" variant="list" :lignes="4" />

        <EmptyState
          v-else-if="!notifications.notifications.length"
          titre="Aucune notification"
          message="Vous serez informé lorsqu'une annonce est signalée."
          :icon-name="notificationsOffOutline"
        />

        <section v-else class="notif-list" aria-label="Liste des notifications">
          <article
            v-for="notification in notifications.notifications"
            :key="notification.id"
            class="notif-card"
            role="button"
            tabindex="0"
            @click="ouvrirAnnonce(notification.annonceId)"
            @keydown.enter="ouvrirAnnonce(notification.annonceId)"
          >
            <div class="notif-card__icon" aria-hidden="true">
              <ion-icon :icon="flagOutline" />
            </div>

            <div class="notif-card__body">
              <span class="notif-card__label">Annonce signalée</span>
              <h2 class="notif-card__title">{{ notification.annonceTitre }}</h2>
              <p class="notif-card__date">{{ formaterDate(notification.creeLe) }}</p>
            </div>

            <ion-icon :icon="chevronForwardOutline" class="notif-card__chevron" aria-hidden="true" />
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
import {
  chevronForwardOutline,
  flagOutline,
  notificationsOffOutline,
} from 'ionicons/icons'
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
.notif-content {
  --background: var(--md-surface);
}

.notif-main {
  width: min(680px, 100%);
  margin: 0 auto;
  padding: 20px 16px calc(120px + env(safe-area-inset-bottom));
}

.notif-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* ═════════ CARD ═════════ */
.notif-card {
  display: grid;
  grid-template-columns: 48px 1fr auto;
  align-items: center;
  gap: 14px;
  padding: 16px;
  border-radius: var(--app-radius-md);
  background: var(--md-surface-container-lowest);
  box-shadow: var(--app-elevation-1);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    transform var(--duration-medium) var(--ease-emphasized),
    box-shadow var(--duration-medium) var(--ease-standard);
}

.notif-card:hover {
  transform: translateY(-1px);
  box-shadow: var(--app-elevation-2);
}
.notif-card:active {
  transform: scale(0.99);
  box-shadow: var(--app-elevation-1);
}

.notif-card:focus-visible {
  outline: 2px solid var(--md-primary);
  outline-offset: 2px;
}

.notif-card__icon {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--md-error-container);
  color: var(--md-on-error-container);
  flex-shrink: 0;
}
.notif-card__icon ion-icon { font-size: 24px; }

.notif-card__body {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.notif-card__label {
  font: var(--typescale-label-sm);
  color: var(--md-error);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-weight: 600;
}

.notif-card__title {
  margin: 0;
  font: var(--typescale-title-md);
  color: var(--md-on-surface);
  letter-spacing: -0.01em;
  overflow-wrap: anywhere;
}

.notif-card__date {
  margin: 0;
  font: var(--typescale-label-md);
  color: var(--md-on-surface-variant);
  font-weight: 400;
}

.notif-card__chevron {
  font-size: 20px;
  color: var(--md-on-surface-variant);
  flex-shrink: 0;
}
</style>