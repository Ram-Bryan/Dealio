<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Mon profil</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <main class="profil">
        <h1>{{ authStore.profil?.nom ?? 'Votre profil' }}</h1>
        <dl class="informations">
          <div>
            <dt>Email</dt>
            <dd>
              {{ authStore.utilisateur?.email ?? authStore.profil?.email ?? 'Non renseigné' }}
            </dd>
          </div>
          <div>
            <dt>Téléphone</dt>
            <dd>{{ authStore.profil?.telephone ?? 'Non renseigné' }}</dd>
          </div>
          <div v-if="authStore.profil?.ville">
            <dt>Ville principale</dt>
            <dd>{{ authStore.profil.ville }}</dd>
          </div>
          <div v-if="authStore.profil?.typeCompte">
            <dt>Type de compte</dt>
            <dd>{{ authStore.profil.typeCompte === 'pro' ? 'Pro & Agent' : 'Particulier' }}</dd>
          </div>
          <div v-if="typeof authStore.profil?.alertesWhatsApp === 'boolean'">
            <dt>Alertes WhatsApp & SMS</dt>
            <dd>{{ authStore.profil.alertesWhatsApp ? 'Activées' : 'Désactivées' }}</dd>
          </div>
        </dl>
        <p
          v-if="erreur"
          class="erreur"
          role="alert"
        >
          {{ erreur }}
        </p>
        <PrimaryButton
          label="Se déconnecter"
          :loading="enCours"
          @click="deconnecter"
        />
      </main>
    </ion-content>
  </ion-page>
</template>
<script setup lang="ts">
import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/vue'
import { useAuthStore } from '@/stores/auth'
import PrimaryButton from '@/components/PrimaryButton.vue'
import { useDeconnexion } from '@/composables/useDeconnexion'

const authStore = useAuthStore()
const { enCours, erreur, deconnecter } = useDeconnexion()
</script>
<style scoped>
.profil {
  max-width: 480px;
  margin: 0 auto;
}
.profil h1 {
  margin: 0 0 24px;
  color: var(--ion-color-primary);
  font-size: 24px;
  font-weight: 800;
}
.informations {
  display: grid;
  gap: 16px;
  margin: 0 0 24px;
}
.informations div {
  padding: 12px;
  background: var(--app-surface);
  border-radius: var(--app-radius);
  box-shadow: var(--app-shadow);
}
dt {
  color: var(--app-text-secondary);
  font-size: 12px;
  font-weight: 600;
}
dd {
  margin: 4px 0 0;
  color: var(--ion-text-color);
  font-size: 14px;
  overflow-wrap: anywhere;
}
.erreur {
  margin: 0 0 12px;
  padding: 12px;
  color: var(--app-error);
  background: var(--app-surface);
  border: 1px solid var(--app-error);
  border-radius: var(--app-radius);
  font-size: 13px;
}
</style>
