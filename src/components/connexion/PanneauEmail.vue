<template>
  <form
    class="panneau"
    novalidate
    @submit.prevent="soumettre"
  >
    <div class="carte">
      <ChampSaisie
        id="email"
        label="Adresse email"
        type="email"
        placeholder="nom@exemple.mg"
        :model-value="champs.email"
        :icone="mailOutline"
        :erreur="erreurs.email"
        autocomplete="username"
        autocapitalize="none"
        inputmode="email"
        required
        @update:model-value="modifierChamp('email', $event)"
        @blur="validerALaSortie('email')"
      >
        <template #info>
          <span>Personnel ou Pro</span>
        </template>
      </ChampSaisie>
      <MotDePasseMaquette
        id="motDePasse"
        :model-value="champs.motDePasse"
        :erreur="erreurs.motDePasse"
        autocomplete="current-password"
        lien-oubli="/mot-de-passe-oublie"
        @update:model-value="modifierChamp('motDePasse', $event)"
        @blur="validerALaSortie('motDePasse')"
      />
    </div>
    <p
      v-if="erreurGenerale"
      class="erreur-generale"
      role="alert"
    >
      {{ erreurGenerale }}
    </p>
    <BoutonPrincipal
      label="Se connecter par Email"
      :loading="enCours"
    />
    <SeparateurGoogle />
  </form>
</template>
<script setup lang="ts">
import { mailOutline } from 'ionicons/icons'

import { useFormulaireConnexion } from '@/composables/useFormulaireConnexion'
import BoutonPrincipal from '@/components/inscription/BoutonPrincipal.vue'
import ChampSaisie from '@/components/inscription/ChampSaisie.vue'
import MotDePasseMaquette from '@/components/inscription/MotDePasseMaquette.vue'
import SeparateurGoogle from './SeparateurGoogle.vue'

const { champs, erreurs, erreurGenerale, enCours, modifierChamp, validerALaSortie, soumettre } =
  useFormulaireConnexion()
</script>
<style scoped>
.panneau { display: grid; gap: 16px; }
.carte { display: grid; gap: 16px; padding: 16px; background: var(--app-surface); border-radius: var(--app-radius); box-shadow: var(--app-shadow); }
.carte :deep(.controle) { background: var(--app-surface-container-low); }
.erreur-generale { margin: 0; padding: 12px; color: var(--app-error); background: var(--app-surface); border: 1px solid var(--app-error); border-radius: var(--app-radius); font-size: 13px; }
</style>
