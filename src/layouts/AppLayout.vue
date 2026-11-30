<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet />

      <ion-tab-bar>
        <ion-tab-button
          tab="accueil"
          href="/accueil"
        >
          <ion-icon :icon="homeOutline" />
          <ion-label>Accueil</ion-label>
        </ion-tab-button>

        <ion-tab-button
          tab="favoris"
          href="/favoris"
        >
          <ion-icon :icon="heartOutline" />
          <ion-label>Favoris</ion-label>
        </ion-tab-button>

        <ion-tab-button
          tab="publier"
          href="/publier"
          class="publish-tab"
        >
          <ion-icon :icon="addCircleOutline" />
          <ion-label>Publier</ion-label>
        </ion-tab-button>

        <ion-tab-button
          tab="mes-annonces"
          href="/mes-annonces"
        >
          <ion-icon :icon="listOutline" />
          <ion-label>Mes annonces</ion-label>
        </ion-tab-button>

        <ion-tab-button
          tab="profil"
          href="/profil"
        >
          <ion-icon :icon="personOutline" />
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
import { addCircleOutline, heartOutline, homeOutline, listOutline, personOutline } from 'ionicons/icons'
</script>

<style scoped>
ion-tab-bar {
  --background: var(--app-surface);
  border-top: 1px solid var(--app-border);
}

.publish-tab ion-icon {
  color: var(--ion-color-primary);
}
</style>
