<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet />

      <ion-tab-bar v-show="afficherBarre" slot="bottom" class="app-tab-bar">
        <ion-tab-button tab="accueil" href="/accueil">
          <ion-icon :icon="homeOutline" />
          <ion-label>Accueil</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="favoris" href="/favoris">
          <ion-icon :icon="heartOutline" />
          <ion-label>Favoris</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="publier" href="/publier" class="publish-tab" aria-label="Publier une annonce">
          <span class="publish-circle" aria-hidden="true">
            <ion-icon :icon="add" />
          </span>
          <ion-label>Publier</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="mes-annonces" href="/mes-annonces">
          <ion-icon :icon="listOutline" />
          <ion-label>Publiées</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="profil" href="/profil">
          <span class="tab-icon-wrap">
            <ion-icon :icon="personOutline" />
            <span v-if="badgeProfil" class="tab-dot" aria-label="Notifications à voir" />
          </span>
          <ion-label>Profil</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonIcon,
  IonLabel,
  IonPage,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
} from '@ionic/vue'
import { add, heartOutline, homeOutline, listOutline, personOutline } from 'ionicons/icons'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificationsStore } from '@/stores/notifications'

const route = useRoute()
const auth = useAuthStore()
const notifications = useNotificationsStore()

const routesAvecBarre = new Set(['/accueil', '/favoris', '/publier', '/mes-annonces', '/profil'])
const afficherBarre = computed(() =>
  routesAvecBarre.has(route.path) || /^\/annonces\/[^/]+\/modifier$/.test(route.path),
)

const badgeProfil = computed(() => {
  const email = auth.utilisateur?.email || auth.profil?.email
  const telephone = auth.profil?.telephone
  return notifications.nombre > 0 || !email || !telephone
})
</script>

<style scoped>
.app-tab-bar {
  --background: var(--ion-tab-bar-background);
  --border: 1px solid var(--app-border);
  --color: var(--app-text-muted);
  --color-selected: var(--app-primary);
  min-height: 66px;
  padding: 2px 6px calc(4px + env(safe-area-inset-bottom));
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  box-shadow: var(--app-shadow-dock);
}

ion-tab-button {
  --background: transparent;
  --background-focused: transparent;
  --ripple-color: transparent;
  flex: 1 1 0;
  min-width: 0;
  max-width: none;
  padding: 0;
}

ion-tab-button::part(native) {
  margin: 3px 2px;
  border-radius: 15px;
  transition: background 180ms ease;
}

ion-tab-button.tab-selected::part(native) {
  background: var(--app-primary-soft);
}

ion-tab-button ion-icon {
  font-size: 24px;
}

ion-tab-button ion-label {
  max-width: 100%;
  margin: 3px 0 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-family: var(--ion-font-family);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.tab-icon-wrap {
  position: relative;
  display: inline-flex;
}

.tab-dot {
  position: absolute;
  top: -2px;
  right: -4px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #ef4444;
  border: 2px solid var(--app-surface);
}

/* Colonne Publier */
.publish-tab::part(native) {
  background: transparent;
}

.publish-tab.tab-selected::part(native) {
  background: var(--app-primary-soft);
}

.publish-circle {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border: 2px solid var(--app-primary);
  border-radius: 50%;
  color: var(--app-primary);
}

.publish-circle ion-icon {
  font-size: 19px;
}

@media (max-width: 360px) {
  ion-tab-button ion-label {
    font-size: 10px;
  }
}
</style>
