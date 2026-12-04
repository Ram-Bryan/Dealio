<template>
  <ion-page>
    <ion-header class="app-header">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/connexion" text="" aria-label="Retour" />
        </ion-buttons>
        <ion-title class="center-title">Mot de passe oublié</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="reset-page">
      <main class="reset-shell">
        <section v-if="pret" class="reset-card">
          <template v-if="!envoye">
            <div class="icon-circle" aria-hidden="true">
              <ion-icon :icon="lockClosedOutline" />
            </div>

            <header class="reset-heading">
              <h1>Mot de passe oublié ?</h1>
              <p>
                Saisissez l'adresse e-mail associée à votre compte Dealio pour recevoir les
                instructions de réinitialisation.
              </p>
            </header>

            <form class="reset-form" novalidate @submit.prevent="envoyer">
              <FormField
                id="reset-email"
                :model-value="email"
                label="E-mail"
                type="email"
                placeholder="exemple@dealio.com"
                :icon="mailOutline"
                autocomplete="email"
                :error="erreurEmail"
                @update:model-value="modifierEmail"
                @blur="validerEmail"
              />

              <ErrorAlert :message="erreurGenerale" />

              <PrimaryButton
                type="submit"
                label="Envoyer le lien de réinitialisation"
                :loading="chargement"
                :disabled="chargement"
              />
            </form>

            <div class="info-note">
              <ion-icon :icon="informationCircleOutline" aria-hidden="true" />
              <p>
                Si vous ne recevez rien d'ici quelques minutes, pensez à vérifier votre dossier de
                courriers indésirables (spams).
              </p>
            </div>

            <RouterLink class="back-link" to="/connexion">
              <ion-icon :icon="arrowBackOutline" aria-hidden="true" />
              Retour à la connexion
            </RouterLink>
          </template>

          <section v-else class="confirmation" role="status" aria-live="polite">
            <div class="icon-circle success" aria-hidden="true">
              <ion-icon :icon="checkmarkCircleOutline" />
            </div>
            <h1>Vérifiez votre boîte e-mail</h1>
            <p>
              Si un compte correspond à cette adresse, un lien de réinitialisation vient d'être
              envoyé.
            </p>
            <p class="spam-note">Pensez à vérifier vos courriers indésirables.</p>
            <RouterLink class="primary-link" to="/connexion">Retourner à la connexion</RouterLink>
          </section>
        </section>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonIcon,
  IonPage,
  onIonViewDidLeave,
  onIonViewWillEnter,
} from '@ionic/vue'
import {
  arrowBackOutline, checkmarkCircleOutline, informationCircleOutline,
  lockClosedOutline, mailOutline,
} from 'ionicons/icons'
import { ref } from 'vue'
import { RouterLink } from 'vue-router'

import ErrorAlert from '@/components/ErrorAlert.vue'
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
      'Impossible d’envoyer le lien. Vérifiez votre connexion puis réessayez.',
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
.center-title {
  padding: 0 44px;
  color: var(--app-text);
  font-size: 17px;
  font-weight: 800;
  text-align: center;
}

.reset-page {
  --background: var(--app-bg);
}

.reset-shell {
  display: flex;
  align-items: center;
  width: min(100% - 32px, 620px);
  min-height: 100%;
  margin: 0 auto;
  padding: 24px 0 calc(28px + env(safe-area-inset-bottom));
}

.reset-card {
  width: 100%;
  padding: 28px 20px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-xl);
  background: var(--app-surface);
  box-shadow: var(--app-shadow-card);
  text-align: center;
}

.icon-circle {
  display: grid;
  place-items: center;
  width: 76px;
  height: 76px;
  margin: 0 auto 18px;
  border-radius: 50%;
  background: var(--app-primary-soft);
  color: var(--app-primary);
  font-size: 32px;
}

.icon-circle.success {
  background: var(--app-accent-soft);
  color: var(--app-accent-strong);
}

.reset-heading h1,
.confirmation h1 {
  margin: 0 0 8px;
  color: var(--app-text);
  font-size: 25px;
  font-weight: 800;
  letter-spacing: -0.035em;
  line-height: 1.2;
}

.reset-heading p,
.confirmation p {
  margin: 0 auto;
  color: var(--app-text-secondary);
  font-size: 14px;
  line-height: 1.6;
}

.reset-form {
  display: block;
  margin-top: 22px;
  text-align: left;
}

.info-note {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  padding: 14px;
  margin-top: 18px;
  border-radius: var(--app-radius-md);
  background: var(--app-surface-muted);
  color: var(--app-text-secondary);
  text-align: left;
}

.info-note ion-icon {
  flex: 0 0 auto;
  margin-top: 1px;
  color: var(--app-primary);
  font-size: 20px;
}

.info-note p {
  margin: 0;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.55;
}

.back-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  margin-top: 20px;
  color: var(--app-primary);
  font-size: 13px;
  font-weight: 800;
  text-decoration: none;
}

.back-link ion-icon {
  font-size: 17px;
}

.confirmation {
  display: grid;
  justify-items: center;
  gap: 10px;
  padding: 6px 0;
}

.confirmation .icon-circle {
  margin-bottom: 4px;
}

.spam-note {
  font-size: 13px !important;
}

.primary-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 50px;
  margin-top: 10px;
  border-radius: var(--app-radius-md);
  background: var(--app-primary);
  color: #ffffff;
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
}

.ion-palette-dark .primary-link {
  color: #0b1c30;
}
</style>
