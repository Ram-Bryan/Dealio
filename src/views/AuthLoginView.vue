<template>
  <section class="login-view">
    <header class="login-head">
      <div class="login-logo">
        <img
          src="/icon-app.png"
          alt="Dealio"
        >
      </div>
      <h1>Bon retour sur Dealio</h1>
      <p>Dealez les meilleures offres autour de vous.</p>
    </header>

    <form
      class="login-form"
      novalidate
      @submit.prevent="$emit('submit')"
    >
      <FormField
        id="email"
        :model-value="email"
        label="Adresse e-mail"
        type="email"
        placeholder="exemple@dealio.com"
        :icon="mailOutline"
        autocomplete="email"
        :error="emailErreur"
        @update:model-value="$emit('update:email', $event)"
        @blur="$emit('valider-email')"
      />

      <FormField
        id="password"
        :model-value="motDePasse"
        label="Mot de passe"
        type="password"
        placeholder="Votre mot de passe"
        :icon="lockClosedOutline"
        autocomplete="current-password"
        password-toggle
        :error="passwordErreur"
        @update:model-value="$emit('update:mot-de-passe', $event)"
        @blur="$emit('valider-mot-de-passe')"
      >
        <template #label-action>
          <RouterLink
            class="label-action"
            to="/mot-de-passe-oublie"
          >Mot de passe oublié ?</RouterLink>
        </template>
      </FormField>

      <ErrorAlert :message="erreurGenerale" />

      <PrimaryButton
        type="submit"
        label="Se connecter"
        :loading="chargement"
        :disabled="chargement || chargementGoogle"
      />
    </form>

    <div class="separator">
      <span>ou continuer avec</span>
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
      <span>{{ chargementGoogle ? 'Connexion…' : 'Continuer avec Google' }}</span>
    </button>

    <p class="switch-mode">
      Pas encore de compte ?
      <button
        type="button"
        @click="$emit('switch-mode')"
      >
        Créer un compte
      </button>
    </p>
  </section>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { lockClosedOutline, mailOutline } from 'ionicons/icons'
import FormField from '@/components/FormField.vue'
import PrimaryButton from '@/components/PrimaryButton.vue'
import ErrorAlert from '@/components/ErrorAlert.vue'

defineProps<{
  email: string
  motDePasse: string
  emailErreur: string
  passwordErreur: string
  erreurGenerale: string
  chargement: boolean
  chargementGoogle: boolean
}>()

defineEmits<{
  'update:email': [value: string]
  'update:mot-de-passe': [value: string]
  submit: []
  google: []
  'switch-mode': []
  'valider-email': []
  'valider-mot-de-passe': []
}>()
</script>

<style scoped>
.login-head {
  display: grid;
  justify-items: center;
  margin: 12px 0 28px;
  text-align: center;
}

.login-logo {
  width: 86px;
  height: 86px;
  margin-bottom: 20px;
  overflow: hidden;
  border-radius: 24px;
  box-shadow: 0 14px 34px rgba(30, 58, 138, 0.26);
}

.login-logo img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.login-head h1 {
  margin: 0 0 7px;
  color: var(--app-text);
  font-size: 29px;
  font-weight: 800;
  letter-spacing: -0.045em;
  line-height: 1.1;
}

.login-head p {
  max-width: 320px;
  margin: 0;
  color: var(--app-text-secondary);
  font-size: 14px;
  line-height: 1.5;
}

.login-form {
  display: block;
}

@media (max-width: 360px) {
  .login-head h1 {
    font-size: 26px;
  }
}
</style>