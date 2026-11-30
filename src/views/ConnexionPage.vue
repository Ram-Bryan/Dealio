<template>
  <ion-page>
    <ion-content>
      <main class="contenu">
        <header class="marque">
          <h1>
            Dealio
          </h1>
          <p>
            Trouvez, publiez et échangez des annonces près de chez vous.
          </p>
        </header>
        <form
          class="formulaire"
          novalidate
          @submit.prevent="soumettre"
        >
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
          />
          <MotDePasseMaquette
            id="motDePasse"
            :model-value="champs.motDePasse"
            :erreur="erreurs.motDePasse"
            autocomplete="current-password"
            @update:model-value="modifierChamp('motDePasse', $event)"
            @blur="validerALaSortie('motDePasse')"
          />
          <RouterLink
            class="oubli"
            to="/mot-de-passe-oublie"
          >
            Mot de passe oublié ?
          </RouterLink>
          <p
            v-if="erreurGenerale"
            class="erreur-generale"
            role="alert"
          >
            {{ erreurGenerale }}
          </p>
          <BoutonPrincipal
            label="Se connecter"
            :loading="enCours"
          />
        </form>
        <div class="liens">
          <p>
            Pas encore de compte ?
            <RouterLink to="/inscription">
              S'inscrire gratuitement
            </RouterLink>
          </p>
          <RouterLink to="/accueil">
            Continuer sans compte
          </RouterLink>
        </div>
        <p class="mention">
          En continuant, vous acceptez les Conditions d'utilisation.
        </p>
      </main>
    </ion-content>
  </ion-page>
</template>
<script setup lang="ts">
import { IonContent, IonPage } from '@ionic/vue'
import { mailOutline } from 'ionicons/icons'
import { RouterLink } from 'vue-router'
import { useFormulaireConnexion } from '@/composables/useFormulaireConnexion'
import BoutonPrincipal from '@/components/inscription/BoutonPrincipal.vue'
import ChampSaisie from '@/components/inscription/ChampSaisie.vue'
import MotDePasseMaquette from '@/components/inscription/MotDePasseMaquette.vue'
const { champs, erreurs, erreurGenerale, enCours, modifierChamp, validerALaSortie, soumettre } = useFormulaireConnexion()
</script>
<style scoped>
.contenu { max-width: 480px; margin: 0 auto; padding: 32px 16px 48px; }
.marque { margin-bottom: 32px; }
.marque h1 { margin: 0; color: var(--ion-color-primary); font-size: 32px; font-weight: 800; }
.marque p { margin: 8px 0 0; color: var(--app-text-secondary); font-size: 14px; line-height: 1.5; }
.formulaire { display: grid; gap: 16px; }
.oubli { justify-self: end; color: var(--ion-color-primary); font-size: 13px; font-weight: 600; text-decoration: none; }
.erreur-generale { margin: 0; padding: 12px; color: var(--app-error); background: var(--app-surface); border: 1px solid var(--app-error); border-radius: var(--app-radius); font-size: 13px; }
.liens { display: grid; gap: 12px; margin-top: 24px; text-align: center; }
.liens p { margin: 0; color: var(--app-text-secondary); font-size: 14px; }
.liens a { color: var(--ion-color-primary); font-weight: 700; text-decoration: none; }
.mention { margin: 24px 0 0; color: var(--app-text-secondary); text-align: center; font-size: 12px; }
</style>
