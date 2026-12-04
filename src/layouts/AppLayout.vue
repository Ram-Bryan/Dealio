<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet />

      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="accueil" href="/accueil">
          <ion-icon :icon="homeOutline" />
          <ion-label>Accueil</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="favoris" href="/favoris">
          <ion-icon :icon="heartOutline" />
          <ion-label>Favoris</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="publier" href="/publier">
          <ion-icon :icon="addCircleOutline" />
          <ion-label>Publier</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="mes-annonces" href="/mes-annonces">
          <ion-icon :icon="albumsOutline" />
          <ion-label>Publiées</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="profil" href="/profil">
          <ion-icon :icon="personOutline" />
          <ion-label>Profil</ion-label>
          <ion-badge v-if="badgeProfil" color="danger" class="dot" aria-label="Profil ou notifications à voir" />
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonBadge,
  IonIcon,
  IonLabel,
  IonPage,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
} from '@ionic/vue'
import { addCircleOutline, albumsOutline, heartOutline, homeOutline, personOutline } from 'ionicons/icons'
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useNotificationsStore } from '@/stores/notifications'

const auth = useAuthStore()
const notifications = useNotificationsStore()

const badgeProfil = computed(() => {
  const email = auth.utilisateur?.email || auth.profil?.email
  const telephone = auth.profil?.telephone
  return notifications.nombre > 0 || !email || !telephone
})
</script>

<style scoped>
ion-tab-bar {
  --background: rgba(255, 255, 255, 0.94);
  --border: 1px solid var(--app-border);
  --color: var(--app-text-muted);
  --color-selected: var(--app-primary-container);
  /* Ionic uses width:auto and content-box here; force the surface to span the viewport. */
  align-self: stretch;
  box-sizing: border-box !important;
  width: 100%;
  min-width: 100%;
  max-width: none;
  margin: 0;
  position: relative;
  padding-block: 6px;
  padding-inline: max(8px, env(safe-area-inset-left)) max(8px, env(safe-area-inset-right));
  padding-bottom: calc(6px + env(safe-area-inset-bottom));
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  box-shadow: 0 -6px 24px rgba(15, 23, 42, 0.06);
}

@media (prefers-color-scheme: dark) {
  ion-tab-bar {
    --background: rgba(19, 37, 60, 0.94);
  }
}

/* 5 colonnes strictement égales : un label long n'élargit plus son bouton */
ion-tab-button {
  flex: 1 1 0;
  min-width: 0;
  max-width: none;
  --padding-top: 0;
  --padding-bottom: 0;
}

ion-tab-button::part(native) {
  margin: 0 2px;
  padding: 5px 2px 4px;
  border-radius: 14px;
  transition: background-color 170ms ease, transform 140ms ease;
}

ion-tab-button:active::part(native) {
  transform: scale(0.95);
}

ion-tab-button.tab-selected::part(native) {
  background: var(--app-primary-soft);
}

ion-tab-button ion-icon {
  font-size: 22px;
  margin-bottom: 1px;
}

ion-tab-button ion-label {
  max-width: 100%;
  margin-top: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0;
}

/* Point rouge (sans chiffre) */
.dot {
  min-width: 0;
  width: 9px;
  height: 9px;
  padding: 0;
  border-radius: 50%;
  position: absolute;
  top: 6px;
  right: calc(50% - 18px);
  box-shadow: 0 0 0 2px var(--app-surface);
}

@media (max-width: 360px) {
  ion-tab-button ion-label {
    font-size: 10px;
  }
}
</style>
