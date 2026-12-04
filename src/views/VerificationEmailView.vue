<template>
  <ion-page>
    <ion-content class="verify-page">
      <main class="verify-shell">
        <header class="brand">
          <img src="/icon-app.png" alt="" class="brand-logo" />
          <span class="brand-name">Dealio</span>
        </header>

        <section class="verify-card">
          <div class="icon-circle">
            <ion-icon :icon="mailOutline" aria-hidden="true" />
          </div>

          <div class="heading">
            <h1>Vérifiez votre adresse e-mail</h1>
            <p>
              Nous avons envoyé un lien de vérification à
              <strong>{{ adresse }}</strong>.
            </p>
          </div>

          <ErrorAlert :message="erreurGenerale" />

          <PrimaryButton
            label="J’ai vérifié mon adresse"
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
            <span v-else-if="attenteRenvoi > 0">Renvoyer dans {{ attenteRenvoi }} s</span>
            <span v-else>Renvoyer le lien</span>
          </button>

          <p class="spam-note">Pensez à vérifier votre dossier de courriers indésirables.</p>
        </section>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { App } from '@capacitor/app'
import { IonContent, IonIcon, IonPage } from '@ionic/vue'
import { mailOutline, refreshOutline } from 'ionicons/icons'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import ErrorAlert from '@/components/ErrorAlert.vue'
import PrimaryButton from '@/components/PrimaryButton.vue'
import {
  envoyerLienVerification,
  rechargerVerification,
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
</script>

<style scoped>
.verify-page {
  --background: var(--ion-background-color);
}
.verify-shell {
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
.verify-card {
  display: grid;
  gap: 18px;
  padding: 22px;
  background: var(--app-surface);
  border: 1px solid var(--app-border);
  border-radius: 20px;
  box-shadow: var(--app-shadow-md);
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
.heading h1 {
  margin: 0 0 8px;
  color: var(--ion-text-color);
  font-size: 24px;
  font-weight: 700;
  line-height: 30px;
  letter-spacing: -0.03em;
}
.heading p,
.spam-note {
  margin: 0;
  color: var(--app-text-secondary);
  font-size: 14px;
  line-height: 1.55;
}
.heading strong {
  color: var(--ion-text-color);
  overflow-wrap: anywhere;
}
.secondary-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  min-height: 50px;
  color: var(--app-primary-container);
  background: var(--app-surface);
  border: 1.5px solid var(--app-border);
  border-radius: var(--app-radius-sm);
  font-family: var(--ion-font-family);
  font-size: 14px;
  font-weight: 700;
}
.secondary-button:disabled {
  color: var(--app-text-muted);
  background: var(--app-surface-low);
}
.secondary-button ion-icon {
  font-size: 18px;
}
.spam-note {
  text-align: center;
  font-size: 12px;
}
</style>
