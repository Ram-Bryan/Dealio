<template>
  <ion-app>
    <main v-if="horsConnexion" class="offline">
      <section class="offline__card" role="alert">
        <div class="offline__badge" aria-hidden="true">
          <span class="offline__badge-dot" />
          <span class="offline__badge-text">Dealio</span>
        </div>

        <div class="offline__illustration">
          <div class="offline__pulse" aria-hidden="true" />
          <div class="offline__icon">
            <ion-icon :icon="wifiOffOutline" />
          </div>
        </div>

        <h1 class="offline__title">Vous êtes hors ligne</h1>
        <p class="offline__text">
          Impossible de joindre les serveurs Dealio. Vérifiez votre connexion Wi-Fi
          ou vos données mobiles pour continuer à explorer les annonces.
        </p>

        <PrimaryButton
          label="Réessayer"
          :loading="verificationConnexion"
          :disabled="verificationConnexion"
          :icon="refreshOutline"
          @click="reessayer"
        />

        <p class="offline__hint">
          Astuce : Activez puis désactivez le mode avion si le problème persiste.
        </p>
      </section>
    </main>
    <ion-router-outlet v-else />
  </ion-app>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { Network } from '@capacitor/network'
import { IonApp, IonIcon, IonRouterOutlet } from '@ionic/vue'
import { refreshOutline } from 'ionicons/icons'
import PrimaryButton from '@/components/PrimaryButton.vue'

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
.offline {
  min-height: 100dvh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: var(--md-surface);
}

.offline__card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  width: min(400px, 100%);
  padding: 32px 24px 28px;
  text-align: center;
  animation: m3-fade-up var(--duration-emphasized) var(--ease-emphasized) both;
}

/* ═════════ BADGE DEALIO ═════════ */
.offline__badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px 6px 10px;
  border-radius: var(--app-radius-pill);
  background: var(--md-surface-container-lowest);
  border: 1px solid var(--md-outline-variant);
  box-shadow: var(--app-elevation-1);
  margin-bottom: 8px;
}

.offline__badge-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--md-primary);
}

.offline__badge-text {
  font: var(--typescale-title-md);
  color: var(--md-primary);
  letter-spacing: -0.01em;
}

/* ═════════ ILLUSTRATION + PULSE ═════════ */
.offline__illustration {
  position: relative;
  display: grid;
  place-items: center;
  width: 140px;
  height: 140px;
  margin: 8px 0;
}

.offline__pulse {
  position: absolute;
  inset: 8px;
  border-radius: 50%;
  background: var(--md-primary-container);
  opacity: 0.6;
  animation: m3-pulse-ring 2.6s cubic-bezier(0.215, 0.61, 0.355, 1) infinite;
}

.offline__icon {
  position: relative;
  display: grid;
  place-items: center;
  width: 108px;
  height: 108px;
  border-radius: 50%;
  background: var(--md-surface-container-lowest);
  border: 1px solid var(--md-outline-variant);
  box-shadow: var(--app-elevation-2);
  color: var(--md-primary);
}

.offline__icon ion-icon {
  font-size: 42px;
}

/* ═════════ TEXTE ═════════ */
.offline__title {
  margin: 0;
  font: var(--typescale-headline-md);
  color: var(--md-on-surface);
  letter-spacing: -0.02em;
}

.offline__text {
  margin: 0;
  max-width: 320px;
  font: var(--typescale-body-md);
  color: var(--md-on-surface-variant);
  line-height: 1.55;
}

.offline__hint {
  margin: 4px 0 0;
  font: var(--typescale-label-md);
  font-weight: 400;
  color: var(--md-outline);
  max-width: 300px;
}
</style>