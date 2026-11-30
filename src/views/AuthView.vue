<template>
  <ion-page>
    <ion-content class="auth-page">
      <div class="decor decor-one" />
      <div class="decor decor-two" />

      <main class="auth-shell">
        <div class="brand">
          <div class="brand-mark"><span>D</span></div>
          <h1>Dealio</h1>
        </div>

        <Transition name="auth-card" mode="out-in">
          <section :key="mode" class="auth-card">
            <div class="heading">
              <h2>{{ mode === 'inscription' ? 'Créer mon compte' : 'Se connecter' }}</h2>
            </div>

            <FormField
              v-if="mode === 'inscription'"
              id="nom"
              v-model="nom"
              label="Nom complet"
              placeholder="Votre nom"
              :error="nomErreur"
            />

            <TelephoneInput
              v-if="mode === 'inscription'"
              v-model="telephone"
              v-model:indicatif="codePays"
              label="Numéro de téléphone"
              :error="telephoneErreur"
            />

            <FormField
              id="email"
              v-model="email"
              label="Adresse email"
              type="email"
              placeholder="nom@exemple.com"
              :error="emailErreur"
            />

            <FormField
              id="password"
              v-model="motDePasse"
              label="Mot de passe"
              type="password"
              placeholder="Au moins 6 caractères"
              password-toggle
              :error="passwordErreur"
            />

            <ion-note v-if="erreurGenerale" class="general-error" color="danger">
              {{ erreurGenerale }}
            </ion-note>

            <PrimaryButton
              :label="mode === 'inscription' ? 'S’inscrire' : 'Se connecter'"
              :loading="chargement"
              :disabled="chargement || chargementGoogle"
              @click="agirEmail"
            />

            <div class="separator"><span>ou</span></div>

            <ion-button class="google-button" fill="outline" expand="block" :disabled="chargementGoogle" @click="agirGoogle">
              <img class="google-icon" src="/google-logo.svg" alt="" />
              {{ chargementGoogle ? 'Connexion...' : mode === 'inscription' ? 'S’inscrire avec Google' : 'Se connecter avec Google' }}
            </ion-button>

            <p class="switch-mode">
              {{ mode === 'inscription' ? 'Vous avez déjà un compte ?' : 'Vous n’avez pas de compte ?' }}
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
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { IonPage, IonContent, IonButton, IonNote } from '@ionic/vue'
import { getCountryCallingCode, type CountryCode } from 'libphonenumber-js'
import FormField from '@/components/FormField.vue'
import TelephoneInput from '@/components/TelephoneInput.vue'
import PrimaryButton from '@/components/PrimaryButton.vue'
import { inscrire, connecter } from '@/services/auth'
import { connecterGoogle } from '@/services/auth/google'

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
  return `+${getCountryCallingCode(codePays.value as CountryCode)}${telephone.value.replace(/\D/g, '')}`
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
  if (mode.value === 'inscription' && telephone.value.replace(/\D/g, '').length < 6) {
    telephoneErreur.value = 'Veuillez saisir un numéro valide.'
    valide = false
  }
  if (!/^\S+@\S+\.\S+$/.test(email.value.trim())) {
    emailErreur.value = 'Veuillez saisir une adresse email valide.'
    valide = false
  }
  if (motDePasse.value.length < 6) {
    passwordErreur.value = 'Le mot de passe doit contenir au moins 6 caractères.'
    valide = false
  }
  return valide
}

async function finirConnexion(user: unknown) {
  void user
  await router.replace(String(route.query.redirection || '/accueil'))
}

async function agirEmail() {
  if (!valider()) return
  chargement.value = true
  try {
    if (mode.value === 'inscription') {
      await inscrire(email.value, motDePasse.value, nom.value, numeroComplet())
    } else {
      await connecter(email.value, motDePasse.value)
    }
    await finirConnexion(null)
  } catch (error) {
    erreurGenerale.value = error instanceof Error ? error.message : 'Une erreur est survenue'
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
    const telephoneGoogle = mode.value === 'inscription' && telephone.value.replace(/\D/g, '').length >= 6
      ? numeroComplet()
      : undefined

    const user = await connecterGoogle(telephoneGoogle)

    if (user) {
      if (user.displayName?.trim()) nom.value = user.displayName.trim()
      if (user.email?.trim()) email.value = user.email.trim()
      await finirConnexion(user)
    }
  } catch (error) {
    erreurGenerale.value = error instanceof Error ? error.message : 'Connexion Google impossible'
  } finally {
    chargementGoogle.value = false
  }
}
</script>

<style scoped>
.auth-page { --background: #f6f8f7; }
.decor { position: fixed; border-radius: 999px; filter: blur(1px); pointer-events: none; }
.decor-one { width: 260px; height: 260px; right: -130px; top: -90px; background: rgba(20, 184, 166, .16); }
.decor-two { width: 220px; height: 220px; left: -150px; bottom: 40px; background: rgba(15, 118, 110, .10); }
.auth-shell { width: min(440px, 100%); min-height: 100%; margin: auto; padding: 38px 18px 28px; position: relative; z-index: 1; }
.brand { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; margin: 0 4px 20px; text-align: center; }
.brand-mark { width: 48px; height: 48px; border-radius: 16px; background: linear-gradient(135deg, #0f766e, #14b8a6); color: white; display: grid; place-items: center; box-shadow: 0 10px 24px rgba(15,118,110,.20); }
.brand-mark span { font-size: 25px; font-weight: 900; }.brand h1 { margin: 0; font-size: 25px; letter-spacing: -.5px; }
.auth-card { background: rgba(255,255,255,.96); border: 1px solid rgba(229,231,235,.9); border-radius: 24px; padding: 22px 20px 18px; box-shadow: 0 18px 55px rgba(15,23,42,.09); backdrop-filter: blur(12px); }
.heading { margin-bottom: 18px; }.heading h2 { margin: 5px 0 4px; font-size: 26px; letter-spacing: -.7px; }.heading p { margin: 0; color: #7b8796; font-size: 14px; }
.google-button { --border-radius: 14px; --border-width: 1.5px; --border-color: #dde3e7; --color: #1f2937; height: 52px; margin: 0 0 16px; font-weight: 750; text-transform: none; }
.google-icon { width: 24px; height: 24px; margin-right: 10px; object-fit: contain; }
.separator { height: 1px; background: #edf0f2; margin: 4px 0 18px; display: flex; align-items: center; justify-content: center; }.separator span { background: white; padding: 0 10px; color: #9aa3af; font-size: 12px; }
.general-error { display: block; margin: 2px 0 10px; font-size: 12px; }.switch-mode { margin: 10px 0 0; text-align: center; color: #7b8796; font-size: 13px; }.switch-mode button { border: 0; background: transparent; color: #0f766e; font-weight: 800; padding: 4px; }
@media (min-height: 760px) { .auth-shell { display: flex; flex-direction: column; justify-content: center; } }
.auth-card-enter-active, .auth-card-leave-active { transition: opacity .22s ease, transform .32s cubic-bezier(.22, 1, .36, 1); }
.auth-card-enter-from { opacity: 0; transform: translateY(22px) scale(.98); }
.auth-card-leave-to { opacity: 0; transform: translateY(-16px) scale(.985); }

.auth-card-enter-active, .auth-card-leave-active {
  transition: opacity 0.5s, transform 0.5s;
}
.auth-card-enter, .auth-card-leave-to /* .auth-card-leave-active in <2.1.8 */ {
  opacity: 0;
  transform: translateY(10px);
}
</style>
