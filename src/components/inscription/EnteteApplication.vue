<template>
  <header class="barre">
    <button
      type="button"
      class="icone-bouton retour"
      aria-label="Retour"
      title="Retour"
      @click="retour"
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
  </header>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue'
import { chevronBackOutline } from 'ionicons/icons'
import { useRouter } from 'vue-router'

const router = useRouter()

function retour(): void {
  void router.replace('/connexion')
}
</script>

<style scoped>
.barre { display: grid; grid-template-columns: 44px 1fr 44px; align-items: center; flex-shrink: 0; height: 64px; padding: 0 16px; background: var(--app-surface); border-bottom: 1px solid var(--app-surface-container-high); }
.icone-bouton { position: relative; display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; padding: 0; color: var(--ion-text-color); background: transparent; border: 0; border-radius: 999px; cursor: pointer; font-size: 24px; }
.icone-bouton:active { background: var(--app-surface-container); }
.marque { display: flex; align-items: center; justify-self: center; gap: 8px; color: var(--ion-text-color); font-size: 17px; font-weight: 700; }
.pastille { display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; color: var(--app-on-primary); background: var(--ion-color-primary); border-radius: 999px; font-size: 16px; }
</style>
