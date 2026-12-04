<template>
  <ion-app>
    <main v-if="horsConnexion" class="offline-page">
      <section class="offline-card" role="alert">
        <div class="offline-icon" aria-hidden="true">!</div>
        <p class="offline-kicker">Connexion interrompue</p>
        <h1>Pas de réseau,<br />pas de Dealio</h1>
        <p class="offline-text">
          Vérifiez votre connexion internet. Les bonnes affaires vous attendent.
        </p>
        <ion-button
          expand="block"
          :disabled="verificationConnexion"
          @click="reessayer"
        >
          <ion-spinner v-if="verificationConnexion" name="crescent" />
          <span v-else>Réessayer</span>
        </ion-button>
      </section>
    </main>
    <ion-router-outlet v-else />
  </ion-app>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { Network } from '@capacitor/network'
import { IonApp, IonButton, IonRouterOutlet, IonSpinner } from '@ionic/vue'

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
  display: grid;
  place-items: center;
  padding: 24px;
  background: radial-gradient(circle at top, #eff6ff 0, #ffffff 42%, #f8fafc 100%);
}
.offline-card {
  width: min(390px, 100%);
  text-align: center;
}
.offline-icon {
  width: 72px;
  height: 72px;
  margin: 0 auto 20px;
  display: grid;
  place-items: center;
  border-radius: 24px;
  background: #2563eb;
  color: #fff;
  font-size: 34px;
  font-weight: 900;
  box-shadow: 0 16px 38px rgba(37, 99, 235, 0.22);
}
.offline-kicker {
  margin: 0 0 8px;
  color: #2563eb;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.offline-card h1 {
  margin: 0;
  color: #0f172a;
  font-size: 32px;
  line-height: 1.08;
  letter-spacing: -1.2px;
}
.offline-text {
  max-width: 320px;
  margin: 14px auto 22px;
  color: #64748b;
  font-size: 15px;
  line-height: 1.55;
}
ion-button {
  height: 50px;
  --border-radius: 12px;
  --background: #2563eb;
  font-weight: 800;
}
</style>
