<template>
  <header class="entete">
    <div class="banniere">
      <ion-icon
        :icon="chevronBackOutline"
        aria-hidden="true"
      />
      <span>Bienvenue à Madagascar</span>
    </div>
    <h1>Créer un compte</h1>
    <p>
      Rejoignez la communauté Dealio pour publier vos annonces et contacter les vendeurs en direct par appel ou WhatsApp.
    </p>
  </header>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue'
import { chevronBackOutline } from 'ionicons/icons'
</script>

<style scoped>
.entete { padding: 8px 0 20px; }
.banniere { display: inline-flex; align-items: center; gap: 6px; margin-bottom: 12px; padding: 4px 10px; color: var(--ion-color-primary); background: var(--app-surface-container-high); border-radius: 999px; font-size: 11px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; }
h1 { margin: 0 0 8px; color: var(--ion-text-color); font-size: 24px; font-weight: 700; line-height: 30px; letter-spacing: -0.02em; }
p { margin: 0; color: var(--app-text-secondary); font-size: 14px; line-height: 1.55; }
</style>
