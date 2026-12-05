<template>
  <ion-page>
    <ion-content class="auth-page" :fullscreen="true">
      <div class="auth-shell">
        <header class="auth-brand">
          <img src="/icon-app.png" alt="Dealio" class="auth-brand__logo" />
          <span class="auth-brand__name">Dealio</span>
        </header>

        <Transition name="auth-fade" mode="out-in">
          <section :key="mode" class="auth-card">
            <div class="auth-heading">
              <h1 class="auth-heading__title">
                {{ mode === 'inscription' ? 'Créer mon compte' : 'Bon retour' }}
              </h1>
              <p class="auth-heading__text">
                {{
                  mode === 'inscription'
                    ? 'Rejoignez Dealio en quelques secondes.'
                    : 'Dealez les meilleurs offres.'
                }}
              </p>
            </div>

            <FormField
              v-if="mode === 'inscription'"
              id="nom"
              v-model="nom"
              label="Nom complet"
              placeholder="Votre nom"
              :leading-icon="personOutline"
              :error="nomErreur"
              @blur="validerNom"
            />

            <TelephoneInput
              v-if="mode === 'inscription'"
              v-model="telephone"
              v-model:indicatif="codePays"
              label="Numéro de téléphone"
              :error="telephoneErreur"
              @blur="validerTelephone"
            />

            <FormField
              id="email"
              v-model="email"
              label="Adresse email"
              type="email"
              placeholder="adresse@email.com"
              :leading-icon="mailOutline"
              :error="emailErreur"
              @blur="validerEmail"
            />

            <FormField
              id="password"
              v-model="motDePasse"
              label="Mot de passe"
              type="password"
              :placeholder="mode === 'inscription' ? 'Au moins 6 caractères' : 'Votre mot de passe'"
              :leading-icon="lockClosedOutline"
              password-toggle
              :error="passwordErreur"
              @blur="validerMotDePasse"
            />

            <RouterLink
              v-if="mode === 'connexion'"
              class="auth-forgot"
              to="/mot-de-passe-oublie"
            >
              Mot de passe oublié ?
            </RouterLink>

            <ErrorMessage :message="erreurGenerale" />

            <PrimaryButton
              :label="mode === 'inscription' ? 'Créer mon compte' : 'Se connecter'"
              size="lg"
              :loading="chargement"
              :disabled="chargement || chargementGoogle"
              @click="agirEmail"
            />

            <div class="auth-divider">
              <span>ou continuer avec</span>
            </div>

            <button
              type="button"
              class="auth-google"
              :disabled="chargementGoogle"
              @click="agirGoogle"
            >
              <img class="auth-google__icon" src="/google-logo.svg" alt="" />
              <span>{{ chargementGoogle ? 'Connexion…' : 'Continuer avec Google' }}</span>
            </button>

            <p class="auth-switch">
              {{ mode === 'inscription' ? 'Vous avez déjà un compte ?' : 'Pas encore de compte ?' }}
              <button type="button" @click="changerMode">
                {{ mode === 'inscription' ? 'Se connecter' : 'S\'inscrire' }}
              </button>
            </p>
          </section>
        </Transition>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import type { CountryCode } from 'libphonenumber-js/max'
import type { User } from 'firebase/auth'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { IonPage, IonContent } from '@ionic/vue'
import {
  personOutline,
  mailOutline,
  lockClosedOutline,
} from 'ionicons/icons'
import FormField from '@/components/FormField.vue'
import TelephoneInput from '@/components/TelephoneInput.vue'
import PrimaryButton from '@/components/PrimaryButton.vue'
import ErrorMessage from '@/components/ErrorMessage.vue'
import { inscrire, connecter, envoyerLienVerification } from '@/services/auth'
import { connecterGoogle } from '@/services/auth/google'
import { proposerPermissionNotifications } from '@/services/notificationsSysteme'
import { messageErreurClient } from '@/utils/errors'
import { analyserTelephone, normaliserTelephone } from '@/utils/telephone'

const route = useRoute()
const router = useRouter()
const mode = ref(route.name === 'inscription' ? 'inscription' : 'connexion')

const nom = ref('')
const telephone = ref('')
const codePays = ref('MG')
const email = ref('')
const motDePasse = ref('')

const nomErreur = ref('')
const telephoneErreur = ref('')
const emailErreur = ref('')
const passwordErreur = ref('')
const erreurGenerale = ref('')
const chargement = ref(false)
const chargementGoogle = ref(false)

watch([telephone, codePays], () => {
  telephoneErreur.value = ''
})

function changerMode() {
  mode.value = mode.value === 'inscription' ? 'connexion' : 'inscription'
  nomErreur.value = ''
  telephoneErreur.value = ''
  emailErreur.value = ''
  passwordErreur.value = ''
  erreurGenerale.value = ''
  void router.replace(mode.value === 'inscription' ? '/inscription' : '/connexion')
}

function numeroComplet(): string {
  return normaliserTelephone(telephone.value, codePays.value as CountryCode) ?? ''
}

function valider(): boolean {
  nomErreur.value = ''
  telephoneErreur.value = ''
  emailErreur.value = ''
  passwordErreur.value = ''
  erreurGenerale.value = ''
  let valide = true

  if (mode.value === 'inscription' && nom.value.trim().length < 2) {
    nomErreur.value = 'Veuillez saisir votre nom.'
    valide = false
  }
  if (mode.value === 'inscription') {
    const validationTelephone = analyserTelephone(telephone.value, codePays.value as CountryCode)
    if (!validationTelephone.valide) {
      telephoneErreur.value = validationTelephone.erreur
      valide = false
    }
  }
  if (!/^\S+@\S+\.\S+$/.test(email.value.trim())) {
    emailErreur.value = 'Veuillez saisir une adresse email valide.'
    valide = false
  }
  if (!motDePasse.value) {
    passwordErreur.value = 'Veuillez saisir votre mot de passe.'
    valide = false
  } else if (mode.value === 'inscription' && motDePasse.value.length < 6) {
    passwordErreur.value = 'Le mot de passe doit contenir au moins 6 caractères.'
    valide = false
  }
  return valide
}

function validerNom(): void {
  nomErreur.value = mode.value === 'inscription' && nom.value.trim().length < 2
    ? 'Veuillez saisir votre nom.'
    : ''
}

function validerTelephone(): void {
  if (mode.value !== 'inscription') return
  const resultat = analyserTelephone(telephone.value, codePays.value as CountryCode)
  telephoneErreur.value = resultat.valide ? '' : resultat.erreur
}

function validerEmail(): void {
  emailErreur.value = /^\S+@\S+\.\S+$/.test(email.value.trim())
    ? ''
    : 'Veuillez saisir une adresse email valide.'
}

function validerMotDePasse(): void {
  if (!motDePasse.value) {
    passwordErreur.value = 'Veuillez saisir votre mot de passe.'
  } else if (mode.value === 'inscription' && motDePasse.value.length < 6) {
    passwordErreur.value = 'Le mot de passe doit contenir au moins 6 caractères.'
  } else {
    passwordErreur.value = ''
  }
}

async function finirConnexion(user: User | null) {
  if (user && !user.emailVerified) {
    await router.replace('/verification-email')
    return
  }
  await router.replace(String(route.query.redirection || '/accueil'))
  await proposerPermissionNotifications()
}

async function agirEmail() {
  if (!valider()) return
  chargement.value = true
  try {
    let user: User
    if (mode.value === 'inscription') {
      user = await inscrire(email.value, motDePasse.value, nom.value, numeroComplet(), codePays.value)
      await envoyerLienVerification(user)
    } else {
      user = await connecter(email.value, motDePasse.value)
      if (!user.emailVerified) await envoyerLienVerification(user)
    }
    await finirConnexion(user)
  } catch (error) {
    erreurGenerale.value = messageErreurClient(
      error,
      'Impossible de vous connecter. Vérifiez vos informations.',
    )
  } finally {
    chargement.value = false
  }
}

async function agirGoogle() {
  chargementGoogle.value = true
  erreurGenerale.value = ''
  nomErreur.value = ''
  telephoneErreur.value = ''

  try {
    const telephoneFourni = telephone.value.trim().length > 0
    const validationTelephone = telephoneFourni
      ? analyserTelephone(telephone.value, codePays.value as CountryCode)
      : null
    if (mode.value === 'inscription' && validationTelephone && !validationTelephone.valide) {
      telephoneErreur.value = validationTelephone.erreur
      return
    }
    const telephoneGoogle = mode.value === 'inscription' ? validationTelephone?.e164 ?? undefined : undefined

    const user = await connecterGoogle(telephoneGoogle, telephoneGoogle ? codePays.value : undefined)

    if (user) {
      if (user.displayName?.trim()) nom.value = user.displayName.trim()
      if (user.email?.trim()) email.value = user.email.trim()
      await finirConnexion(user)
    }
  } catch (error) {
    erreurGenerale.value = messageErreurClient(error, 'Connexion Google impossible. Réessayez.')
  } finally {
    chargementGoogle.value = false
  }
}
</script>

<style scoped>
.auth-page {
  --background: var(--md-surface);
  --padding-top: 0;
  --padding-bottom: 0;
}

.auth-shell {
  width: min(420px, 100%);
  min-height: 100dvh;
  margin: 0 auto;
  padding: calc(env(safe-area-inset-top) + 32px) 20px calc(32px + env(safe-area-inset-bottom));
  display: flex;
  flex-direction: column;
  justify-content: center;
}

/* ═════════ BRAND ═════════ */
.auth-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 32px;
}

.auth-brand__logo {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  object-fit: cover;
  box-shadow: var(--app-elevation-1);
}

.auth-brand__name {
  font: var(--typescale-title-lg);
  color: var(--md-primary);
  letter-spacing: -0.02em;
}

/* ═════════ CARD ═════════ */
.auth-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.auth-heading {
  margin-bottom: 8px;
}

.auth-heading__title {
  margin: 0 0 6px;
  font: var(--typescale-headline-md);
  color: var(--md-on-surface);
  letter-spacing: -0.025em;
}

.auth-heading__text {
  margin: 0;
  font: var(--typescale-body-md);
  color: var(--md-on-surface-variant);
}

/* ═════════ LINKS ═════════ */
.auth-forgot {
  align-self: flex-end;
  margin-top: -4px;
  color: var(--md-primary);
  font: var(--typescale-label-md);
  text-decoration: none;
}
.auth-forgot:hover { text-decoration: underline; }

/* ═════════ DIVIDER ═════════ */
.auth-divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 8px 0;
  color: var(--md-on-surface-variant);
  font: var(--typescale-label-md);
  font-weight: 400;
}

.auth-divider::before,
.auth-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--md-outline-variant);
}

/* ═════════ GOOGLE BUTTON ═════════ */
.auth-google {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: 52px;
  padding: 0 20px;
  border: 1px solid var(--md-outline-variant);
  border-radius: var(--app-radius-md);
  background: var(--md-surface-container-lowest);
  color: var(--md-on-surface);
  font: var(--typescale-label-lg);
  cursor: pointer;
  transition:
    background var(--duration-short) var(--ease-standard),
    border-color var(--duration-short) var(--ease-standard),
    transform var(--duration-short) var(--ease-emphasized);
}
.auth-google:hover:not(:disabled) {
  background: var(--md-surface-container-low);
  border-color: var(--md-outline);
}
.auth-google:active:not(:disabled) { transform: scale(0.98); }
.auth-google:disabled { opacity: 0.55; cursor: not-allowed; }

.auth-google__icon {
  width: 20px;
  height: 20px;
  object-fit: contain;
  flex-shrink: 0;
}

/* ═════════ SWITCH ═════════ */
.auth-switch {
  margin: 8px 0 0;
  text-align: center;
  font: var(--typescale-body-sm);
  color: var(--md-on-surface-variant);
}

.auth-switch button {
  margin-left: 4px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--md-primary);
  font: var(--typescale-label-md);
  font-weight: 600;
  cursor: pointer;
  transition: opacity var(--duration-short) var(--ease-standard);
}
.auth-switch button:hover { text-decoration: underline; }

/* ═════════ TRANSITION ═════════ */
.auth-fade-enter-active,
.auth-fade-leave-active {
  transition:
    opacity var(--duration-medium) var(--ease-standard),
    transform var(--duration-long) var(--ease-emphasized);
}
.auth-fade-enter-from {
  opacity: 0;
  transform: translateY(12px);
}
.auth-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>