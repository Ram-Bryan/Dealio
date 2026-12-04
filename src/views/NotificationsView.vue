<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar class="notif-toolbar">
        <div class="notif-header-inner">
          <div class="notif-heading">
            <button type="button" class="app-icon-button back-button" aria-label="Retour" @click="router.push('/accueil')">
              <ion-icon :icon="arrowBackOutline" />
            </button>
            <h1 class="notif-title">Notifications</h1>
          </div>

          <button
            v-if="nonLues.length"
            type="button"
            class="mark-read"
            @click="marquerToutLu"
          >
            Tout marquer comme lu
          </button>
        </div>

        <div class="chips-row no-scrollbar">
          <button
            type="button"
            class="filter-chip"
            :class="{ 'filter-chip--active': filtre === 'toutes' }"
            @click="filtre = 'toutes'"
          >
            Toutes
          </button>
          <button
            type="button"
            class="filter-chip"
            :class="{ 'filter-chip--active': filtre === 'non_lues' }"
            @click="filtre = 'non_lues'"
          >
            Non lues
            <span class="chip-count" :class="{ 'chip-count--active': filtre === 'non_lues' }">{{ nonLues.length }}</span>
          </button>
        </div>
      </ion-toolbar>
    </ion-header>

    <ion-content class="notifications-content">
      <main class="notifications-main">
        <SkeletonLoading v-if="notifications.chargement" :lignes="5" />

        <EmptyState
          v-else-if="!notifications.notifications.length"
          titre="Aucune notification"
          message="Vous serez informé lorsqu’une annonce est signalée."
          :icon-name="notificationsOffOutline"
        />

        <div v-else-if="!listeAffichee.length" class="filter-empty">
          <div class="filter-empty-icon">
            <ion-icon :icon="notificationsOffOutline" />
          </div>
          <h2>Aucune notification non lue</h2>
          <p>Vous êtes à jour ! Toutes vos notifications ont été consultées.</p>
          <button type="button" class="app-chip" @click="filtre = 'toutes'">Voir toutes</button>
        </div>

        <section v-else class="notification-list" aria-label="Liste des signalements">
          <article
            v-for="notification in listeAffichee"
            :key="notification.id"
            class="notification-card"
            :class="{ 'notification-card--unread': estNonLue(notification) }"
            role="button"
            tabindex="0"
            @click="ouvrirAnnonce(notification)"
            @keydown.enter="ouvrirAnnonce(notification)"
          >
            <div class="notification-icon" aria-hidden="true">
              <ion-icon :icon="flagOutline" />
            </div>

            <div class="notification-copy">
              <div class="notification-top">
                <span class="notification-label">Annonce signalée</span>
                <span v-if="estNonLue(notification)" class="unread-dot" aria-label="Non lu" />
              </div>
              <h2>{{ notification.annonceTitre }}</h2>
              <p>Un utilisateur a signalé cette annonce.</p>
              <div class="notification-meta">
                <span>{{ formaterDateRelative(notification.creeLe) }}</span>
                <span class="meta-dot">•</span>
                <span>Signalement</span>
              </div>
            </div>

            <ion-icon :icon="chevronForwardOutline" class="notification-chevron" aria-hidden="true" />
          </article>
        </section>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  IonPage, IonHeader, IonToolbar, IonContent, IonIcon, onIonViewWillEnter,
} from '@ionic/vue'
import {
  arrowBackOutline, chevronForwardOutline, flagOutline, notificationsOffOutline,
} from 'ionicons/icons'
import SkeletonLoading from '@/components/SkeletonLoading.vue'
import EmptyState from '@/components/EmptyState.vue'
import { useNotificationsStore } from '@/stores/notifications'
import { formaterDateRelative } from '@/services/annonces'
import type { Notification } from '@/types/notification'
import type { AvecId } from '@/types/common'

const router = useRouter()
const notifications = useNotificationsStore()

const filtre = ref<'toutes' | 'non_lues'>('toutes')
const idsNonLues = ref<string[]>([])
const idsLues = ref<string[]>([])

const nonLues = computed(() =>
  notifications.notifications.filter((notification) => estNonLue(notification)),
)

const listeAffichee = computed(() =>
  filtre.value === 'toutes' ? notifications.notifications : nonLues.value,
)

function estNonLue(notification: AvecId<Notification>): boolean {
  return idsNonLues.value.includes(notification.id) && !idsLues.value.includes(notification.id)
}

function marquerToutLu(): void {
  idsLues.value = notifications.notifications.map((notification) => notification.id)
}

function ouvrirAnnonce(notification: AvecId<Notification>): void {
  if (!idsLues.value.includes(notification.id)) {
    idsLues.value = [...idsLues.value, notification.id]
  }
  void router.push(`/annonces/${notification.annonceId}`)
}

onIonViewWillEnter(async () => {
  try {
    await notifications.charger()
  } catch {
    // L'écoute temps réel reste la source principale.
  }

  if (notifications.nombre > 0) {
    const nouvelles = notifications.notifications
      .slice(0, notifications.nombre)
      .map((notification) => notification.id)
    idsNonLues.value = [...new Set([...idsNonLues.value, ...nouvelles])]
  }
  notifications.marquerCommeVues()
})
</script>

<style scoped>
/* ---------- Header ---------- */
.notif-toolbar {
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

.ion-palette-dark .notif-toolbar {
  --background: rgba(11, 28, 48, 0.96);
}

.notif-header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 16px 0;
  max-width: 720px;
  margin: 0 auto;
}

.notif-heading {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.back-button {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  background: transparent;
}

.back-button ion-icon {
  font-size: 22px;
}

.notif-title {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  line-height: 26px;
  letter-spacing: -0.03em;
  color: var(--ion-text-color);
}

.mark-read {
  border: 0;
  padding: 6px 8px;
  border-radius: var(--app-radius-xs);
  background: transparent;
  color: var(--app-primary-container);
  font-family: var(--ion-font-family);
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.ion-palette-dark .mark-read {
  color: var(--app-primary);
}

.mark-read:active {
  background: var(--app-surface-low);
}

/* ---------- Filtres ---------- */
.chips-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px 12px;
  max-width: 720px;
  margin: 0 auto;
  overflow-x: auto;
}

.filter-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 15px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-pill);
  background: var(--app-surface);
  color: var(--app-text-secondary);
  font-family: var(--ion-font-family);
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
  transition: background-color 160ms ease, color 160ms ease, border-color 160ms ease, transform 120ms ease;
}

.filter-chip:active {
  transform: scale(0.96);
}

.filter-chip--active {
  background: var(--app-primary-container);
  border-color: var(--app-primary-container);
  color: var(--ion-color-primary-contrast);
}

.chip-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  padding: 1px 6px;
  border-radius: var(--app-radius-pill);
  background: var(--app-primary-soft);
  color: var(--app-primary);
  font-size: 11px;
  font-weight: 700;
}

.chip-count--active {
  background: rgba(255, 255, 255, 0.22);
  color: var(--ion-color-primary-contrast);
}

/* ---------- Contenu ---------- */
.notifications-content {
  --background: var(--ion-background-color);
}

.notifications-main {
  width: min(720px, 100%);
  margin: 0 auto;
  padding: 4px 16px calc(96px + env(safe-area-inset-bottom));
}

.notification-list {
  display: grid;
  gap: 10px;
}

/* ---------- Carte ---------- */
.notification-card {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr) 20px;
  align-items: start;
  gap: 12px;
  padding: 14px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius);
  background: var(--app-surface);
  box-shadow: var(--app-shadow);
  cursor: pointer;
  transition: transform 160ms ease, box-shadow 160ms ease, background-color 160ms ease;
  -webkit-tap-highlight-color: transparent;
}

.notification-card--unread {
  border-color: rgba(var(--ion-color-primary-rgb), 0.24);
  background: linear-gradient(180deg, var(--app-surface) 0%, var(--app-surface-low) 160%);
}

.notification-card:active {
  transform: scale(0.985);
  box-shadow: var(--app-shadow-md);
}

.notification-card:focus-visible {
  outline: 3px solid rgba(var(--ion-color-primary-rgb), 0.22);
  outline-offset: 2px;
}

.notification-icon {
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border-radius: var(--app-radius-sm);
  color: var(--app-primary);
  background: var(--app-primary-soft);
}

.notification-icon ion-icon {
  font-size: 22px;
}

.notification-copy {
  min-width: 0;
}

.notification-top {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 3px;
}

.notification-label {
  color: var(--app-primary-container);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-transform: uppercase;
}

.ion-palette-dark .notification-label {
  color: var(--app-primary);
}

.unread-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--ion-color-primary);
  flex-shrink: 0;
}

.notification-copy h2 {
  margin: 0 0 3px;
  color: var(--ion-text-color);
  font-size: 15px;
  font-weight: 700;
  line-height: 20px;
  overflow-wrap: anywhere;
}

.notification-copy p {
  margin: 0 0 6px;
  color: var(--app-text-secondary);
  font-size: 13px;
  line-height: 18px;
}

.notification-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--app-text-muted);
  font-size: 11px;
  font-weight: 600;
}

.meta-dot {
  color: var(--app-outline);
}

.notification-chevron {
  color: var(--app-text-muted);
  font-size: 18px;
  margin-top: 12px;
}

/* ---------- Vide filtré ---------- */
.filter-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 44px 24px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius);
  background: var(--app-surface);
  box-shadow: var(--app-shadow);
}

.filter-empty-icon {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--app-surface-low);
  color: var(--app-primary-container);
  margin-bottom: 12px;
}

.ion-palette-dark .filter-empty-icon {
  color: var(--app-primary);
}

.filter-empty-icon ion-icon {
  font-size: 28px;
}

.filter-empty h2 {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  color: var(--ion-text-color);
}

.filter-empty p {
  margin: 6px 0 14px;
  max-width: 280px;
  font-size: 14px;
  line-height: 20px;
  color: var(--app-text-secondary);
}
</style>
