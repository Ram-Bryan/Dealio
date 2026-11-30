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
          <ion-icon :icon="add" />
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
          <div class="profile-tab-icon">
            <ion-icon :icon="personOutline" />
            <span v-if="badgeProfil" class="profile-badge" aria-label="Notifications ou informations à compléter" />
          </div>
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
  --background: var(--app-surface);
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 64px;
  border: 0;
  border-top: 1px solid rgba(229, 231, 235, 0.95);
  border-radius: 0;
  margin: 0;
  padding: 4px 2px max(4px, env(safe-area-inset-bottom));
  box-shadow: 0 -2px 12px rgba(15, 23, 42, 0.06);
}

ion-tab-button {
  --color: #9ca3af;
  --color-selected: var(--ion-color-primary);
  height: 56px;
}

ion-tab-button ion-icon { font-size: 23px; }
ion-tab-button ion-label { font-size: 11px; margin-top: 2px; }
.publish-tab {
  overflow: visible;
  position: relative;
}

.publish-tab ion-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 52px;
  height: 36px;
  padding: 10px;
  border-radius: 10px;
  color: #ffffff;
  background: var(--ion-color-primary);
  box-sizing: border-box;
  box-shadow: 0 5px 12px rgba(37, 99, 235, 0.28);
  font-size: 16px;
}

.publish-tab ion-label { display: none; }

.profile-tab-icon {
  position: relative;
  display: grid;
  place-items: center;
}

.profile-badge {
  position: absolute;
  top: -7px;
  right: -8px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #ef4444;
  border: 2px solid var(--app-surface);
}

@media (max-width: 360px) {
  ion-tab-button ion-label { font-size: 10px; }
}
</style>
