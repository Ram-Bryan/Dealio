<template>
  <ion-page>
    <ion-content class="reset-page" :fullscreen="true">
      <main class="reset-shell">
        <header class="reset-brand">
          <img src="/icon-app.png" alt="" class="reset-brand__logo" />
          <span class="reset-brand__name">Dealio</span>
        </header>

        <section v-if="pret" class="reset-card">
          <RouterLink class="reset-back" to="/connexion">
            <ion-icon :icon="arrowBackOutline" aria-hidden="true" />
            Retour à la connexion
          </RouterLink>

          <div v-if="!envoye" class="reset-content">
            <div class="reset-heading">
              <h1 class="reset-heading__title">Mot de passe oublié ?</h1>
              <p class="reset-heading__text">
                Saisissez l'adresse e-mail de votre compte. Nous vous enverrons un lien
                pour en choisir un nouveau.
              </p>
            </div>

            <form class="reset-form" novalidate @submit.prevent="envoyer">
              <FormField
                id="reset-email"
                :model-value="email"
                label="Adresse e-mail"
                type="email"
                placeholder="adresse@email.com"
                :leading-icon="mailOutline"
                :error="erreurEmail"
                @update:model-value="modifierEmail"
                @blur="validerEmail"
              />

              <ErrorMessage :message="erreurGenerale" />

              <PrimaryButton
                type="submit"
                label="Envoyer le lien"
                size="lg"
                :loading="chargement"
                :disabled="chargement"
              />
            </form>
          </div>

          <div v-else class="reset-confirm" role="status" aria-live="polite">
            <div class="reset-confirm__icon">
              <ion-icon :icon="checkmarkCircleOutline" aria-hidden="true" />
            </div>
            <h1 class="reset-confirm__title">Vérifiez votre boîte e-mail</h1>
            <p class="reset-confirm__text">
              Si un compte correspond à cette adresse, un lien de réinitialisation
              vient d'être envoyé.
            </p>
            <p class="reset-confirm__hint">Pensez à vérifier vos courriers indésirables.</p>
            <RouterLink class="reset-confirm__btn" to="/connexion">
              Retour à la connexion
            </RouterLink>
          </div>
        </section>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonContent,
  IonIcon,
  IonPage,
  onIonViewDidLeave,
  onIonViewWillEnter,
} from '@ionic/vue'
import {
  arrowBackOutline,
  checkmarkCircleOutline,
  mailOutline,
} from 'ionicons/icons'
import { ref } from 'vue'
import { RouterLink } from 'vue-router'

import ErrorMessage from '@/components/ErrorMessage.vue'
import FormField from '@/components/FormField.vue'
import PrimaryButton from '@/components/PrimaryButton.vue'
import { envoyerLienReinitialisationMotDePasse } from '@/services/auth'
import { messageErreurClient } from '@/utils/errors'

const email = ref('')
const erreurEmail = ref('')
const erreurGenerale = ref('')
const chargement = ref(false)
const envoye = ref(false)
const pret = ref(false)

function modifierEmail(valeur: string): void {
  email.value = valeur
  erreurEmail.value = ''
  erreurGenerale.value = ''
}

function validerEmail(): void {
  const adresse = email.value.trim().toLowerCase()
  erreurEmail.value = !adresse
    ? 'Saisissez votre adresse e-mail.'
    : !/^\S+@\S+\.\S+$/.test(adresse)
      ? 'Saisissez une adresse e-mail valide.'
      : ''
}

async function envoyer(): Promise<void> {
  const adresse = email.value.trim().toLowerCase()
  erreurEmail.value = ''
  erreurGenerale.value = ''

  if (!adresse) {
    erreurEmail.value = 'Saisissez votre adresse e-mail.'
    return
  }
  if (!/^\S+@\S+\.\S+$/.test(adresse)) {
    erreurEmail.value = 'Saisissez une adresse e-mail valide.'
    return
  }

  chargement.value = true
  try {
    await envoyerLienReinitialisationMotDePasse(adresse)
    envoye.value = true
  } catch (error) {
    erreurGenerale.value = messageErreurClient(
      error,
      'Impossible d\'envoyer le lien. Vérifiez votre connexion puis réessayez.',
    )
  } finally {
    chargement.value = false
  }
}

function reinitialiser(): void {
  email.value = ''
  erreurEmail.value = ''
  erreurGenerale.value = ''
  chargement.value = false
  envoye.value = false
  pret.value = false
}

onIonViewWillEnter(() => {
  reinitialiser()
  pret.value = true
})

onIonViewDidLeave(reinitialiser)
</script>

<style scoped>
.reset-page {
  --background: var(--md-surface);
}

.reset-shell {
  width: min(100% - 32px, 440px);
  min-height: 100dvh;
  margin: 0 auto;
  padding: calc(env(safe-area-inset-top) + 40px) 0 calc(32px + env(safe-area-inset-bottom));
  display: flex;
  flex-direction: column;
}

/* ═════════ BRAND ═════════ */
.reset-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 28px;
}

.reset-brand__logo {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  object-fit: cover;
  box-shadow: var(--app-elevation-1);
}

.reset-brand__name {
  font: var(--typescale-title-lg);
  color: var(--md-primary);
  letter-spacing: -0.02em;
}

/* ═════════ CARD ═════════ */
.reset-card {
  padding: 24px 22px;
  border-radius: var(--app-radius-lg);
  background: var(--md-surface-container-lowest);
  box-shadow: var(--app-elevation-2);
}

.reset-back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 24px;
  color: var(--md-on-surface-variant);
  font: var(--typescale-label-md);
  font-weight: 500;
  text-decoration: none;
  transition: color var(--duration-short) var(--ease-standard);
}
.reset-back:hover { color: var(--md-primary); }
.reset-back ion-icon { font-size: 16px; }

/* ═════════ CONTENT ═════════ */
.reset-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.reset-heading__title {
  margin: 0 0 8px;
  font: var(--typescale-headline-md);
  color: var(--md-on-surface);
  letter-spacing: -0.025em;
}

.reset-heading__text {
  margin: 0;
  font: var(--typescale-body-md);
  color: var(--md-on-surface-variant);
  line-height: 1.55;
}

.reset-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* ═════════ CONFIRMATION ═════════ */
.reset-confirm {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  animation: m3-fade-up var(--duration-emphasized) var(--ease-emphasized) both;
}

.reset-confirm__icon {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--md-secondary-container);
  color: var(--md-on-secondary-container);
  animation: m3-scale-in var(--duration-emphasized) var(--ease-emphasized) both;
}
.reset-confirm__icon ion-icon { font-size: 28px; }

.reset-confirm__title {
  margin: 0;
  font: var(--typescale-headline-md);
  color: var(--md-on-surface);
  letter-spacing: -0.025em;
}

.reset-confirm__text {
  margin: 0;
  font: var(--typescale-body-md);
  color: var(--md-on-surface-variant);
  line-height: 1.55;
}

.reset-confirm__hint {
  margin: 0;
  font: var(--typescale-label-md);
  color: var(--md-on-surface-variant);
  font-weight: 400;
}

.reset-confirm__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 48px;
  margin-top: 12px;
  border-radius: var(--app-radius-md);
  background: var(--md-primary);
  color: var(--md-on-primary);
  font: var(--typescale-label-lg);
  text-decoration: none;
  transition: transform var(--duration-short) var(--ease-emphasized);
}
.reset-confirm__btn:active { transform: scale(0.98); }
</style>