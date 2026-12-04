<template>
  <ion-app>
    <main v-if="horsConnexion" class="offline-page">
      <div class="offline-brand" aria-label="Dealio">
        <span class="offline-brand-dot" aria-hidden="true" />
        <span>Dealio</span>
      </div>

      <section class="offline-content" role="alert">
        <div class="offline-rings" aria-hidden="true">
          <div class="offline-icon">
            <ion-icon :icon="cloudOfflineOutline" />
          </div>
        </div>

        <h1>Vous êtes hors ligne</h1>
        <p class="offline-text">
          Impossible de se connecter aux serveurs Dealio. Vérifiez votre connexion Wi-Fi ou vos
          données mobiles pour continuer à explorer les annonces.
        </p>

        <button
          type="button"
          class="app-btn app-btn--primary app-btn--block retry-button"
          :disabled="verificationConnexion"
          @click="reessayer"
        >
          <ion-spinner v-if="verificationConnexion" name="crescent" />
          <template v-else>
            <ion-icon :icon="refreshOutline" />
            <span>Réessayer</span>
          </template>
        </button>

        <p class="offline-tip">
          Astuce : Activez puis désactivez le mode avion si le problème persiste.
        </p>
      </section>
    </main>

    <ion-router-outlet v-else />

    <Transition name="splash">
      <div v-if="afficherSplash" class="splash-screen" aria-hidden="true">
        <div class="splash-center">
          <div class="splash-logo">
            <img src="/icon-app.png" alt="" />
          </div>
          <span class="splash-wordmark">Dealio</span>
        </div>
        <div class="splash-footer">
          <div class="splash-progress"><span /></div>
          <span class="splash-version">v1.0.0</span>
        </div>
      </div>
    </Transition>
  </ion-app>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { Network } from '@capacitor/network'
import { IonApp, IonIcon, IonRouterOutlet, IonSpinner } from '@ionic/vue'
import { cloudOfflineOutline, refreshOutline } from 'ionicons/icons'

const horsConnexion = ref(!navigator.onLine)
const verificationConnexion = ref(false)
const afficherSplash = ref(true)
let ecouteReseau: { remove: () => Promise<void> } | undefined
let minuteurSplash: number | undefined

onMounted(async () => {
  minuteurSplash = window.setTimeout(() => {
    afficherSplash.value = false
  }, 950)

  const statut = await Network.getStatus()
  horsConnexion.value = !statut.connected

  ecouteReseau = await Network.addListener('networkStatusChange', (statut) => {
    horsConnexion.value = !statut.connected
  })
})

onUnmounted(async () => {
  if (minuteurSplash) window.clearTimeout(minuteurSplash)
  await ecouteReseau?.remove()
})

async function reessayer(): Promise<void> {
  verificationConnexion.value = true
  try {
    const statut = await Network.getStatus()
    horsConnexion.value = !statut.connected
    if (statut.connected) window.location.reload()
  } finally {
    verificationConnexion.value = false
  }
}
</script>

<style scoped>
/* ------------------------------------------------------------------ */
/* Hors ligne                                                          */
/* ------------------------------------------------------------------ */
.offline-page {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  padding: calc(22px + env(safe-area-inset-top)) 24px calc(22px + env(safe-area-inset-bottom));
  background: var(--app-bg);
  color: var(--app-text);
}

.offline-brand {
  display: inline-flex;
  align-items: center;
  align-self: center;
  gap: 8px;
  padding: 9px 18px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-pill);
  background: var(--app-surface);
  box-shadow: var(--app-shadow-card);
  color: var(--app-primary);
  font-size: 17px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.offline-brand-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--app-primary);
}

.offline-content {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: min(390px, 100%);
  margin: 0 auto;
  text-align: center;
}

.offline-rings {
  display: grid;
  place-items: center;
  width: 132px;
  height: 132px;
  margin-bottom: 26px;
  border-radius: 50%;
  background: var(--app-primary-soft);
  box-shadow: 0 0 0 14px var(--app-primary-soft);
}

.offline-icon {
  display: grid;
  place-items: center;
  width: 88px;
  height: 88px;
  border-radius: 50%;
  background: var(--app-surface);
  color: var(--app-primary);
  font-size: 38px;
  box-shadow: 0 0 0 10px var(--app-primary-soft);
}

.offline-content h1 {
  margin: 0 0 12px;
  color: var(--app-text);
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.035em;
}

.offline-text {
  max-width: 330px;
  margin: 0 0 28px;
  color: var(--app-text-secondary);
  font-size: 14px;
  line-height: 1.65;
}

.retry-button {
  width: min(330px, 100%);
  min-height: 54px;
  font-size: 16px;
}

.retry-button ion-icon {
  font-size: 21px;
}

.offline-tip {
  max-width: 300px;
  margin: 70px 0 0;
  color: var(--app-text-muted);
  font-size: 12px;
  font-weight: 600;
  line-height: 1.55;
}

/* ------------------------------------------------------------------ */
/* Splash                                                              */
/* ------------------------------------------------------------------ */
.splash-screen {
  position: fixed;
  inset: 0;
  z-index: 5000;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background:
    radial-gradient(circle at 50% 30%, rgba(80, 120, 235, 0.35) 0%, transparent 58%),
    linear-gradient(165deg, #26459a 0%, #12296b 48%, #0a1c4d 100%);
  color: #ffffff;
}

.splash-center {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 22px;
}

.splash-logo {
  width: 104px;
  height: 104px;
  overflow: hidden;
  border-radius: 27px;
  background: #0b1c44;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35), inset 0 0 0 1px rgba(255, 255, 255, 0.08);
}

.splash-logo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.splash-wordmark {
  font-size: 30px;
  font-weight: 800;
  letter-spacing: -0.04em;
}

.splash-footer {
  display: grid;
  justify-items: center;
  gap: 14px;
  padding-bottom: calc(34px + env(safe-area-inset-bottom));
}

.splash-progress {
  width: 132px;
  height: 5px;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.2);
}

.splash-progress span {
  display: block;
  width: 55%;
  height: 100%;
  border-radius: inherit;
  background: #ffffff;
  animation: splash-load 1s ease-out both;
}

.splash-version {
  color: rgba(255, 255, 255, 0.62);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

@keyframes splash-load {
  from { width: 12%; }
  to { width: 55%; }
}

.splash-leave-active {
  transition: opacity 380ms ease;
}

.splash-leave-to {
  opacity: 0;
}
</style>
