<template>
  <ion-page>
    <ion-header class="app-header">
      <ion-toolbar>
        <div class="notif-topbar">
          <button type="button" class="back-button" aria-label="Retour" @click="retour">
            <ion-icon :icon="arrowBackOutline" />
          </button>
          <h1>Notifications</h1>
          <button
            type="button"
            class="mark-all"
            :disabled="nonLues.length === 0"
            @click="toutMarquerLu"
          >
            Tout marquer comme lu
          </button>
        </div>
      </ion-toolbar>
    </ion-header>

    <ion-content class="notif-page">
      <main class="notif-main">
        <div class="chip-row notif-filters" role="tablist" aria-label="Filtrer les notifications">
          <button
            type="button"
            role="tab"
            class="chip"
            :class="{ 'chip--active': filtre === 'toutes' }"
            :aria-selected="filtre === 'toutes'"
            @click="filtre = 'toutes'"
          >
            Toutes
          </button>
          <button
            type="button"
            role="tab"
            class="chip"
            :class="{ 'chip--active': filtre === 'non-lues' }"
            :aria-selected="filtre === 'non-lues'"
            @click="filtre = 'non-lues'"
          >
            Non lues
            <span v-if="nonLues.length" class="chip-count">{{ formaterNombre(nonLues.length) }}</span>
          </button>
          <button
            type="button"
            role="tab"
            class="chip"
            :class="{ 'chip--active': filtre === 'annonces' }"
            :aria-selected="filtre === 'annonces'"
            @click="filtre = 'annonces'"
          >
            Annonces
          </button>
        </div>

        <SkeletonLoading v-if="notifications.chargement" :lignes="4" />

        <EmptyState
          v-else-if="!notificationsFiltrees.length"
          :titre="filtre === 'non-lues' ? 'Tout est à jour' : 'Aucune notification'"
          :message="filtre === 'non-lues'
            ? 'Vous avez lu toutes vos notifications.'
            : 'Vous serez prévenu lorsqu’une de vos annonces sera signalée.'"
          :icon-name="notificationsOutline"
        />

        <template v-else>
          <section
            v-for="groupe in groupes"
            :key="groupe.titre"
            class="notif-group"
            :aria-label="groupe.titre"
          >
            <h2 class="group-title">{{ groupe.titre }}</h2>

            <article
              v-for="notification in groupe.notifications"
              :key="notification.id"
              class="notif-card"
              :class="estNonLue(notification.id) ? 'notif-card--unread' : 'notif-card--read'"
              role="button"
              tabindex="0"
              @click="ouvrir(notification)"
              @keydown.enter="ouvrir(notification)"
            >
              <div class="notif-icon" aria-hidden="true">
                <ion-icon :icon="flagOutline" />
              </div>

              <div class="notif-copy">
                <div class="notif-title-row">
                  <h3>Votre annonce a été signalée</h3>
                  <span v-if="estNonLue(notification.id)" class="unread-dot" aria-label="Non lue" />
                </div>
                <p class="notif-body">« {{ notification.annonceTitre }} » a été signalée. Vérifiez son contenu.</p>
                <p class="notif-meta">
                  <span>{{ formaterDateRelative(notification.creeLe) }}</span>
                  <span class="meta-sep" aria-hidden="true">•</span>
                  <span class="meta-tag">Annonces</span>
                </p>
              </div>
            </article>
          </section>
        </template>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { IonPage, IonHeader, IonToolbar, IonContent, IonIcon, onIonViewWillEnter } from '@ionic/vue'
import { arrowBackOutline, flagOutline, notificationsOutline } from 'ionicons/icons'
import SkeletonLoading from '@/components/SkeletonLoading.vue'
import EmptyState from '@/components/EmptyState.vue'
import { useNotificationsStore } from '@/stores/notifications'
import { formaterDateRelative } from '@/services/annonces'
import { formaterNombre } from '@/utils/nombres'
import type { AvecId } from '@/types/common'
import type { Notification } from '@/types/notification'

const router = useRouter()
const notifications = useNotificationsStore()
const filtre = ref<'toutes' | 'non-lues' | 'annonces'>('toutes')

function estNonLue(id: string): boolean {
  return !notifications.lues[id]
}

const nonLues = computed(() =>
  notifications.notifications.filter((notification) => estNonLue(notification.id)),
)

const notificationsFiltrees = computed(() => {
  if (filtre.value === 'non-lues') return nonLues.value
  return notifications.notifications
})

interface Groupe {
  titre: string
  notifications: AvecId<Notification>[]
}

const groupes = computed<Groupe[]>(() => {
  const aujourdHui: AvecId<Notification>[] = []
  const hier: AvecId<Notification>[] = []
  const plusTot: AvecId<Notification>[] = []

  const maintenant = new Date()
  const debutAujourdHui = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate()).getTime()
  const debutHier = debutAujourdHui - 86_400_000

  notificationsFiltrees.value.forEach((notification) => {
    const date = dateDe(notification)
    if (!date) {
      plusTot.push(notification)
      return
    }
    if (date >= debutAujourdHui) aujourdHui.push(notification)
    else if (date >= debutHier) hier.push(notification)
    else plusTot.push(notification)
  })

  const resultat: Groupe[] = []
  if (aujourdHui.length) resultat.push({ titre: "Aujourd'hui", notifications: aujourdHui })
  if (hier.length) resultat.push({ titre: 'Hier', notifications: hier })
  if (plusTot.length) resultat.push({ titre: 'Plus tôt', notifications: plusTot })
  return resultat
})

function dateDe(notification: AvecId<Notification>): number | null {
  const valeur = notification.creeLe as unknown as { toDate?: () => Date }
  if (typeof valeur?.toDate !== 'function') return null
  return valeur.toDate().getTime()
}

onMounted(() => void notifications.charger())
onIonViewWillEnter(() => void notifications.charger())

function ouvrir(notification: AvecId<Notification>): void {
  notifications.marquerCommeVue(notification.id)
  void router.push(`/annonces/${notification.annonceId}`)
}

function toutMarquerLu(): void {
  notifications.marquerCommeVues()
}

function retour(): void {
  if (window.history.length > 1) router.back()
  else void router.replace('/profil')
}
</script>

<style scoped>
.notif-topbar {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 0 12px 0 8px;
}

.notif-topbar h1 {
  flex: 1;
  margin: 0;
  color: var(--app-text);
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.035em;
}

.back-button {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  flex: 0 0 40px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--app-text);
  cursor: pointer;
}

.back-button ion-icon {
  font-size: 24px;
}

.mark-all {
  flex: 0 0 auto;
  padding: 8px 4px;
  border: 0;
  background: transparent;
  color: var(--app-primary);
  font-family: inherit;
  font-size: 12px;
  font-weight: 800;
  cursor: pointer;
}

.mark-all:disabled {
  color: var(--app-text-muted);
  cursor: default;
  opacity: 0.7;
}

.notif-page {
  --background: var(--app-bg);
}

.notif-main {
  width: min(680px, 100%);
  margin: 0 auto;
  padding: 14px 16px calc(32px + env(safe-area-inset-bottom));
}

.notif-filters {
  margin: 0 -16px 18px;
  padding: 0 16px 2px;
}

.chip-count {
  display: grid;
  place-items: center;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  border-radius: var(--app-radius-pill);
  background: var(--app-primary-soft);
  color: var(--app-primary);
  font-size: 10px;
  font-weight: 800;
}

.chip--active .chip-count {
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
}

.ion-palette-dark .chip--active .chip-count {
  color: #0b1c30;
}

.notif-group + .notif-group {
  margin-top: 22px;
}

.group-title {
  margin: 0 0 10px 2px;
  color: var(--app-text-secondary);
  font-size: 13px;
  font-weight: 800;
}

.notif-card {
  display: flex;
  align-items: flex-start;
  gap: 13px;
  padding: 15px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-lg);
  background: var(--app-surface);
  box-shadow: var(--app-shadow-card);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: transform 160ms ease, box-shadow 160ms ease;
}

.notif-card + .notif-card {
  margin-top: 10px;
}

.notif-card:active {
  transform: scale(0.99);
}

.notif-card:focus-visible {
  outline: 3px solid var(--app-primary);
  outline-offset: 2px;
}

.notif-card--unread {
  border-color: var(--app-primary-soft-strong);
  background: var(--app-primary-soft);
}

.notif-card--read {
  border-color: var(--app-border);
  background: var(--app-surface);
}

.notif-icon {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  flex: 0 0 46px;
  border-radius: 14px;
  background: var(--app-danger-surface);
  color: #c1121f;
  font-size: 22px;
}

.ion-palette-dark .notif-icon {
  color: var(--app-danger);
}

.notif-copy {
  flex: 1;
  min-width: 0;
}

.notif-title-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.notif-title-row h3 {
  flex: 1;
  margin: 1px 0 4px;
  color: var(--app-text);
  font-size: 15px;
  font-weight: 800;
  letter-spacing: -0.015em;
  line-height: 1.3;
}

.unread-dot {
  flex: 0 0 auto;
  width: 9px;
  height: 9px;
  margin-top: 5px;
  border-radius: 50%;
  background: var(--app-primary);
}

.notif-body {
  display: -webkit-box;
  margin: 0 0 8px;
  overflow: hidden;
  color: var(--app-text-secondary);
  font-size: 13px;
  line-height: 1.45;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.notif-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0;
  color: var(--app-text-muted);
  font-size: 11px;
  font-weight: 600;
}

.meta-sep {
  color: var(--app-border-strong);
}

.meta-tag {
  color: var(--app-primary);
  font-weight: 700;
}

@media (max-width: 360px) {
  .notif-topbar h1 {
    font-size: 18px;
  }

  .mark-all {
    font-size: 11px;
  }
}
</style>
