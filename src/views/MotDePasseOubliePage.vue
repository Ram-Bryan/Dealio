<template>
  <ion-page>
    <EnteteApplication />
    <ion-content>
      <main class="contenu">
        <div class="intro">
          <span class="icone">
            <ion-icon
              :icon="mailOutline"
              aria-hidden="true"
            />
          </span>
          <h1>Mot de passe oublié ?</h1>
          <p>Saisissez l’adresse email de votre compte. Nous vous enverrons un lien pour choisir un nouveau mot de passe.</p>
        </div>

        <form
          v-if="!envoye"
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
            autocomplete="email"
            autocapitalize="none"
            inputmode="email"
            required
            @update:model-value="modifierChamp('email', $event)"
            @blur="validerALaSortie('email')"
          />
          <p
            v-if="erreur"
            class="erreur"
            role="alert"
          >
            {{ erreur }}
          </p>
          <BoutonPrincipal
            label="Envoyer le lien"
            :loading="enCours"
          />
        </form>

        <section
          v-else
          class="confirmation"
          role="status"
        >
          <ion-icon
            :icon="checkmarkCircleOutline"
            aria-hidden="true"
          />
          <h2>Vérifiez votre boîte mail</h2>
          <p>{{ MESSAGES_AUTH.resetMotDePasseEnvoye }}</p>
          <p>Pensez à vérifier vos courriers indésirables.</p>
        </section>

        <p class="retour">
          Vous vous souvenez de votre mot de passe ?
          <RouterLink to="/connexion">Se connecter</RouterLink>
        </p>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonIcon, IonPage } from '@ionic/vue'
import { checkmarkCircleOutline, mailOutline } from 'ionicons/icons'
import { RouterLink } from 'vue-router'

import { MESSAGES_AUTH } from '@/constants/auth'
import { useMotDePasseOublie } from '@/composables/useMotDePasseOublie'
import BoutonPrincipal from '@/components/inscription/BoutonPrincipal.vue'
import ChampSaisie from '@/components/inscription/ChampSaisie.vue'
import EnteteApplication from '@/components/inscription/EnteteApplication.vue'

const { champs, erreurs, erreur, enCours, envoye, modifierChamp, validerALaSortie, soumettre } =
  useMotDePasseOublie()
</script>

<style scoped>
.contenu { display: grid; gap: 24px; max-width: 480px; margin: 0 auto; padding: 24px 16px 48px; }
.intro { display: grid; justify-items: center; gap: 8px; text-align: center; }
.icone { display: flex; align-items: center; justify-content: center; width: 56px; height: 56px; color: var(--ion-color-primary); background: var(--app-surface-container); border-radius: 999px; font-size: 28px; }
h1, h2 { margin: 0; color: var(--ion-text-color); } h1 { font-size: 22px; } h2 { font-size: 18px; }
p { margin: 0; color: var(--app-text-secondary); font-size: 14px; line-height: 1.5; }
.formulaire, .confirmation { display: grid; gap: 16px; }
.confirmation { justify-items: center; padding: 24px 16px; text-align: center; background: var(--app-surface); border-radius: var(--app-radius); box-shadow: var(--app-shadow); }
.confirmation ion-icon { color: var(--ion-color-success); font-size: 40px; }
.erreur { padding: 12px; color: var(--app-error); background: var(--app-surface); border: 1px solid var(--app-error); border-radius: var(--app-radius); font-size: 13px; }
.retour { text-align: center; } .retour a { color: var(--ion-color-primary); font-weight: 700; text-decoration: none; }
</style>
