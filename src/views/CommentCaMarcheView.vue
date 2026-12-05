<template>
  <ion-page>
    <ion-header class="app-header">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-button aria-label="Retour au profil" @click="router.replace('/profil')">
            <ion-icon :icon="arrowBackOutline" />
          </ion-button>
        </ion-buttons>
        <ion-title class="help-title">Comment fonctionne Dealio ?</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="how-page">
      <main class="how-main">
        <p class="how-intro">De la publication de votre annonce à la conclusion de la vente ou de la location.</p>

        <ol class="how-steps">
          <li>
            <span class="step-number" aria-hidden="true">1</span>
            <div>
              <h2>Publiez votre annonce</h2>
              <p>Ajoutez un titre, une catégorie, une description, un prix et des photos de votre bien.</p>
            </div>
          </li>
          <li>
            <span class="step-number" aria-hidden="true">2</span>
            <div>
              <h2>Échangez avec les personnes intéressées</h2>
              <p>Elles consultent l’annonce et vous contactent directement par téléphone ou WhatsApp.</p>
            </div>
          </li>
          <li>
            <span class="step-number" aria-hidden="true">3</span>
            <div>
              <h2>Marquez l’annonce comme conclue</h2>
              <p>Après la transaction, ouvrez Mes annonces et choisissez Vendu ou Loué. L’annonce sera classée parmi vos annonces conclues.</p>
            </div>
          </li>
        </ol>

        <div class="notification-note">
          <ion-icon :icon="notificationsOutline" aria-hidden="true" />
          <p>
            Pour recevoir les notifications de Dealio, autorisez-les dans les paramètres de votre téléphone et ne pas restreindre l’application. Désactivez aussi les modes économie d’énergie ou restriction des notifications si nécessaire.
          </p>
        </div>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonHeader, IonToolbar, IonButtons, IonButton, IonIcon, IonTitle, IonContent } from '@ionic/vue'
import { useRouter } from 'vue-router'
import { arrowBackOutline, notificationsOutline } from 'ionicons/icons'

const router = useRouter()
</script>

<style scoped>
.help-title {
  position: absolute;
  top: 50%;
  left: 50%;
  width: max-content;
  max-width: calc(100% - 112px);
  padding: 0;
  color: var(--app-text);
  font-size: 16px;
  font-weight: 800;
  text-align: center;
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.how-page {
  --background: var(--app-bg);
}

.how-main {
  width: min(620px, 100%);
  margin: 0 auto;
  padding: 24px 20px calc(32px + env(safe-area-inset-bottom));
}

.how-intro {
  margin: 0 0 24px;
  color: var(--app-text-secondary);
  font-size: 15px;
  line-height: 1.6;
}

.how-steps {
  display: grid;
  gap: 0;
  margin: 0;
  padding: 0;
  list-style: none;
}

.how-steps li {
  display: grid;
  grid-template-columns: 36px minmax(0, 1fr);
  gap: 14px;
  padding: 18px 0;
  border-top: 1px solid var(--app-border);
}

.step-number {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--app-primary-soft);
  color: var(--app-primary);
  font-size: 14px;
  font-weight: 800;
}

.how-steps h2 {
  margin: 2px 0 6px;
  color: var(--app-text);
  font-size: 16px;
  font-weight: 800;
  line-height: 1.35;
}

.how-steps p {
  margin: 0;
  color: var(--app-text-secondary);
  font-size: 14px;
  line-height: 1.55;
}

.notification-note {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 24px;
  padding: 12px;
  border-radius: 8px;
  background: var(--app-primary-soft);
}

.notification-note ion-icon {
  flex: 0 0 auto;
  color: var(--app-primary);
  font-size: 20px;
}

.notification-note p {
  margin: 0;
  color: var(--app-text);
  font-size: 14px;
  line-height: 1.4;
}
</style>