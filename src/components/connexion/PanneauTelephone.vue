<template>
  <form
    class="panneau"
    novalidate
    @submit.prevent="codeEnvoye ? verifierCode() : envoyerCode()"
  >
    <div
      :id="CONTENEUR_RECAPTCHA"
      class="recaptcha"
      aria-hidden="true"
    />
    <div class="carte">
      <ChampSaisie
        v-if="!codeEnvoye"
        id="telephone"
        label="Numéro mobile *"
        type="tel"
        placeholder="34 12 345 67"
        prefixe="🇲🇬 +261 •"
        :model-value="telephone"
        :erreur="erreur"
        autocomplete="tel"
        inputmode="tel"
        :maxlength="12"
        required
        @update:model-value="mettreAJourTelephone"
      >
        <template #info>
          <span>Telma • Orange • Airtel</span>
        </template>
        <template #aide>
          <p class="aide">
            <ion-icon
              :icon="chatbubbleOutline"
              aria-hidden="true"
            />
            Un SMS contenant un code sécurisé à 6 chiffres vous sera expédié gratuitement via Firebase Phone Auth.
          </p>
        </template>
      </ChampSaisie>
      <ChampSaisie
        v-else
        id="codeSms"
        label="Code reçu par SMS"
        placeholder="123456"
        :model-value="code"
        :erreur="erreur"
        inputmode="numeric"
        :maxlength="6"
        required
        @update:model-value="mettreAJourCode"
      />
      <BoutonPrincipal
        :label="codeEnvoye ? 'Vérifier le code' : 'Recevoir le code par SMS'"
        :loading="enCours"
      />
      <p class="recaptcha-note">
        <ion-icon
          :icon="checkmarkCircleOutline"
          aria-hidden="true"
        />
        Vérification invisible reCAPTCHA activée
      </p>
    </div>
    <SeparateurGoogle />
    <div class="indicateurs">
      <div>
        <ion-icon
          :icon="flashOutline"
          aria-hidden="true"
        />
        <span><strong>Instant 0 Ar</strong>SMS sans frais</span>
      </div>
      <div>
        <ion-icon
          :icon="lockClosedOutline"
          aria-hidden="true"
        />
        <span><strong>Sans mot de passe</strong>Connexion par OTP</span>
      </div>
    </div>
  </form>
</template>
<script setup lang="ts">
import { IonIcon } from '@ionic/vue'
import { checkmarkCircleOutline, chatbubbleOutline, flashOutline, lockClosedOutline } from 'ionicons/icons'

import {
  CONTENEUR_RECAPTCHA,
  useConnexionTelephone,
} from '@/composables/useConnexionTelephone'
import BoutonPrincipal from '@/components/inscription/BoutonPrincipal.vue'
import ChampSaisie from '@/components/inscription/ChampSaisie.vue'
import SeparateurGoogle from './SeparateurGoogle.vue'

const {
  telephone,
  code,
  erreur,
  enCours,
  codeEnvoye,
  mettreAJourTelephone,
  mettreAJourCode,
  envoyerCode,
  verifierCode,
} = useConnexionTelephone()
</script>
<style scoped>
.panneau { display: grid; gap: 16px; }
.recaptcha { position: absolute; width: 1px; height: 1px; overflow: hidden; }
.carte { display: grid; gap: 12px; padding: 16px; background: var(--app-surface); border-radius: var(--app-radius); box-shadow: var(--app-shadow); }
.carte :deep(.controle) { background: var(--app-surface-container-low); }
.aide { display: flex; gap: 6px; margin: 0; color: var(--app-text-secondary); font-size: 11px; }
.recaptcha-note { display: flex; align-items: center; justify-content: center; gap: 6px; margin: 0; color: var(--app-text-secondary); font-size: 10px; }
.indicateurs { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.indicateurs > div { display: flex; align-items: center; gap: 8px; padding: 10px; color: var(--ion-color-primary); background: var(--app-surface); border-radius: var(--app-radius); box-shadow: var(--app-shadow); }
.indicateurs span { display: grid; color: var(--app-text-secondary); font-size: 10px; }
.indicateurs strong { color: var(--ion-text-color); font-size: 12px; }
</style>
