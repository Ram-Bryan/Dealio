<template>
  <ion-app>
    <main v-if="horsConnexion" class="offline-page">
      <header class="offline-brand">
        <img src="/icon-app.png" alt="" class="brand-logo">
        <span>Dealio</span>
      </header>

      <section class="offline-card" role="alert">
        <div class="offline-halo">
          <div class="offline-icon" aria-hidden="true">
            <ion-icon :icon="cloudOfflineOutline" />
          </div>
        </div>
        <h1>Vous êtes hors ligne</h1>
        <p class="offline-text">
          Impossible de se connecter aux serveurs Dealio. Vérifiez votre connexion Wi-Fi ou vos données mobiles pour continuer à explorer les annonces.
        </p>
        <button type="button" class="retry-button" :disabled="verificationConnexion" @click="reessayer">
          <ion-spinner v-if="verificationConnexion" name="crescent" />
          <template v-else>
            <ion-icon :icon="refreshOutline" />
            Réessayer
          </template>
        </button>
      </section>

      <footer class="offline-footer">
        <p>Astuce : activez puis désactivez le mode avion si le problème persiste.</p>
      </footer>
    </main>
    <ion-router-outlet v-else />
  </ion-app>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { Network } from '@capacitor/network'
import { IonApp, IonRouterOutlet, IonSpinner, IonIcon } from '@ionic/vue'
import { cloudOfflineOutline, refreshOutline } from 'ionicons/icons'

const horsConnexion = ref(!navigator.onLine)
const verificationConnexion = ref(false)
let ecouteReseau: { remove: () => Promise<void> } | undefined

onMounted(async () => {
  const statut = await Network.getStatus()
  horsConnexion.value = !statut.connected

  ecouteReseau = await Network.addListener('networkStatusChange', (statut) => {
    horsConnexion.value = !statut.connected
  })
})

onUnmounted(async () => {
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
.offline-page {
  min-height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: calc(32px + env(safe-area-inset-top)) 24px calc(24px + env(safe-area-inset-bottom));
  background:
    radial-gradient(circle at 50% 24%, rgba(var(--ion-color-primary-rgb), 0.1) 0, transparent 46%),
    var(--ion-background-color);
  text-align: center;
}

/* ---------- Marque ---------- */
.offline-brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 8px 16px 8px 8px;
  border-radius: var(--app-radius-pill);
  background: var(--app-surface);
  border: 1px solid var(--app-border);
  box-shadow: var(--app-shadow);
}

.brand-logo {
  width: 30px;
  height: 30px;
  border-radius: 9px;
  object-fit: cover;
}

.offline-brand span {
  font-size: 17px;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--app-primary);
}

/* ---------- État ---------- */
.offline-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: min(390px, 100%);
}

.offline-halo {
  position: relative;
  display: grid;
  place-items: center;
  width: 132px;
  height: 132px;
  margin-bottom: 22px;
}

.offline-halo::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: rgba(var(--ion-color-primary-rgb), 0.1);
  animation: pulse-ring 2.6s cubic-bezier(0.215, 0.61, 0.355, 1) infinite;
}

.offline-icon {
  position: relative;
  display: grid;
  place-items: center;
  width: 88px;
  height: 88px;
  border-radius: 50%;
  background: var(--app-surface);
  border: 1px solid var(--app-border);
  box-shadow: var(--app-shadow-md);
  color: var(--app-primary-container);
}

.ion-palette-dark .offline-icon {
  color: var(--app-primary);
}

.offline-icon ion-icon {
  font-size: 38px;
}

.offline-card h1 {
  margin: 0 0 10px;
  font-size: 26px;
  line-height: 32px;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--ion-text-color);
}

.offline-text {
  max-width: 320px;
  margin: 0 0 24px;
  font-size: 14px;
  line-height: 21px;
  color: var(--app-text-secondary);
}

/* ---------- Bouton ---------- */
.retry-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: min(260px, 100%);
  height: 50px;
  border: 0;
  border-radius: var(--app-radius-sm);
  background: var(--app-primary-container);
  color: var(--ion-color-primary-contrast);
  font-family: var(--ion-font-family);
  font-size: 15px;
  font-weight: 700;
  box-shadow: 0 10px 24px rgba(30, 58, 138, 0.24);
  transition: transform 140ms ease, background-color 140ms ease, opacity 140ms ease;
}

.retry-button:disabled {
  opacity: 0.72;
}

.retry-button:not(:disabled):active {
  transform: scale(0.97);
  background: var(--app-primary);
}

.retry-button ion-icon {
  font-size: 19px;
}

/* ---------- Pied ---------- */
.offline-footer p {
  max-width: 300px;
  margin: 0;
  font-size: 11px;
  font-weight: 600;
  line-height: 16px;
  color: var(--app-text-muted);
}

@keyframes pulse-ring {
  0% {
    transform: scale(0.92);
    opacity: 0.7;
  }
  70% {
    transform: scale(1.18);
    opacity: 0;
  }
  100% {
    transform: scale(1.18);
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .offline-halo::before {
    animation: none;
  }
}
</style>
