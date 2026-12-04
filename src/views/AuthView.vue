<template>
  <ion-page>
    <ion-content class="auth-page">
      <main class="auth-shell">
        <header class="auth-top">
          <button type="button" class="icon-button" aria-label="Retour" @click="quitter">
            <ion-icon :icon="arrowBackOutline" />
          </button>

          <div v-if="mode === 'inscription'" class="mini-brand">
            <img src="/icon-app.png" alt="" class="mini-logo">
            <span>Dealio</span>
          </div>
          <span v-else class="auth-country">Madagascar</span>
        </header>

        <!-- ============================ CONNEXION ============================ -->
        <template v-if="mode === 'connexion'">
          <section class="login-head">
            <div class="login-logo">
              <img src="/icon-app.png" alt="Dealio">
            </div>
            <h1>Connexion à Dealio</h1>
            <p>Retrouvez vos annonces et messages en un clin d'œil</p>
          </section>

          <div class="auth-toggle" role="tablist" aria-label="Méthode de connexion">
            <button
              type="button"
              role="tab"
              class="auth-toggle__button"
              :class="{ 'auth-toggle__button--active': methode === 'telephone' }"
              :aria-selected="methode === 'telephone'"
              @click="methode = 'telephone'"
            >
              <ion-icon :icon="callOutline" />
              Téléphone (+261)
            </button>
            <button
              type="button"
              role="tab"
              class="auth-toggle__button"
              :class="{ 'auth-toggle__button--active': methode === 'email' }"
              :aria-selected="methode === 'email'"
              @click="methode = 'email'"
            >
              <ion-icon :icon="mailOutline" />
              E-mail
            </button>
          </div>

          <div v-if="methode === 'telephone'" class="phone-soon">
            <div class="phone-soon__icon">
              <ion-icon :icon="informationCircleOutline" />
            </div>
            <h2>La connexion par téléphone arrive bientôt</h2>
            <p>Pour le moment, utilisez votre adresse e-mail pour accéder à votre compte Dealio.</p>
            <button type="button" class="app-btn app-btn--soft app-btn--block" @click="methode = 'email'">
              Continuer avec l'e-mail
            </button>
          </div>

          <form v-else class="login-form" novalidate @submit.prevent="agirEmail">
            <FormField
              id="email"
              v-model="email"
              label="Adresse e-mail"
              type="email"
              placeholder="exemple@dealio.com"
              :icon="mailOutline"
              autocomplete="email"
              :error="emailErreur"
              @blur="validerEmail"
            />

            <FormField
              id="password"
              v-model="motDePasse"
              label="Mot de passe"
              type="password"
              placeholder="Votre mot de passe"
              :icon="lockClosedOutline"
              autocomplete="current-password"
              password-toggle
              :error="passwordErreur"
              @blur="validerMotDePasse"
            >
              <template #label-action>
                <RouterLink class="label-action" to="/mot-de-passe-oublie">Mot de passe oublié ?</RouterLink>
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

          <div class="separator"><span>ou continuer avec</span></div>

          <button type="button" class="google-button" :disabled="chargementGoogle" @click="agirGoogle">
            <img class="google-icon" src="/google-logo.svg" alt="">
            <span>{{ chargementGoogle ? 'Connexion…' : 'Continuer avec Google' }}</span>
          </button>

          <p class="switch-mode">
            Pas encore de compte ?
            <button type="button" @click="changerMode">Créer un compte</button>
          </p>
        </template>

        <!-- ============================ INSCRIPTION ============================ -->
        <template v-else>
          <section class="signup-head">
            <h1>Créer un compte</h1>
            <p>Rejoignez Dealio pour acheter, vendre et publier vos annonces en toute simplicité.</p>
          </section>

          <form class="signup-card" novalidate @submit.prevent="agirEmail">
            <FormField
              id="nom"
              v-model="nom"
              label="Nom complet"
              placeholder="Ex : Rakoto Jean"
              :icon="personOutline"
              autocomplete="name"
              :error="nomErreur"
              @blur="validerNom"
            />

            <TelephoneInput
              v-model="telephone"
              v-model:indicatif="codePays"
              label="Téléphone"
              :error="telephoneErreur"
              @blur="validerTelephone"
            />

            <FormField
              id="email-inscription"
              v-model="email"
              label="Adresse e-mail"
              type="email"
              placeholder="nom@exemple.com"
              :icon="mailOutline"
              autocomplete="email"
              :error="emailErreur"
              @blur="validerEmail"
            />

            <FormField
              id="password-inscription"
              v-model="motDePasse"
              label="Mot de passe"
              type="password"
              placeholder="Minimum 6 caractères"
              :icon="lockClosedOutline"
              autocomplete="new-password"
              password-toggle
              :error="passwordErreur"
              @blur="validerMotDePasse"
            />

            <ErrorAlert :message="erreurGenerale" />

            <PrimaryButton
              type="submit"
              label="Créer mon compte"
              :loading="chargement"
              :disabled="chargement || chargementGoogle"
            />

            <div class="separator"><span>ou</span></div>

            <button type="button" class="google-button" :disabled="chargementGoogle" @click="agirGoogle">
              <img class="google-icon" src="/google-logo.svg" alt="">
              <span>{{ chargementGoogle ? 'Connexion…' : "S'inscrire avec Google" }}</span>
            </button>

            <div class="secure-pill">
              <ion-icon :icon="shieldCheckmarkOutline" />
              Sécurisé par Firebase Auth
            </div>
          </form>

          <p class="switch-mode">
            Vous avez déjà un compte ?
            <button type="button" @click="changerMode">Se connecter</button>
          </p>
        </template>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import type { CountryCode } from 'libphonenumber-js/max'
import type { User } from 'firebase/auth'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { IonPage, IonContent, IonIcon } from '@ionic/vue'
import {
  arrowBackOutline, callOutline, informationCircleOutline, lockClosedOutline,
  mailOutline, personOutline, shieldCheckmarkOutline,
} from 'ionicons/icons'
import FormField from '@/components/FormField.vue'
import TelephoneInput from '@/components/TelephoneInput.vue'
import PrimaryButton from '@/components/PrimaryButton.vue'
import ErrorAlert from '@/components/ErrorAlert.vue'
import { inscrire, connecter, envoyerLienVerification } from '@/services/auth'
import { connecterGoogle } from '@/services/auth/google'
import { proposerPermissionNotifications } from '@/services/notificationsSysteme'
import { messageErreurClient } from '@/utils/errors'
import { analyserTelephone, normaliserTelephone } from '@/utils/telephone'

const route = useRoute()
const router = useRouter()
const mode = ref(route.name === 'inscription' ? 'inscription' : 'connexion')
const methode = ref<'telephone' | 'email'>('email')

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

function quitter() {
  if (window.history.length > 1) router.back()
  else void router.replace('/accueil')
}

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
  --background: var(--app-bg);
  --padding-top: 0;
  --padding-bottom: 0;
}

.auth-shell {
  display: flex;
  flex-direction: column;
  width: min(440px, 100%);
  min-height: 100%;
  margin: 0 auto;
  padding: calc(14px + env(safe-area-inset-top)) 18px calc(28px + env(safe-area-inset-bottom));
}

.auth-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 44px;
  margin-bottom: 18px;
}

.auth-country {
  color: var(--app-text-secondary);
  font-size: 14px;
  font-weight: 700;
}

.mini-brand {
  display: flex;
  align-items: center;
  gap: 9px;
  color: var(--app-primary);
  font-size: 21px;
  font-weight: 800;
  letter-spacing: -0.04em;
}

.mini-logo {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  object-fit: cover;
  box-shadow: 0 5px 14px rgba(30, 58, 138, 0.22);
}

/* Connexion */
.login-head {
  display: grid;
  justify-items: center;
  margin: 14px 0 26px;
  text-align: center;
}

.login-logo {
  width: 82px;
  height: 82px;
  margin-bottom: 18px;
  overflow: hidden;
  border-radius: 22px;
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
  max-width: 310px;
  margin: 0;
  color: var(--app-text-secondary);
  font-size: 14px;
  line-height: 1.5;
}

.auth-toggle {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  padding: 4px;
  margin-bottom: 22px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-md);
  background: var(--app-surface-muted);
}

.auth-toggle__button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 48px;
  padding: 0 8px;
  border: 0;
  border-radius: 11px;
  background: transparent;
  color: var(--app-text-secondary);
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: background 180ms ease, color 180ms ease, box-shadow 180ms ease;
}

.auth-toggle__button ion-icon {
  font-size: 19px;
}

.auth-toggle__button--active {
  background: var(--app-surface);
  color: var(--app-primary);
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08);
}

.login-form {
  display: block;
}

.phone-soon {
  display: grid;
  justify-items: center;
  gap: 10px;
  padding: 24px 18px;
  margin-bottom: 22px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-lg);
  background: var(--app-surface);
  box-shadow: var(--app-shadow-card);
  text-align: center;
}

.phone-soon__icon {
  display: grid;
  place-items: center;
  width: 54px;
  height: 54px;
  border-radius: 18px;
  background: var(--app-primary-soft);
  color: var(--app-primary);
  font-size: 25px;
}

.phone-soon h2 {
  margin: 4px 0 0;
  font-size: 17px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.phone-soon p {
  max-width: 300px;
  margin: 0 0 8px;
  color: var(--app-text-secondary);
  font-size: 13px;
  line-height: 1.55;
}

.phone-soon .app-btn {
  min-height: 46px;
  font-size: 14px;
}

/* Inscription */
.signup-head {
  margin: 6px 0 18px;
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

.signup-card {
  padding: 20px 16px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-xl);
  background: var(--app-surface);
  box-shadow: var(--app-shadow-card);
}

.secure-pill {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  width: fit-content;
  min-height: 34px;
  margin: 18px auto 0;
  padding: 0 16px;
  border-radius: var(--app-radius-pill);
  background: var(--app-accent-soft);
  color: var(--app-accent-strong);
  font-size: 12px;
  font-weight: 700;
}

.secure-pill ion-icon {
  font-size: 17px;
}

/* Communs */
.separator {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 18px 0 14px;
  color: var(--app-text-muted);
  font-size: 12px;
  font-weight: 600;
}

.separator::before,
.separator::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--app-border);
}

.google-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 11px;
  width: 100%;
  min-height: 52px;
  padding: 0 16px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-md);
  background: var(--app-surface);
  color: var(--app-text);
  font-family: inherit;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: background 160ms ease, transform 160ms ease;
  -webkit-tap-highlight-color: transparent;
}

.google-button:active {
  transform: scale(0.985);
  background: var(--app-surface-muted);
}

.google-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.google-icon {
  width: 21px;
  height: 21px;
  object-fit: contain;
  flex-shrink: 0;
}

.switch-mode {
  margin: 24px 0 0;
  color: var(--app-text-secondary);
  font-size: 14px;
  font-weight: 500;
  text-align: center;
}

.switch-mode button {
  padding: 0 4px;
  border: 0;
  background: transparent;
  color: var(--app-primary);
  font-family: inherit;
  font-size: inherit;
  font-weight: 800;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
}

@media (max-width: 360px) {
  .login-head h1,
  .signup-head h1 {
    font-size: 26px;
  }

  .auth-toggle__button {
    font-size: 12px;
  }
}
</style>
