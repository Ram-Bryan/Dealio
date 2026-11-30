<template>
  <div class="haut">
    <span class="ville">
      <span
        class="point"
        aria-hidden="true"
      />
      Antananarivo &amp; Provinces
    </span>
    <RouterLink
      class="invite"
      to="/accueil"
    >
      Passer en invité →
    </RouterLink>
  </div>
  <header class="hero">
    <div
      class="decoration"
      aria-hidden="true"
    />
    <div class="contenu">
      <div class="securite">
        <span class="badge">
          <ion-icon
            :icon="shieldCheckmarkOutline"
            aria-hidden="true"
          />
        </span>
        <span>Espace Sécurisé</span>
      </div>
      <h2>Bienvenue sur Dealio</h2>
      <p>
        Connectez-vous pour publier, enregistrer vos pépites et échanger en direct avec les
        vendeurs par WhatsApp &amp; Appel.
      </p>
    </div>
  </header>
</template>
<script setup lang="ts">
import { IonIcon } from '@ionic/vue'
import { shieldCheckmarkOutline } from 'ionicons/icons'
import { RouterLink } from 'vue-router'
</script>
<style scoped>
.haut { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 12px; }
.ville { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; color: var(--app-text-secondary); background: var(--app-surface-container); border-radius: 999px; box-shadow: var(--app-shadow); font-size: 11px; font-weight: 600; }
.point { width: 6px; height: 6px; background: var(--ion-color-secondary); border-radius: 999px; }
.invite { display: inline-flex; align-items: center; gap: 4px; color: var(--ion-color-primary); font-size: 12px; font-weight: 700; text-decoration: none; }
.hero { position: relative; overflow: hidden; padding: 16px; color: var(--app-on-primary); background: linear-gradient(135deg, var(--app-surface-container-high), var(--ion-color-primary)); border-radius: var(--app-radius); box-shadow: var(--app-shadow-md); }
.decoration { position: absolute; right: -24px; bottom: -32px; width: 128px; height: 128px; background: rgba(255, 255, 255, 0.08); border-radius: 999px; }
.contenu { position: relative; display: grid; gap: 4px; }
.securite { display: flex; align-items: center; gap: 8px; font-size: 10px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
.badge { display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; background: rgba(255, 255, 255, 0.12); border-radius: var(--app-radius-sm); font-size: 18px; }
h2 { margin: 0; font-size: 20px; font-weight: 800; letter-spacing: -0.02em; }
p { margin: 0; color: var(--app-primary-fixed); font-size: 12px; line-height: 1.5; }
</style>
