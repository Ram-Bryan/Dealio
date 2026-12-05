<template>
  <ion-page>
    <ion-content class="auth-page">
      <main class="auth-shell">
        <Transition
          :name="transitionName"
          mode="out-in"
        >
          <AuthLoginView
            v-if="mode === 'connexion'"
            key="connexion"
            :email="email"
            :mot-de-passe="motDePasse"
            :email-erreur="emailErreur"
            :password-erreur="passwordErreur"
            :erreur-generale="erreurGenerale"
            :chargement="chargement"
            :chargement-google="chargementGoogle"
            @update:email="email = $event"
            @update:mot-de-passe="motDePasse = $event"
            @submit="agirEmail"
            @google="agirGoogle"
            @switch-mode="changerMode"
            @valider-email="validerEmail"
            @valider-mot-de-passe="validerMotDePasse"
          />
          <AuthSignupView
            v-else
            key="inscription"
            :nom="nom"
            :telephone="telephone"
            :code-pays="codePays"
            :email="email"
            :mot-de-passe="motDePasse"
            :nom-erreur="nomErreur"
            :telephone-erreur="telephoneErreur"
            :email-erreur="emailErreur"
            :password-erreur="passwordErreur"
            :erreur-generale="erreurGenerale"
            :chargement="chargement"
            :chargement-google="chargementGoogle"
            @update:nom="nom = $event"
            @update:telephone="telephone = $event"
            @update:code-pays="codePays = $event"
            @update:email="email = $event"
            @update:mot-de-passe="motDePasse = $event"
            @submit="agirEmail"
            @google="agirGoogle"
            @switch-mode="changerMode"
            @valider-nom="validerNom"
            @valider-telephone="validerTelephone"
            @valider-email="validerEmail"
            @valider-mot-de-passe="validerMotDePasse"
          />
        </Transition>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { CountryCode } from 'libphonenumber-js/max'
import type { User } from 'firebase/auth'
import { useRoute, useRouter } from 'vue-router'
import { IonPage, IonContent } from '@ionic/vue'
import AuthLoginView from '@/views/AuthLoginView.vue'
import AuthSignupView from '@/views/AuthSignupView.vue'
import { inscrire, connecter, envoyerLienVerification } from '@/services/auth'
import { connecterGoogle } from '@/services/auth/google'
import { proposerPermissionNotifications } from '@/services/notificationsSysteme'
import { messageErreurClient } from '@/utils/errors'
import { analyserTelephone, normaliserTelephone } from '@/utils/telephone'

const route = useRoute()
const router = useRouter()
const mode = computed(() => route.name === 'inscription' ? 'inscription' : 'connexion')
const direction = ref<'left' | 'right'>('left')
const transitionName = computed(() => `auth-slide-${direction.value}`)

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

watch(() => route.name, (name) => {
  direction.value = name === 'inscription' ? 'left' : 'right'
})

function changerMode() {
  nomErreur.value = ''
  telephoneErreur.value = ''
  emailErreur.value = ''
  passwordErreur.value = ''
  erreurGenerale.value = ''
  void router.replace(mode.value === 'inscription' ? '/connexion' : '/inscription')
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
  --overflow: auto;
}

.auth-shell {
  display: flex;
  flex-direction: column;
  justify-content: center;
  width: min(440px, 100%);
  min-height: 100%;
  margin: 0 auto;
  padding: calc(24px + env(safe-area-inset-top)) 18px calc(16px + env(safe-area-inset-bottom));
}

.auth-slide-left-enter-active,
.auth-slide-left-leave-active,
.auth-slide-right-enter-active,
.auth-slide-right-leave-active {
  transition: opacity 180ms ease, transform 220ms ease;
}

.auth-slide-left-enter-from,
.auth-slide-right-leave-to {
  opacity: 0;
  transform: translateX(28px);
}

.auth-slide-left-leave-to,
.auth-slide-right-enter-from {
  opacity: 0;
  transform: translateX(-28px);
}

:deep(.separator) {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 18px 0 14px;
  color: var(--app-text-muted);
  font-size: 12px;
  font-weight: 600;
}

:deep(.separator::before),
:deep(.separator::after) {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--app-border);
}

:deep(.google-button) {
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

:deep(.google-button:active) {
  transform: scale(0.985);
  background: var(--app-surface-muted);
}

:deep(.google-button:disabled) {
  opacity: 0.6;
  cursor: not-allowed;
}

:deep(.google-icon) {
  width: 21px;
  height: 21px;
  flex-shrink: 0;
  object-fit: contain;
}

:deep(.switch-mode) {
  margin: 20px 0 0;
  color: var(--app-text-secondary);
  font-size: 14px;
  font-weight: 500;
  text-align: center;
}

:deep(.switch-mode--signup) {
  margin-top: 16px;
}

:deep(.switch-mode button) {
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
</style>