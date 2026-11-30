<template>
  <ion-page>
    <ion-content>
      <main class="contenu">
        <div class="invite">
          <RouterLink to="/accueil">
            Continuer sans compte →
          </RouterLink>
        </div>
        <header class="marque">
          <h1>
            Bienvenue sur Dealio
          </h1>
          <p>
            Connectez-vous pour publier, enregistrer vos pépites et échanger avec les vendeurs.
          </p>
        </header>
        <form
          class="formulaire"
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
            />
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
.contenu { max-width: 480px; margin: 0 auto; padding: 24px 16px 48px; }
.invite { display: flex; justify-content: flex-end; margin-bottom: 16px; }
.invite a { color: var(--ion-color-primary); font-size: 13px; font-weight: 600; text-decoration: none; }
.marque { margin-bottom: 24px; }
.marque h1 { margin: 0; color: var(--ion-color-primary); font-size: 28px; font-weight: 800; }
.marque p { margin: 8px 0 0; color: var(--app-text-secondary); font-size: 14px; line-height: 1.5; }
.carte { display: grid; gap: 16px; padding: 16px; background: var(--app-surface); border-radius: var(--app-radius); box-shadow: var(--app-shadow); }
.carte :deep(.controle) { background: var(--app-surface-container-low); }
.erreur-generale { margin: 0; padding: 12px; color: var(--app-error); background: var(--app-surface); border: 1px solid var(--app-error); border-radius: var(--app-radius); font-size: 13px; }
.liens { margin-top: 24px; text-align: center; }
.liens p { margin: 0; color: var(--app-text-secondary); font-size: 14px; }
.liens a { color: var(--ion-color-primary); font-weight: 700; text-decoration: none; }
.mention { margin: 16px 0 0; color: var(--app-text-secondary); text-align: center; font-size: 12px; }
</style>
