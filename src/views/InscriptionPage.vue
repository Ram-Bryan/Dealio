<template>
  <ion-page>
    <EnteteApplication />
    <ion-content>
      <main class="contenu">
        <EnteteInscription />
        <SelecteurRole v-model="typeCompte" />

        <div class="google">
          <ConnexionGoogle :type-compte-initial="typeCompte" />
          <div class="separateur">
            <span />
            <p>ou avec vos coordonnées</p>
            <span />
          </div>
        </div>

        <FormulaireInscription :type-compte="typeCompte" />

        <p class="deja-compte">
          Vous avez déjà un compte ?
          <RouterLink to="/connexion">Se connecter</RouterLink>
        </p>

        <BlocConfiance />
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonPage } from '@ionic/vue'
import { ref } from 'vue'
import { RouterLink } from 'vue-router'

import FormulaireInscription from '@/components/forms/FormulaireInscription.vue'
import BlocConfiance from '@/components/inscription/BlocConfiance.vue'
import ConnexionGoogle from '@/components/inscription/ConnexionGoogle.vue'
import EnteteApplication from '@/components/inscription/EnteteApplication.vue'
import EnteteInscription from '@/components/inscription/EnteteInscription.vue'
import SelecteurRole from '@/components/inscription/SelecteurRole.vue'
import type { TypeCompte } from '@/types/utilisateur'

const typeCompte = ref<TypeCompte>('particulier')
</script>

<style scoped>
.contenu {
  max-width: 520px;
  margin: 0 auto;
  padding: 8px 16px 48px;
}
.google {
  margin-top: 24px;
  margin-bottom: 20px;
}
.separateur {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 0;
}
.separateur span {
  flex: 1;
  height: 1px;
  background: var(--app-border);
  opacity: 0.5;
}
.separateur p {
  flex-shrink: 0;
  margin: 0;
  color: var(--app-text-secondary);
  font-size: 13px;
  font-weight: 500;
}
.deja-compte {
  margin: 40px 0 0;
  color: var(--app-text-secondary);
  text-align: center;
  font-size: 14px;
}
.deja-compte a {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  color: var(--ion-color-primary);
  font-weight: 700;
  text-decoration: none;
}
</style>
