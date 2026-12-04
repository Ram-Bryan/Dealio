<template>
  <ion-page>
    <ion-content class="reset-page">
      <main class="reset-shell">
        <header class="brand">
          <img src="/icon-app.png" alt="" class="brand-logo" />
          <span class="brand-name">Dealio</span>
        </header>

        <section v-if="pret" class="reset-card">
          <RouterLink class="back-link" to="/connexion">
            <ion-icon :icon="arrowBackOutline" aria-hidden="true" />
            Retour à la connexion
          </RouterLink>

          <div v-if="!envoye" class="content">
            
            <div class="heading">
              <h1>Mot de passe oublié ?</h1>
              <p>
                Saisissez l’adresse e-mail de votre compte. Nous vous enverrons un lien pour en
                choisir un nouveau.
              </p>
            </div>

            <form class="form" novalidate @submit.prevent="envoyer">
              <FormField
                id="reset-email"
                :model-value="email"
                label="Adresse e-mail"
                type="email"
                placeholder="nom@exemple.com"
                :icone="mailOutline"
                :error="erreurEmail"
                @update:model-value="modifierEmail"
                @blur="validerEmail"
              />

              <ErrorAlert :message="erreurGenerale" />

              <PrimaryButton
                type="submit"
                label="Envoyer le lien"
                :loading="chargement"
                :disabled="chargement"
              />
            </form>
          </div>

          <section v-else class="confirmation" role="status" aria-live="polite">
            <div class="icon-circle success">
              <ion-icon :icon="checkmarkCircleOutline" aria-hidden="true" />
            </div>
            <h1>Vérifiez votre boîte e-mail</h1>
            <p>
              Si un compte correspond à cette adresse, un lien de réinitialisation vient d’être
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
  IonIcon,
  IonPage,
  onIonViewDidLeave,
  onIonViewWillEnter,
} from '@ionic/vue'
import { arrowBackOutline, checkmarkCircleOutline, mailOutline } from 'ionicons/icons'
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
.reset-page {
  --background: var(--ion-background-color);
}
.reset-shell {
  width: min(100% - 32px, 440px);
  min-height: 100%;
  margin: 0 auto;
  padding: calc(28px + env(safe-area-inset-top)) 0 calc(28px + env(safe-area-inset-bottom));
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 24px;
}
.brand-logo {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  object-fit: cover;
  box-shadow: var(--app-shadow);
}
.brand-name {
  color: var(--app-primary);
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.03em;
}
.reset-card {
  padding: 22px;
  background: var(--app-surface);
  border: 1px solid var(--app-border);
  border-radius: 20px;
  box-shadow: var(--app-shadow-md);
}
.back-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 22px;
  color: var(--app-text-secondary);
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
}
.content {
  display: grid;
  gap: 18px;
}
.icon-circle {
  display: grid;
  place-items: center;
  width: 54px;
  height: 54px;
  color: var(--app-primary-container);
  background: var(--app-primary-soft);
  border-radius: 16px;
  font-size: 26px;
}
.heading h1,
.confirmation h1 {
  margin: 0 0 8px;
  color: var(--ion-text-color);
  font-size: 24px;
  font-weight: 700;
  line-height: 30px;
  letter-spacing: -0.03em;
}
.heading p,
.confirmation p {
  margin: 0;
  color: var(--app-text-secondary);
  font-size: 14px;
  line-height: 1.55;
}
.form {
  display: grid;
  gap: 8px;
}
.confirmation {
  display: grid;
  justify-items: start;
  gap: 14px;
}
.success {
  color: var(--app-secondary);
  background: var(--app-secondary-soft);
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
  margin-top: 8px;
  color: var(--ion-color-primary-contrast);
  background: var(--app-primary-container);
  border-radius: var(--app-radius-sm);
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
}
</style>