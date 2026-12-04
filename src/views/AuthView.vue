<template>
  <ion-page>
    <ion-content class="auth-page">
      <div class="bg-glow" aria-hidden="true" />

      <main class="auth-shell">
        <header class="top-bar">
          <button type="button" class="app-icon-button" aria-label="Retour" @click="retour">
            <ion-icon :icon="arrowBackOutline" />
          </button>
          <span class="country-label">Madagascar</span>
        </header>

        <div class="auth-hero">
          <img src="/icon-app.png" alt="Dealio" class="brand-logo" />
          <h1>{{ mode === 'inscription' ? 'Créer un compte' : 'Connexion à Dealio' }}</h1>
          <p>
            {{
              mode === 'inscription'
                ? 'Rejoignez Dealio pour acheter, vendre et publier vos annonces en toute simplicité.'
                : 'Retrouvez vos annonces et vos favoris en un clin d’œil.'
            }}
          </p>
        </div>

        <Transition name="auth-card" mode="out-in">
          <section :key="mode" class="auth-card">
            <FormField
              v-if="mode === 'inscription'"
              id="nom"
              v-model="nom"
              label="Nom complet"
              placeholder="Ex : Rakoto Jean"
              :icone="personOutline"
              :error="nomErreur"
              @blur="validerNom"
            />

            <TelephoneInput
              v-if="mode === 'inscription'"
              v-model="telephone"
              v-model:indicatif="codePays"
              label="Téléphone"
              :error="telephoneErreur"
              @blur="validerTelephone"
            />

            <FormField
              id="email"
              v-model="email"
              label="Adresse e-mail"
              type="email"
              placeholder="nom@exemple.com"
              :icone="mailOutline"
              :error="emailErreur"
              @blur="validerEmail"
            />

            <div class="password-block">
              <RouterLink
                v-if="mode === 'connexion'"
                class="forgot-password"
                to="/mot-de-passe-oublie"
              >Mot de passe oublié ?</RouterLink>
              <FormField
                id="password"
                v-model="motDePasse"
                label="Mot de passe"
                type="password"
                placeholder="Au moins 6 caractères"
                :icone="lockClosedOutline"
                password-toggle
                :error="passwordErreur"
                @blur="validerMotDePasse"
              />
            </div>

            <ErrorAlert :message="erreurGenerale" />

            <PrimaryButton
              :label="mode === 'inscription' ? 'Créer mon compte' : 'Se connecter'"
              :loading="chargement"
              :disabled="chargement || chargementGoogle"
              @click="agirEmail"
            />

            <div class="separator"><span>ou continuer avec</span></div>

            <button
              type="button"
              class="google-button"
              :disabled="chargementGoogle"
              @click="agirGoogle"
            >
              <img class="google-icon" src="/google-logo.svg" alt="" />
              <span>{{ chargementGoogle ? 'Connexion…' : 'Continuer avec Google' }}</span>
            </button>

            <div class="security-badge">
              <ion-icon :icon="shieldCheckmarkOutline" />
              <span>Sécurisé par Firebase Auth</span>
            </div>
          </section>
        </Transition>

        <p class="switch-mode">
          {{ mode === 'inscription' ? 'Vous avez déjà un compte ?' : 'Pas encore de compte ?' }}
          <button type="button" @click="changerMode">
            {{ mode === 'inscription' ? 'Se connecter' : 'S’inscrire' }}
          </button>
        </p>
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
  arrowBackOutline, lockClosedOutline, mailOutline, personOutline, shieldCheckmarkOutline,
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

function retour() {
  if (window.history.length > 1) router.back()
  else void router.push('/accueil')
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
  --background: var(--ion-background-color);
  --padding-top: 0;
  --padding-bottom: 0;
}

.bg-glow {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 46vh;
  background: radial-gradient(ellipse at top, rgba(30, 58, 138, 0.12) 0%, rgba(30, 58, 138, 0.03) 42%, transparent 75%);
  pointer-events: none;
  z-index: 0;
}

.auth-shell {
  position: relative;
  z-index: 1;
  width: min(430px, 100%);
  min-height: 100%;
  margin: 0 auto;
  padding: calc(18px + env(safe-area-inset-top)) 20px calc(28px + env(safe-area-inset-bottom));
  display: flex;
  flex-direction: column;
}

.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 26px;
}

.top-bar .app-icon-button {
  border: 1px solid var(--app-border);
  background: var(--app-surface);
  box-shadow: var(--app-shadow);
}

.top-bar .app-icon-button ion-icon { font-size: 20px; }

.country-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--app-text-muted);
}

.auth-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  margin-bottom: 26px;
}

.brand-logo {
  width: 64px;
  height: 64px;
  border-radius: 18px;
  object-fit: cover;
  margin-bottom: 16px;
  box-shadow: 0 10px 26px rgba(30, 58, 138, 0.24);
  outline: 5px solid var(--app-primary-soft);
}

.auth-hero h1 {
  margin: 0 0 7px;
  font-size: 24px;
  font-weight: 700;
  line-height: 30px;
  letter-spacing: -0.03em;
  color: var(--ion-text-color);
}

.auth-hero p {
  margin: 0;
  max-width: 320px;
  font-size: 14px;
  line-height: 1.5;
  color: var(--app-text-secondary);
}

.auth-card {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 20px;
  border: 1px solid var(--app-border);
  border-radius: 20px;
  background: var(--app-surface);
  box-shadow: var(--app-shadow-md);
}

.password-block {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.forgot-password {
  align-self: flex-end;
  margin-bottom: -2px;
  color: var(--app-primary-container);
  font-size: 12px;
  font-weight: 700;
  text-decoration: none;
}

.separator {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 10px 0 4px;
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
  gap: 10px;
  width: 100%;
  height: 50px;
  padding: 0 16px;
  border: 1.5px solid var(--app-border);
  border-radius: var(--app-radius-sm);
  background: var(--app-surface);
  color: var(--ion-text-color);
  font-family: var(--ion-font-family);
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s, transform 0.12s;
}

.google-button:active {
  transform: scale(0.98);
  background: var(--app-surface-low);
}

.google-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.google-icon {
  width: 20px;
  height: 20px;
  object-fit: contain;
  flex-shrink: 0;
}

.security-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-top: 14px;
  padding: 7px 12px;
  align-self: center;
  border-radius: 999px;
  background: var(--app-secondary-soft);
  color: #005236;
  font-size: 11px;
  font-weight: 700;
}

.ion-palette-dark .security-badge {
  background: var(--app-secondary-soft);
  color: var(--app-secondary);
}

.security-badge ion-icon { font-size: 16px; }

.switch-mode {
  margin: 22px 0 0;
  text-align: center;
  font-size: 14px;
  color: var(--app-text-secondary);
}

.switch-mode button {
  border: 0;
  background: transparent;
  color: var(--app-primary-container);
  font-family: var(--ion-font-family);
  font-weight: 700;
  padding: 0 4px;
  font-size: inherit;
  cursor: pointer;
}

.switch-mode button:active { opacity: 0.7; }

.auth-card-enter-active,
.auth-card-leave-active {
  transition: opacity 0.22s ease, transform 0.28s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.auth-card-enter-from {
  opacity: 0;
  transform: translateY(12px);
}

.auth-card-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

@media (min-height: 760px) {
  .auth-shell {
    justify-content: center;
  }
}
</style>