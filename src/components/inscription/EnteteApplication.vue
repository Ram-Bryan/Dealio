<template>
  <header class="barre">
    <button
      type="button"
      class="icone-bouton retour"
      aria-label="Retour"
      title="Retour"
    >
      <ion-icon
        :icon="chevronBackOutline"
        aria-hidden="true"
      />
    </button>

    <div class="marque">
      <span class="pastille">D</span>
      <span>Dealio</span>
    </div>

    <div class="actions">
      <button
        type="button"
        class="icone-bouton"
        aria-label="Notifications"
        title="Notifications"
      >
        <ion-icon
          :icon="notificationsOutline"
          aria-hidden="true"
        />
        <span class="point" />
      </button>
      <button
        type="button"
        class="icone-bouton profil"
        aria-label="Profil utilisateur"
        title="Profil utilisateur"
      >
        <ion-icon
          :icon="personCircleOutline"
          aria-hidden="true"
        />
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue'
import { chevronBackOutline, notificationsOutline, personCircleOutline } from 'ionicons/icons'
</script>

<style scoped>
.barre { display: flex; flex-shrink: 0; align-items: center; justify-content: space-between; height: 64px; padding: 0 16px; background: var(--app-surface); border-bottom: 1px solid var(--app-surface-container-high); }
.icone-bouton { position: relative; display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; padding: 0; color: var(--ion-text-color); background: transparent; border: 0; border-radius: 999px; cursor: pointer; font-size: 24px; }
.icone-bouton:active { background: var(--app-surface-container); }
.point { position: absolute; top: 10px; right: 10px; width: 8px; height: 8px; background: var(--app-error); border: 2px solid var(--app-surface); border-radius: 999px; }
.marque { display: flex; align-items: center; gap: 8px; color: var(--ion-text-color); font-size: 17px; font-weight: 700; }
.pastille { display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; color: var(--app-on-primary); background: var(--ion-color-primary); border-radius: 999px; font-size: 16px; }
.actions { display: flex; align-items: center; gap: 4px; }
.profil { color: var(--app-text-secondary); }
</style>
