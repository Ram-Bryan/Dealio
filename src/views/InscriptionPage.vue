<template>
  <ion-page>
    <ion-content>
      <main class="contenu">
        <h1>Créer un compte</h1>
        <p class="sous-titre">
          Rejoignez la communauté Dealio pour publier vos annonces et contacter les vendeurs en direct.
        </p>

        <FormulaireInscription />

        <p class="deja-compte">
          Vous avez déjà un compte ?
          <RouterLink to="/connexion">Se connecter</RouterLink>
        </p>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage } from '@ionic/vue'
import { RouterLink } from 'vue-router'

import FormulaireInscription from '@/components/forms/FormulaireInscription.vue'
</script>

<style scoped>
.contenu { max-width: 520px; margin: 0 auto; padding: 24px 16px 48px; }
h1 { margin: 0 0 8px; font-size: 28px; }
.sous-titre { margin: 0 0 24px; color: var(--app-text-secondary); line-height: 1.5; }
.deja-compte { margin: 24px 0 0; color: var(--app-text-secondary); text-align: center; }
.deja-compte a { color: var(--ion-color-primary); font-weight: 600; }
</style>
