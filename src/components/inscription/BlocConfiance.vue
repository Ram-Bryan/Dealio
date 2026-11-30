<template>
  <section class="confiance">
    <div class="ligne">
      <span class="rond">
        <ion-icon
          :icon="shieldCheckmarkOutline"
          aria-hidden="true"
        />
      </span>
      <div>
        <h2>Sécurité &amp; Confiance Dealio</h2>
        <p>Firebase Auth • Chiffrement 256 bits</p>
      </div>
    </div>

    <div class="separateur" />

    <div class="details">
      <span>
        <ion-icon
          :icon="callOutline"
          aria-hidden="true"
        />
        Support WhatsApp 7j/7
      </span>
      <span class="serveur">
        <span class="point" />
        Serveur Tana en ligne
      </span>
    </div>
  </section>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue'
import { callOutline, shieldCheckmarkOutline } from 'ionicons/icons'
</script>

<style scoped>
.confiance { display: grid; gap: 12px; margin-top: 32px; padding: 16px; background: var(--app-surface-container-low); border-radius: var(--app-radius); box-shadow: var(--app-shadow); }
.ligne { display: flex; align-items: center; gap: 12px; }
.rond { display: flex; flex-shrink: 0; align-items: center; justify-content: center; width: 32px; height: 32px; color: var(--ion-color-secondary); background: var(--app-surface); border-radius: 999px; box-shadow: var(--app-shadow); font-size: 18px; }
h2 { margin: 0; color: var(--ion-text-color); font-size: 13px; font-weight: 700; }
p { margin: 2px 0 0; color: var(--app-text-secondary); font-size: 12px; }
.separateur { height: 1px; background: var(--app-border); opacity: 0.4; }
.details { display: flex; align-items: center; justify-content: space-between; gap: 8px; color: var(--app-text-secondary); font-size: 11px; font-weight: 600; }
.details > span { display: flex; align-items: center; gap: 6px; }
.point { width: 8px; height: 8px; background: var(--ion-color-secondary); border-radius: 999px; }
</style>
