<template>
  <section class="signup-view">
    <header class="signup-brand">
      <img
        src="/icon-app.png"
        alt=""
        class="signup-logo"
      >
      <span>Dealio</span>
    </header>

    <div class="signup-head">
      <h1>Créer un compte</h1>
      <p>Rejoignez Dealio, vendez et trouvez en quelques secondes.</p>
    </div>

    <form
      class="signup-form"
      novalidate
      @submit.prevent="$emit('submit')"
    >
      <FormField
        id="nom"
        :model-value="nom"
        label="Nom complet"
        placeholder="Ex : Rakoto Jean"
        :icon="personOutline"
        autocomplete="name"
        :error="nomErreur"
        @update:model-value="$emit('update:nom', $event)"
        @blur="$emit('valider-nom')"
      />

      <TelephoneInput
        :model-value="telephone"
        :indicatif="codePays"
        label="Téléphone"
        :error="telephoneErreur"
        hide-icon
        @update:model-value="$emit('update:telephone', $event)"
        @update:indicatif="$emit('update:code-pays', $event)"
        @blur="$emit('valider-telephone')"
      />

      <FormField
        id="email-inscription"
        :model-value="email"
        label="Adresse e-mail"
        type="email"
        placeholder="nom@exemple.com"
        :icon="mailOutline"
        autocomplete="email"
        :error="emailErreur"
        @update:model-value="$emit('update:email', $event)"
        @blur="$emit('valider-email')"
      />

      <FormField
        id="password-inscription"
        :model-value="motDePasse"
        label="Mot de passe"
        type="password"
        placeholder="Minimum 6 caractères"
        :icon="lockClosedOutline"
        autocomplete="new-password"
        password-toggle
        :error="passwordErreur"
        @update:model-value="$emit('update:mot-de-passe', $event)"
        @blur="$emit('valider-mot-de-passe')"
      />

      <ErrorAlert :message="erreurGenerale" />

      <div class="submit-spacer">
        <PrimaryButton
          type="submit"
          label="Créer mon compte"
          :loading="chargement"
          :disabled="chargement || chargementGoogle"
        />
      </div>

      <div class="separator">
        <span>ou</span>
      </div>

      <button
        type="button"
        class="google-button"
        :disabled="chargementGoogle"
        @click="$emit('google')"
      >
        <img
          class="google-icon"
          src="/google-logo.svg"
          alt=""
        >
        <span>{{ chargementGoogle ? 'Connexion…' : "S'inscrire avec Google" }}</span>
      </button>
    </form>

    <p class="switch-mode switch-mode--signup">
      Vous avez déjà un compte ?
      <button
        type="button"
        @click="$emit('switch-mode')"
      >
        Se connecter
      </button>
    </p>
  </section>
</template>

<script setup lang="ts">
import { lockClosedOutline, mailOutline, personOutline } from 'ionicons/icons'
import FormField from '@/components/FormField.vue'
import TelephoneInput from '@/components/TelephoneInput.vue'
import PrimaryButton from '@/components/PrimaryButton.vue'
import ErrorAlert from '@/components/ErrorAlert.vue'

defineProps<{
  nom: string
  telephone: string
  codePays: string
  email: string
  motDePasse: string
  nomErreur: string
  telephoneErreur: string
  emailErreur: string
  passwordErreur: string
  erreurGenerale: string
  chargement: boolean
  chargementGoogle: boolean
}>()

defineEmits<{
  'update:nom': [value: string]
  'update:telephone': [value: string]
  'update:code-pays': [value: string]
  'update:email': [value: string]
  'update:mot-de-passe': [value: string]
  submit: []
  google: []
  'switch-mode': []
  'valider-nom': []
  'valider-telephone': []
  'valider-email': []
  'valider-mot-de-passe': []
}>()
</script>

<style scoped>
.signup-brand {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 18px;
  color: var(--app-primary);
  font-size: 21px;
  font-weight: 800;
  letter-spacing: -0.04em;
}

.signup-logo {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  object-fit: cover;
  box-shadow: 0 5px 14px rgba(30, 58, 138, 0.22);
}

.signup-head {
  margin: 4px 0 14px;
}

.signup-head h1 {
  margin: 0 0 8px;
  color: var(--app-text);
  font-size: 29px;
  font-weight: 800;
  letter-spacing: -0.045em;
  line-height: 1.1;
}

.signup-head p {
  margin: 0;
  color: var(--app-text-secondary);
  font-size: 14px;
  line-height: 1.55;
}

.signup-form {
  display: block;
}

.submit-spacer {
  margin-top: 12px;
}

@media (max-width: 360px) {
  .signup-head h1 {
    font-size: 26px;
  }
}
</style>