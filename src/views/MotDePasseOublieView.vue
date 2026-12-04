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
                placeholder="adresse email"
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
import { arrowBackOutline, checkmarkCircleOutline } from 'ionicons/icons'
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
  --background: #f8fafc;
}
.reset-shell {
  width: min(100% - 32px, 440px);
  min-height: 100%;
  margin: 0 auto;
  padding: 40px 0 32px;
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 28px;
}
.brand-logo {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  object-fit: cover;
}
.brand-name {
  color: #111827;
  font-size: 19px;
  font-weight: 800;
}
.reset-card {
  padding: 22px;
  background: #fff;
  border: 1px solid #eef0f3;
  border-radius: 18px;
  box-shadow: 0 12px 34px rgba(15, 23, 42, 0.06);
}
.back-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 24px;
  color: #4b5563;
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
  width: 52px;
  height: 52px;
  color: #2563eb;
  background: #eff6ff;
  border-radius: 16px;
  font-size: 24px;
}
.heading h1,
.confirmation h1 {
  margin: 0 0 8px;
  color: #111827;
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -0.5px;
}
.heading p,
.confirmation p {
  margin: 0;
  color: #6b7280;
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
  color: #15803d;
  background: #f0fdf4;
}
.spam-note {
  font-size: 13px !important;
}
.primary-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 48px;
  margin-top: 8px;
  color: #fff;
  background: #2563eb;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
}
</style>