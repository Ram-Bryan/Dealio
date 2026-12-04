<template>
  <ion-page>
    <ion-header class="profile-header">
      <ion-toolbar>
        <ion-title>Profil</ion-title>
        <ion-buttons slot="end">
          <button type="button" class="header-action" aria-label="Modifier le profil" @click="router.push('/profil/modifier')">
            <ion-icon :icon="settingsOutline" />
          </button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="profile-content">
      <main class="profile-main">
        <!-- Identité -->
        <section class="identity-card">
          <div class="avatar">
            <img v-if="photoProfil && !photoErreur" :src="photoProfil" alt="" @error="photoErreur = true">
            <span v-else>{{ initiale }}</span>
          </div>

          <div class="identity-copy">
            <h1>{{ auth.profil?.nom || auth.utilisateur?.displayName || 'Utilisateur' }}</h1>
            <div class="identity-contact">
              <span class="contact-line">
                <ion-icon :icon="callOutline" />
                {{ telephoneProfil || 'Téléphone non renseigné' }}
              </span>
              <span class="contact-line">
                <ion-icon :icon="mailOutline" />
                {{ emailProfil || 'Email non renseigné' }}
              </span>
            </div>
          </div>

          <button type="button" class="edit-button" @click="router.push('/profil/modifier')">
            <ion-icon :icon="createOutline" />
            Modifier le profil
          </button>
        </section>

        <!-- Réglages & raccourcis -->
        <section class="settings-card">
          <button type="button" class="settings-row" @click="router.push('/notifications')">
            <span class="settings-icon"><ion-icon :icon="notificationsOutline" /></span>
            <span class="settings-label">Notifications</span>
            <span class="settings-tail">
              <span v-if="notifications.nombre > 0" class="count-badge">{{ notifications.nombre }}</span>
              <ion-icon :icon="chevronForwardOutline" class="chevron" />
            </span>
          </button>

          <button type="button" class="settings-row" @click="router.push('/favoris')">
            <span class="settings-icon"><ion-icon :icon="heartOutline" /></span>
            <span class="settings-label">Mes favoris</span>
            <ion-icon :icon="chevronForwardOutline" class="chevron" />
          </button>

          <button type="button" class="settings-row" @click="router.push('/mes-annonces')">
            <span class="settings-icon"><ion-icon :icon="albumsOutline" /></span>
            <span class="settings-label">Mes annonces</span>
            <ion-icon :icon="chevronForwardOutline" class="chevron" />
          </button>

          <div class="settings-row settings-row--static">
            <span class="settings-icon"><ion-icon :icon="moonOutline" /></span>
            <span class="settings-label">
              Mode sombre
              <small>Apparence plus douce partout dans Dealio</small>
            </span>
            <ion-toggle
              :checked="theme.modeSombre"
              aria-label="Activer le mode sombre"
              @ion-change="theme.definirModeSombre($event.detail.checked)"
            />
          </div>
        </section>

        <!-- Déconnexion / suppression -->
        <section class="account-card">
          <button type="button" class="logout-button" @click="deconnecter">
            <ion-icon :icon="logOutOutline" />
            Se déconnecter
          </button>
          <button type="button" class="delete-button" @click="demanderSuppression">
            <ion-icon :icon="trashOutline" />
            Supprimer mon compte
          </button>
        </section>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonIcon, IonToggle, IonButtons, alertController, loadingController, toastController } from '@ionic/vue'
import {
  albumsOutline, callOutline, chevronForwardOutline, createOutline,
  heartOutline, logOutOutline, mailOutline, moonOutline,
  notificationsOutline, settingsOutline, trashOutline,
} from 'ionicons/icons'
import { useAuthStore } from '@/stores/auth'
import { useNotificationsStore } from '@/stores/notifications'
import { useThemeStore } from '@/stores/theme'
import { deconnecter as fermer } from '@/services/auth'
import { supprimerCompte } from '@/services/utilisateurs'

const auth = useAuthStore()
const notifications = useNotificationsStore()
const theme = useThemeStore()
const router = useRouter()
const initiale = computed(() => (auth.profil?.nom || auth.utilisateur?.displayName || auth.utilisateur?.email || 'U').charAt(0).toUpperCase())
const emailProfil = computed(() => auth.utilisateur?.email || auth.profil?.email || '')
const telephoneProfil = computed(() => auth.profil?.telephone || '')
const photoProfil = computed(() => auth.profil?.urlPhoto || auth.utilisateur?.photoURL || '')
const photoErreur = ref(false)

async function deconnecter() {
  await fermer()
  await router.replace('/connexion')
}

async function demanderSuppression() {
  const alerte = await alertController.create({
    header: 'Supprimer votre compte ?',
    message: 'Votre compte et toutes vos annonces seront supprimés définitivement.',
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      {
        text: 'Supprimer',
        role: 'destructive',
        handler: () => { void supprimerCompteAction() },
      },
    ],
  })
  await alerte.present()
}

async function supprimerCompteAction() {
  const chargement = await loadingController.create({
    message: 'Suppression du compte…',
    spinner: 'crescent',
  })
  await chargement.present()

  try {
    await supprimerCompte()
    await chargement.dismiss()

    const toast = await toastController.create({
      message: 'Compte supprimé avec succès.',
      duration: 2500,
      position: 'top',
      color: 'success',
    })
    await toast.present()
    await router.replace('/connexion')
  } catch (error) {
    await chargement.dismiss()
    const toast = await toastController.create({
      message: error instanceof Error ? error.message : 'Impossible de supprimer le compte.',
      duration: 3000,
      position: 'top',
      color: 'danger',
    })
    await toast.present()
  }
}
</script>

<style scoped>
.profile-header ion-toolbar {
  --background: var(--ion-background-color);
  --border-width: 0;
  --min-height: 58px;
}
.profile-header ion-title {
  font-size: 17px;
  font-weight: 700;
}
.header-action {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  margin-right: 12px;
  border: 0;
  border-radius: 50%;
  background: var(--app-surface-low);
  color: var(--ion-text-color);
}
.header-action ion-icon { font-size: 20px; }

.profile-content { --background: var(--ion-background-color); }

.profile-main {
  width: min(680px, 100%);
  margin: auto;
  padding: 6px 16px calc(28px + env(safe-area-inset-bottom));
  display: grid;
  gap: 14px;
}

/* Identité */
.identity-card {
  display: grid;
  grid-template-columns: 64px minmax(0, 1fr);
  align-items: center;
  gap: 14px;
  padding: 18px;
  background: var(--app-surface);
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius);
  box-shadow: var(--app-shadow);
}

.avatar {
  position: relative;
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  overflow: hidden;
  border-radius: 50%;
  background: var(--app-primary-soft);
  color: var(--app-primary-container);
  font-size: 24px;
  font-weight: 800;
  box-shadow: 0 6px 16px rgba(30, 58, 138, 0.16);
}

.avatar img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.identity-copy { min-width: 0; }

.identity-copy h1 {
  margin: 0 0 5px;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--ion-text-color);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.identity-contact { display: grid; gap: 3px; }

.contact-line {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  font-size: 13px;
  color: var(--app-text-secondary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.contact-line ion-icon {
  flex-shrink: 0;
  font-size: 15px;
  color: var(--app-primary-container);
}

.edit-button {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  height: 44px;
  margin-top: 4px;
  border: 0;
  border-radius: var(--app-radius-sm);
  background: var(--app-primary-soft);
  color: var(--app-primary-container);
  font-family: var(--ion-font-family);
  font-size: 13px;
  font-weight: 700;
}

.edit-button ion-icon { font-size: 18px; }

/* Réglages */
.settings-card {
  overflow: hidden;
  background: var(--app-surface);
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius);
  box-shadow: var(--app-shadow);
}

.settings-row {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  min-height: 60px;
  padding: 10px 16px;
  border: 0;
  border-bottom: 1px solid var(--app-border);
  background: transparent;
  color: inherit;
  font-family: var(--ion-font-family);
  text-align: left;
}

.settings-row:last-child { border-bottom: 0; }
.settings-row:active:not(.settings-row--static) { background: var(--app-surface-low); }

.settings-icon {
  display: grid;
  place-items: center;
  flex: 0 0 38px;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: var(--app-primary-soft);
  color: var(--app-primary-container);
}

.ion-palette-dark .settings-icon {
  background: var(--app-surface-container);
  color: var(--app-primary);
}

.settings-icon ion-icon { font-size: 20px; }

.settings-label {
  flex: 1;
  display: grid;
  gap: 2px;
  min-width: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--ion-text-color);
}

.settings-label small {
  font-size: 11px;
  font-weight: 500;
  color: var(--app-text-muted);
}

.settings-tail {
  display: flex;
  align-items: center;
  gap: 8px;
}

.chevron {
  font-size: 20px;
  color: var(--app-text-muted);
}

.count-badge {
  display: grid;
  place-items: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--app-error);
  color: var(--ion-color-primary-contrast);
  font-size: 11px;
  font-weight: 700;
}

.settings-row ion-toggle {
  flex: 0 0 auto;
  --track-background: var(--app-border);
  --track-background-checked: var(--app-primary-container);
  --handle-background-checked: var(--ion-color-primary-contrast);
}

/* Compte */
.account-card {
  display: grid;
  gap: 8px;
}

.logout-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 50px;
  border: 0;
  border-radius: var(--app-radius-sm);
  background: var(--app-error-soft);
  color: var(--app-error-text);
  font-family: var(--ion-font-family);
  font-size: 14px;
  font-weight: 700;
}

.logout-button:active { opacity: 0.85; }
.logout-button ion-icon { font-size: 20px; }

.delete-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  height: 42px;
  border: 0;
  background: transparent;
  color: var(--app-text-muted);
  font-family: var(--ion-font-family);
  font-size: 12px;
  font-weight: 600;
}

.delete-button ion-icon { font-size: 16px; }
</style>
