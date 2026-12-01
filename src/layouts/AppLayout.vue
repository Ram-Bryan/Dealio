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

        <ion-tab-button tab="publier" href="/publier" class="publish-tab" aria-label="Publier une annonce">
          <span class="publish-circle">
            <ion-icon :icon="add" />
          </span>
        </ion-tab-button>

        <ion-tab-button tab="mes-annonces" href="/mes-annonces">
          <ion-icon :icon="listOutline" />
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
import { add, heartOutline, homeOutline, listOutline, personOutline } from 'ionicons/icons'
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useNotificationsStore } from '@/stores/notifications'

// Si le texte est coupé sur ton téléphone, remplace par 'Publiées'
const LIBELLE_MES_ANNONCES = 'Mes annonces'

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
  --background: var(--app-surface);
  --border: 1px solid var(--app-border);
  --color: var(--app-text-secondary);
  --color-selected: var(--ion-color-primary);
  padding-bottom: env(safe-area-inset-bottom);
}

/* 5 colonnes strictement égales : un label long n'élargit plus son bouton */
ion-tab-button {
  flex: 1 1 0;
  min-width: 0;
  max-width: none;
}

ion-tab-button ion-icon {
  font-size: 24px;
}

ion-tab-button ion-label {
  max-width: 100%;
  margin-top: 2px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-size: 11px;
}

/* Bouton Publier : cercle plein, dans le flux, centré dans la colonne 3 */
.publish-circle {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--ion-color-primary);
  color: var(--ion-color-primary-contrast);
}

.publish-circle ion-icon {
  font-size: 26px;
}

/* Point rouge (sans chiffre) */
.dot {
  min-width: 0;
  width: 9px;
  height: 9px;
  padding: 0;
  border-radius: 50%;
}

@media (max-width: 360px) {
  ion-tab-button ion-label {
    font-size: 10px;
  }
}
</style>