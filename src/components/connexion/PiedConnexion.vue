<template>
  <div class="inscription">
    <p>
      Pas encore de compte ?
      <RouterLink to="/inscription">
        S'inscrire gratuitement
      </RouterLink>
    </p>
    <p class="stat">
      <span
        class="point"
        aria-hidden="true"
      />
      Rejoignez plus de 45 000 acheteurs &amp; annonceurs sur Dealio
    </p>
  </div>
  <section class="securite">
    <div class="ligne">
      <span class="rond">
        <ion-icon
          :icon="shieldCheckmarkOutline"
          aria-hidden="true"
        />
      </span>
      <strong>Authentification protégée par Firebase Auth</strong>
    </div>
    <p>
      En poursuivant, vous attestez accepter les
      <a href="#">Conditions Générales d'Utilisation</a> et la politique malgache de protection
      des données privées (Loi n° 2014-038).
    </p>
  </section>
  <p class="assistance">
    <ion-icon
      :icon="helpCircleOutline"
      aria-hidden="true"
    />
    Besoin d'aide ? Assistance WhatsApp : <strong>+261 34 00 123 45</strong>
  </p>
</template>
<script setup lang="ts">
import { IonIcon } from '@ionic/vue'
import { helpCircleOutline, shieldCheckmarkOutline } from 'ionicons/icons'
import { RouterLink } from 'vue-router'
</script>
<style scoped>
.inscription { display: grid; gap: 8px; margin-top: 16px; text-align: center; }
.inscription p { margin: 0; color: var(--app-text-secondary); font-size: 13px; }
.inscription a { color: var(--ion-color-primary); font-weight: 800; text-decoration: none; }
.stat { display: flex; align-items: center; justify-content: center; gap: 6px; color: var(--ion-color-secondary); font-size: 11px; font-weight: 600; }
.point { width: 6px; height: 6px; background: var(--ion-color-secondary); border-radius: 999px; }
.securite { display: grid; gap: 8px; margin-top: 16px; padding: 12px; background: var(--app-surface-container-low); border-radius: var(--app-radius); }
.ligne { display: flex; align-items: center; gap: 8px; }
.rond { display: flex; flex-shrink: 0; align-items: center; justify-content: center; width: 28px; height: 28px; color: var(--ion-color-primary); background: var(--app-surface-container-high); border-radius: 999px; font-size: 16px; }
.securite strong { color: var(--ion-text-color); font-size: 12px; }
.securite p { margin: 0; color: var(--app-text-secondary); font-size: 10px; line-height: 1.5; }
.securite a { color: var(--ion-color-primary); text-decoration: underline; }
.assistance { display: flex; align-items: center; justify-content: center; gap: 6px; margin: 12px 0 0; color: var(--app-text-secondary); font-size: 10px; }
.assistance strong { color: var(--ion-text-color); }
</style>
