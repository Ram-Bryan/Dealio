<template>
  <ion-page>
    <ion-header class="app-header">
  <ion-toolbar class="header-toolbar">
    <ion-buttons slot="start">
      <ion-back-button default-href="/connexion" text="" aria-label="Retour" />
    </ion-buttons>

    <ion-title class="center-title">Vérification de l'e-mail</ion-title>
  </ion-toolbar>
</ion-header>

    <ion-content class="verify-page">
      <main class="verify-shell">
        <section class="verify-card">
          <div class="icon-wrap" aria-hidden="true">
            <div class="icon-circle">
              <ion-icon :icon="mailOutline" />
            </div>
            <span class="icon-check">
              <ion-icon :icon="checkmarkOutline" />
            </span>
          </div>

          <div class="heading">
            <h1>Vérifiez votre adresse e-mail</h1>
            <p>
              Nous avons envoyé un lien de confirmation sécurisé à votre adresse e-mail. Cliquez
              dessus pour activer votre compte Dealio.
            </p>
          </div>

          <div v-if="adresse" class="email-pill">
            <ion-icon :icon="mailOutline" aria-hidden="true" />
            <span>{{ adresse }}</span>
          </div>

          <ErrorAlert :message="erreurGenerale" />

          <PrimaryButton
            label="J'ai vérifié mon e-mail"
            icon="checkmark-circle-outline"
            :loading="chargementVerification"
            :disabled="chargementVerification || chargementRenvoi"
            @click="verifierMaintenant"
          />

          <button
            type="button"
            class="secondary-button"
            :disabled="attenteRenvoi > 0 || chargementRenvoi"
            @click="renvoyerLien"
          >
            <ion-icon :icon="refreshOutline" aria-hidden="true" />
            <span v-if="chargementRenvoi">Envoi…</span>
            <span v-else-if="attenteRenvoi > 0">Renvoyer le lien ({{ formaterNombre(attenteRenvoi) }}s)</span>
            <span v-else>Renvoyer le lien</span>
          </button>
        </section>

        <button type="button" class="logout-link" @click="seDeconnecter">
          <ion-icon :icon="logOutOutline" aria-hidden="true" />
          Se déconnecter
        </button>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { App } from '@capacitor/app'
import {
  IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonIcon, IonPage,
} from '@ionic/vue'
import { checkmarkOutline, logOutOutline, mailOutline, refreshOutline } from 'ionicons/icons'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import ErrorAlert from '@/components/ErrorAlert.vue'
import PrimaryButton from '@/components/PrimaryButton.vue'
import {
  deconnecter,
  envoyerLienVerification,
  rechargerVerification,
} from '@/services/auth'
import { useAuthStore } from '@/stores/auth'
import { messageErreurClient } from '@/utils/errors'
import { formaterNombre } from '@/utils/nombres'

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
      erreurGenerale.value = 'Votre adresse n’est pas encore vérifiée. Cliquez sur le lien reçu puis réessayez.'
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
    erreurGenerale.value = messageErreurClient(error, 'Impossible d’envoyer le lien. Réessayez.')
  } finally {
    chargementRenvoi.value = false
  }
}

async function seDeconnecter(): Promise<void> {
  try {
    await deconnecter()
  } finally {
    await router.replace('/connexion')
  }
}
</script>

<style scoped>
.header-toolbar {
  position: relative;
}

/* Le titre est sorti du flux flex et centré sur TOUTE la toolbar */
.center-title {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: max-content;
  max-width: 65%;          /* évite de chevaucher le bouton retour sur petits écrans */
  padding: 0;
  margin: 0;
  color: var(--app-text);
  font-size: 17px;
  font-weight: 800;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  pointer-events: none;    /* le titre ne bloque pas les clics */
}

.end-spacer ion-button {
  opacity: 0;
  pointer-events: none;
}


.verify-page {
  --background: var(--app-bg);
}

.verify-shell {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: min(100% - 32px, 620px);
  min-height: 100%;
  margin: 0 auto;
  padding: 24px 0 calc(28px + env(safe-area-inset-bottom));
}

.verify-card {
  display: grid;
  width: 100%;
  gap: 18px;
  padding: 28px 20px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-xl);
  background: var(--app-surface);
  box-shadow: var(--app-shadow-card);
  text-align: center;
}

.icon-wrap {
  position: relative;
  width: fit-content;
  margin: 0 auto;
}

.icon-circle {
  display: grid;
  place-items: center;
  width: 82px;
  height: 82px;
  border-radius: 50%;
  background: var(--app-primary-soft);
  color: var(--app-primary);
  font-size: 35px;
}

.icon-check {
  position: absolute;
  right: 0;
  bottom: 2px;
  display: grid;
  place-items: center;
  width: 27px;
  height: 27px;
  border: 3px solid var(--app-surface);
  border-radius: 50%;
  background: var(--app-accent-strong);
  color: #ffffff;
  font-size: 13px;
}

.heading h1 {
  margin: 0 0 8px;
  color: var(--app-text);
  font-size: 25px;
  font-weight: 800;
  letter-spacing: -0.035em;
  line-height: 1.2;
}

.heading p {
  margin: 0;
  color: var(--app-text-secondary);
  font-size: 14px;
  line-height: 1.6;
}

.email-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  justify-self: center;
  max-width: 100%;
  min-height: 38px;
  padding: 0 16px;
  border-radius: var(--app-radius-pill);
  background: var(--app-primary-soft);
  color: var(--app-primary);
  font-size: 12px;
  font-weight: 700;
}

.email-pill ion-icon {
  flex: 0 0 auto;
  font-size: 17px;
}

.email-pill span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.secondary-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  min-height: 50px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-md);
  background: var(--app-surface);
  color: var(--app-primary);
  font-family: inherit;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
}

.secondary-button:disabled {
  color: var(--app-text-muted);
  background: var(--app-surface-muted);
  cursor: not-allowed;
}

.secondary-button ion-icon {
  font-size: 19px;
}

.logout-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 22px;
  padding: 8px;
  border: 0;
  background: transparent;
  color: var(--app-text-secondary);
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

.logout-link ion-icon {
  font-size: 18px;
}
</style>
