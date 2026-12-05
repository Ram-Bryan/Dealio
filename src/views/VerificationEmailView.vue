<template>
  <ion-page>
    <ion-header class="app-header">
      <ion-toolbar>
        <ion-buttons slot="start">
          <!-- ✅ Bouton retour : ramène à l'accueil si l'utilisateur veut explorer -->
          <ion-back-button default-href="/accueil" text="" />
        </ion-buttons>
        <ion-title>Vérification</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="verify-page" :fullscreen="true">
      <main class="verify-shell">
        <header class="verify-brand">
          <img src="/icon-app.png" alt="" class="verify-brand__logo" />
          <span class="verify-brand__name">Dealio</span>
        </header>

        <section class="verify-card">
          <div class="verify-icon">
            <ion-icon :icon="mailOutline" aria-hidden="true" />
          </div>

          <div class="verify-heading">
            <h1 class="verify-heading__title">Vérifiez votre adresse e-mail</h1>
            <p class="verify-heading__text">
              Nous avons envoyé un lien de vérification à
              <strong>{{ adresse }}</strong>.
            </p>
          </div>

          <ErrorMessage :message="erreurGenerale" />

          <PrimaryButton
            label="J'ai vérifié mon adresse"
            size="lg"
            :loading="chargementVerification"
            :disabled="chargementVerification || chargementRenvoi"
            @click="verifierMaintenant()"
          />

          <button
            type="button"
            class="verify-secondary"
            :disabled="attenteRenvoi > 0 || chargementRenvoi"
            @click="renvoyerLien"
          >
            <ion-icon :icon="refreshOutline" aria-hidden="true" />
            <span v-if="chargementRenvoi">Envoi…</span>
            <span v-else-if="attenteRenvoi > 0">Renvoyer dans {{ attenteRenvoi }} s</span>
            <span v-else>Renvoyer le lien</span>
          </button>

          <p class="verify-spam">
            Pensez à vérifier votre dossier de courriers indésirables.
          </p>

          <!-- ✅ NOUVEAU : sortie de secours -->
          <div class="verify-escape">
            <div class="verify-escape__divider">
              <span>ou</span>
            </div>

            <button
              type="button"
              class="verify-escape__btn"
              @click="retourAccueil"
            >
              <ion-icon :icon="arrowForwardOutline" aria-hidden="true" />
              Continuer sans vérifier
            </button>

            <button
              type="button"
              class="verify-escape__btn verify-escape__btn--danger"
              @click="deconnecter"
            >
              <ion-icon :icon="logOutOutline" aria-hidden="true" />
              Se déconnecter
            </button>
          </div>
        </section>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { App } from '@capacitor/app'
import { IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent, IonIcon } from '@ionic/vue'
import {
  mailOutline,
  refreshOutline,
  arrowForwardOutline,
  logOutOutline,
} from 'ionicons/icons'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import ErrorMessage from '@/components/ErrorMessage.vue'
import PrimaryButton from '@/components/PrimaryButton.vue'
import {
  envoyerLienVerification,
  rechargerVerification,
  deconnecter as fermerSession,
} from '@/services/auth'
import { useAuthStore } from '@/stores/auth'
import { messageErreurClient } from '@/utils/errors'

const router = useRouter()
const authStore = useAuthStore()
const adresse = computed(() => authStore.utilisateur?.email || '')

const erreurGenerale = ref('')
const chargementVerification = ref(false)
const chargementRenvoi = ref(false)
const attenteRenvoi = ref(60)
let minuteur: number | undefined
let ecouteReprise: { remove: () => Promise<void> } | undefined

onMounted(async () => {
  demarrerMinuteur()
  ecouteReprise = await App.addListener('appStateChange', async ({ isActive }) => {
    if (isActive) await verifierMaintenant(false)
  })
})

onUnmounted(async () => {
  if (minuteur) window.clearInterval(minuteur)
  await ecouteReprise?.remove()
})

function demarrerMinuteur(): void {
  if (minuteur) window.clearInterval(minuteur)
  attenteRenvoi.value = 60
  minuteur = window.setInterval(() => {
    attenteRenvoi.value -= 1
    if (attenteRenvoi.value <= 0 && minuteur) {
      window.clearInterval(minuteur)
      minuteur = undefined
    }
  }, 1000)
}

async function verifierMaintenant(masquerChargement = true): Promise<void> {
  if (!authStore.utilisateur) return
  if (masquerChargement) chargementVerification.value = true
  erreurGenerale.value = ''
  try {
    const user = await rechargerVerification(authStore.utilisateur)
    authStore.rafraichirEtatUtilisateur(user)
    if (user.emailVerified) {
      await router.replace('/accueil')
    } else if (masquerChargement) {
      erreurGenerale.value = 'Votre adresse n\'est pas encore vérifiée. Cliquez sur le lien reçu puis réessayez.'
    }
  } catch (error) {
    if (masquerChargement) {
      erreurGenerale.value = messageErreurClient(error, 'Impossible de vérifier votre adresse pour le moment.')
    }
  } finally {
    if (masquerChargement) chargementVerification.value = false
  }
}

async function renvoyerLien(): Promise<void> {
  if (!authStore.utilisateur || attenteRenvoi.value > 0) return
  chargementRenvoi.value = true
  erreurGenerale.value = ''
  try {
    await envoyerLienVerification(authStore.utilisateur)
    demarrerMinuteur()
  } catch (error) {
    erreurGenerale.value = messageErreurClient(error, 'Impossible d\'envoyer le lien. Réessayez.')
  } finally {
    chargementRenvoi.value = false
  }
}

// ✅ NOUVEAU : sortie de secours
async function retourAccueil(): Promise<void> {
  // On autorise l'accès à l'accueil en lecture seule (le guard laisse passer si on n'exige pas la vérification partout)
  await router.replace('/accueil')
}

// ✅ NOUVEAU : déconnexion propre
async function deconnecter(): Promise<void> {
  await fermerSession()
  await router.replace('/connexion')
}
</script>

<style scoped>
.verify-page {
  --background: var(--md-surface);
}

.verify-shell {
  width: min(100% - 32px, 440px);
  min-height: 100dvh;
  margin: 0 auto;
  padding: 24px 0 calc(32px + env(safe-area-inset-bottom));
}

.verify-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 28px;
}

.verify-brand__logo {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  object-fit: cover;
  box-shadow: var(--app-elevation-1);
}

.verify-brand__name {
  font: var(--typescale-title-lg);
  color: var(--md-primary);
  letter-spacing: -0.02em;
}

.verify-card {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 24px 22px;
  border-radius: var(--app-radius-lg);
  background: var(--md-surface-container-lowest);
  box-shadow: var(--app-elevation-2);
  animation: m3-fade-up var(--duration-emphasized) var(--ease-emphasized) both;
}

.verify-icon {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--md-primary-container);
  color: var(--md-on-primary-container);
}
.verify-icon ion-icon { font-size: 26px; }

.verify-heading__title {
  margin: 0 0 8px;
  font: var(--typescale-headline-md);
  color: var(--md-on-surface);
  letter-spacing: -0.025em;
}

.verify-heading__text {
  margin: 0;
  font: var(--typescale-body-md);
  color: var(--md-on-surface-variant);
  line-height: 1.55;
}

.verify-heading__text strong {
  color: var(--md-on-surface);
  font-weight: 600;
  overflow-wrap: anywhere;
}

.verify-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 48px;
  padding: 0 20px;
  border: 1px solid var(--md-outline-variant);
  border-radius: var(--app-radius-md);
  background: transparent;
  color: var(--md-primary);
  font: var(--typescale-label-lg);
  cursor: pointer;
  transition:
    background var(--duration-short) var(--ease-standard),
    border-color var(--duration-short) var(--ease-standard),
    transform var(--duration-short) var(--ease-emphasized);
}
.verify-secondary:hover:not(:disabled) {
  background: var(--md-surface-container-low);
  border-color: var(--md-outline);
}
.verify-secondary:active:not(:disabled) { transform: scale(0.98); }
.verify-secondary:disabled {
  color: var(--md-on-surface-variant);
  border-color: var(--md-outline-variant);
  opacity: 0.6;
  cursor: not-allowed;
}
.verify-secondary ion-icon { font-size: 18px; }

.verify-spam {
  margin: 0;
  text-align: center;
  font: var(--typescale-label-md);
  color: var(--md-on-surface-variant);
  font-weight: 400;
}

/* ✅ NOUVEAU : zone de sortie */
.verify-escape {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 8px;
}

.verify-escape__divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 4px 0 8px;
  color: var(--md-on-surface-variant);
  font: var(--typescale-label-md);
  font-weight: 400;
}
.verify-escape__divider::before,
.verify-escape__divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--md-outline-variant);
}

.verify-escape__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  padding: 0 20px;
  border: 0;
  border-radius: var(--app-radius-md);
  background: transparent;
  color: var(--md-on-surface-variant);
  font: var(--typescale-label-md);
  font-weight: 500;
  cursor: pointer;
  transition:
    background var(--duration-short) var(--ease-standard),
    color var(--duration-short) var(--ease-standard);
}
.verify-escape__btn:hover {
  background: var(--md-surface-container-low);
  color: var(--md-on-surface);
}
.verify-escape__btn ion-icon { font-size: 16px; }

.verify-escape__btn--danger {
  color: var(--md-error);
}
.verify-escape__btn--danger:hover {
  background: var(--md-error-container);
  color: var(--md-on-error-container);
}
</style>