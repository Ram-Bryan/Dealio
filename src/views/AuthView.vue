<template>
  <ion-page>
    <ion-content class="auth-page">
      <div class="bg-gradient" aria-hidden="true" />

      <main class="auth-shell">
        <header class="brand">
          <img src="/icon-app.png" alt="Dealio" class="brand-logo" />
          <span class="brand-name">Dealio</span>
        </header>

        <Transition name="auth-card" mode="out-in">
          <section :key="mode" class="auth-card">
            <div class="heading">
              <h1>{{ mode === 'inscription' ? 'Créer mon compte' : 'Bon retour' }}</h1>
              <p>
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
              placeholder="adresse email"
              :error="emailErreur"
              @blur="validerEmail"
            />

            <FormField
              id="password"
              v-model="motDePasse"
              label="Mot de passe"
              type="password"
              :placeholder="mode === 'inscription' ? 'Au moins 6 caractères' : 'Votre mot de passe'"
              password-toggle
              :error="passwordErreur"
              @blur="validerMotDePasse"
            />

            <RouterLink
              v-if="mode === 'connexion'"
              class="forgot-password"
              to="/mot-de-passe-oublie"
              >Mot de passe oublié ?</RouterLink
            >

            <ErrorAlert :message="erreurGenerale" />

            <PrimaryButton
              :label="mode === 'inscription' ? 'Créer mon compte' : 'Se connecter'"
              :loading="chargement"
              :disabled="chargement || chargementGoogle"
              @click="agirEmail"
            />

            <div class="separator"><span>ou</span></div>

            <button
              type="button"
              class="google-button"
              :disabled="chargementGoogle"
              @click="agirGoogle"
            >
              <img class="google-icon" src="/google-logo.svg" alt="" />
              <span>{{ chargementGoogle ? 'Connexion…' : 'Continuer avec Google' }}</span>
            </button>

            <p class="switch-mode">
              {{ mode === 'inscription' ? 'Vous avez déjà un compte ?' : 'Pas encore de compte ?' }}
              <button type="button" @click="changerMode">
                {{ mode === 'inscription' ? 'Se connecter' : 'S’inscrire' }}
              </button>
            </p>
          </section>
        </Transition>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import type { CountryCode } from 'libphonenumber-js/max'
import type { User } from 'firebase/auth'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { IonPage, IonContent } from '@ionic/vue'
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
  --background: #ffffff;
  --padding-top: 0;
  --padding-bottom: 0;
}

/* Dégradé subtil en haut, sans blobs flous */
.bg-gradient {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 42vh;
  background: radial-gradient(
    ellipse at top,
    rgba(37, 99, 235, 0.1) 0%,
    rgba(37, 99, 235, 0.03) 40%,
    rgba(255, 255, 255, 0) 75%
  );
  pointer-events: none;
  z-index: 0;
}

/* Shell */
.auth-shell {
  position: relative;
  z-index: 1;
  width: min(420px, 100%);
  min-height: 100%;
  margin: 0 auto;
  padding: 48px 20px 32px;
  display: flex;
  flex-direction: column;
}

/* Brand aligné à gauche */
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 36px;
}

.brand-logo {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  object-fit: cover;
  box-shadow: 0 6px 16px rgba(37, 99, 235, 0.25);
}

.brand-name {
  font-size: 19px;
  font-weight: 800;
  letter-spacing: -0.4px;
  color: #111827;
}

/* Carte */
.auth-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.heading {
  margin-bottom: 8px;
}

.heading h1 {
  margin: 0 0 6px;
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.9px;
  line-height: 1.15;
  color: #0f172a;
}

.heading p {
  margin: 0;
  font-size: 14px;
  color: #6b7280;
  line-height: 1.4;
}

/* Erreur générale */
.general-error {
  display: block;
  margin: 0;
  font-size: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  background: #fef2f2;
}

/* Séparateur "ou" — ligne des deux côtés */
.separator {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 6px 0 4px;
  color: #9ca3af;
  font-size: 12px;
  font-weight: 500;
  text-transform: lowercase;
}

.separator::before,
.separator::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #eef0f3;
}

.separator span {
  color: #9ca3af;
}

/* Bouton Google — cohérent avec le primaire */
.google-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  height: 48px;
  padding: 0 16px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #ffffff;
  color: #111827;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition:
    background 0.15s,
    border-color 0.15s;
}

.google-button:active {
  background: #f7f8fa;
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

/* Switch mode */
.switch-mode {
  margin: 8px 0 0;
  text-align: center;
  font-size: 14px;
  color: #6b7280;
}

.forgot-password {
  align-self: flex-end;
  margin-top: -8px;
  color: #2563eb;
  font-size: 13px;
  font-weight: 700;
  text-decoration: none;
}

.switch-mode button {
  border: 0;
  background: transparent;
  color: #2563eb;
  font-weight: 700;
  padding: 0 4px;
  font-size: inherit;
  cursor: pointer;
}

.switch-mode button:active {
  opacity: 0.7;
}

/* Transition entre les deux modes — une seule définition, propre */
.auth-card-enter-active,
.auth-card-leave-active {
  transition:
    opacity 0.22s ease,
    transform 0.28s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.auth-card-enter-from {
  opacity: 0;
  transform: translateY(12px);
}

.auth-card-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* Centrage vertical quand l'écran est assez grand */
@media (min-height: 720px) {
  .auth-shell {
    justify-content: center;
    padding-top: 32px;
    padding-bottom: 32px;
  }

  .brand {
    margin-bottom: 28px;
  }
}
</style>
