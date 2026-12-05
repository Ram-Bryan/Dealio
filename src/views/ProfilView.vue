<template>
  <ion-page>
    <ion-header class="app-header">
      <ion-toolbar>
        <ion-title>Profil</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="profil-content">
      <main class="profil-main">
        <!-- ═════════ IDENTITÉ ═════════ -->
        <section class="identity">
          <div class="identity__avatar">
            <img
              v-if="photoProfil && !photoErreur"
              :src="photoProfil"
              alt=""
              @error="photoErreur = true"
            />
            <span v-else>{{ initiale }}</span>
          </div>

          <div class="identity__body">
            <h1 class="identity__name">
              {{ auth.profil?.nom || auth.utilisateur?.displayName || 'Utilisateur' }}
            </h1>
            <p class="identity__role">Compte Dealio</p>
          </div>

          <button
            type="button"
            class="identity__edit"
            @click="router.push('/profil/modifier')"
          >
            <ion-icon :icon="pencilOutline" />
            Modifier
          </button>
        </section>

        <!-- ═════════ INFORMATIONS ═════════ -->
        <section class="profil-section">
          <h2 class="profil-section__title">Informations</h2>

          <div class="profil-row">
            <div class="profil-row__icon">
              <ion-icon :icon="mailOutline" />
            </div>
            <div class="profil-row__body">
              <span class="profil-row__label">Email</span>
              <strong
                class="profil-row__value"
                :class="{ 'profil-row__value--missing': !emailProfil }"
              >
                {{ emailProfil || 'Veuillez ajouter un email' }}
              </strong>
            </div>
          </div>

          <div class="profil-row">
            <div class="profil-row__icon">
              <ion-icon :icon="callOutline" />
            </div>
            <div class="profil-row__body">
              <span class="profil-row__label">Téléphone</span>
              <strong
                class="profil-row__value"
                :class="{ 'profil-row__value--missing': !telephoneProfil }"
              >
                {{ telephoneProfil || 'Veuillez ajouter un téléphone' }}
              </strong>
            </div>
          </div>
        </section>

        <!-- ═════════ PRÉFÉRENCES ═════════ -->
        <section class="profil-section">
          <h2 class="profil-section__title">Préférences</h2>

          <div class="preference">
            <div class="profil-row__icon">
              <ion-icon :icon="moonOutline" />
            </div>
            <div class="preference__body">
              <strong class="preference__title">Mode sombre</strong>
              <span class="preference__desc">Une apparence plus douce, partout dans Dealio</span>
            </div>
            <ion-toggle
              :checked="theme.modeSombre"
              aria-label="Activer le mode sombre"
              @ion-change="theme.definirModeSombre($event.detail.checked)"
            />
          </div>
        </section>

        <!-- ═════════ NOTIFICATIONS ═════════ -->
        <section class="profil-section">
          <button
            type="button"
            class="profil-action"
            @click="router.push('/notifications')"
          >
            <div class="profil-row__icon">
              <ion-icon :icon="notificationsOutline" />
            </div>
            <span class="profil-action__label">Notifications</span>
            <span v-if="notifications.nombre > 0" class="profil-action__badge">
              {{ notifications.nombre }}
            </span>
            <ion-icon :icon="chevronForwardOutline" class="profil-action__chevron" />
          </button>
        </section>

        <!-- ═════════ ACTIONS DANGER ═════════ -->
        <section class="profil-section profil-section--danger">
          <button type="button" class="profil-danger" @click="deconnecter">
            <ion-icon :icon="logOutOutline" />
            <span>Se déconnecter</span>
          </button>
          <button type="button" class="profil-danger" @click="demanderSuppression">
            <ion-icon :icon="trashOutline" />
            <span>Supprimer mon compte</span>
          </button>
        </section>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonIcon, IonToggle, alertController, loadingController, toastController,
} from '@ionic/vue'
import {
  mailOutline, callOutline, notificationsOutline, logOutOutline,
  moonOutline, trashOutline, pencilOutline, chevronForwardOutline,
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

const initiale = computed(() =>
  (auth.profil?.nom || auth.utilisateur?.displayName || auth.utilisateur?.email || 'U')
    .charAt(0)
    .toUpperCase(),
)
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
      { text: 'Supprimer', role: 'destructive', handler: () => { void supprimerCompteAction() } },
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
.profil-content {
  --background: var(--md-surface);
}

.profil-main {
  width: min(680px, 100%);
  margin: 0 auto;
  padding: 20px 16px calc(120px + env(safe-area-inset-bottom));
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* ═════════ IDENTITÉ ═════════ */
.identity {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 20px;
  border-radius: var(--app-radius-md);
  background: var(--md-surface-container-lowest);
  box-shadow: var(--app-elevation-1);
}

.identity__avatar {
  display: grid;
  place-items: center;
  position: relative;
  width: 68px;
  height: 68px;
  flex-shrink: 0;
  overflow: hidden;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--md-primary), var(--md-primary-fixed-dim));
  color: var(--md-on-primary);
  font: var(--typescale-headline-sm);
  font-weight: 700;
}

.identity__avatar img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.identity__body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.identity__name {
  margin: 0;
  font: var(--typescale-title-lg);
  color: var(--md-on-surface);
  letter-spacing: -0.02em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.identity__role {
  margin: 0;
  font: var(--typescale-body-sm);
  color: var(--md-on-surface-variant);
}

.identity__edit {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 14px;
  border: 1px solid var(--md-outline-variant);
  border-radius: var(--app-radius-pill);
  background: transparent;
  color: var(--md-primary);
  font: var(--typescale-label-md);
  font-weight: 600;
  cursor: pointer;
  flex-shrink: 0;
  transition:
    background var(--duration-short) var(--ease-standard),
    border-color var(--duration-short) var(--ease-standard);
}
.identity__edit:hover {
  background: var(--md-surface-container-low);
  border-color: var(--md-outline);
}
.identity__edit ion-icon { font-size: 16px; }

/* ═════════ SECTIONS ═════════ */
.profil-section {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 4px 0;
  border-radius: var(--app-radius-md);
  background: var(--md-surface-container-lowest);
  box-shadow: var(--app-elevation-1);
  overflow: hidden;
}

.profil-section__title {
  padding: 14px 20px 8px;
  margin: 0;
  font: var(--typescale-label-md);
  color: var(--md-on-surface-variant);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-weight: 600;
}

/* ═════════ LIGNE INFO ═════════ */
.profil-row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 20px;
  border-top: 1px solid var(--md-outline-variant);
}
.profil-row:first-of-type { border-top: 0; }

.profil-row__icon {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  border-radius: 50%;
  background: var(--md-primary-container);
  color: var(--md-on-primary-container);
}
.profil-row__icon ion-icon { font-size: 20px; }

.profil-row__body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.profil-row__label {
  font: var(--typescale-label-md);
  color: var(--md-on-surface-variant);
}

.profil-row__value {
  font: var(--typescale-body-md);
  font-weight: 500;
  color: var(--md-on-surface);
  overflow-wrap: anywhere;
}

.profil-row__value--missing {
  color: var(--md-error);
}

/* ═════════ PRÉFÉRENCE ═════════ */
.preference {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 20px;
  border-top: 1px solid var(--md-outline-variant);
}

.preference__body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.preference__title {
  font: var(--typescale-body-md);
  font-weight: 600;
  color: var(--md-on-surface);
}

.preference__desc {
  font: var(--typescale-body-sm);
  color: var(--md-on-surface-variant);
}

/* ═════════ ACTION ═════════ */
.profil-action {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 14px 20px;
  border: 0;
  background: transparent;
  cursor: pointer;
  transition: background var(--duration-short) var(--ease-standard);
}
.profil-action:active { background: var(--md-surface-container-low); }

.profil-action__label {
  flex: 1;
  text-align: left;
  font: var(--typescale-body-md);
  font-weight: 500;
  color: var(--md-on-surface);
}

.profil-action__badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  height: 22px;
  padding: 0 7px;
  border-radius: var(--app-radius-pill);
  background: var(--md-error);
  color: var(--md-on-error);
  font: var(--typescale-label-sm);
  font-weight: 700;
}

.profil-action__chevron {
  font-size: 18px;
  color: var(--md-on-surface-variant);
  flex-shrink: 0;
}

/* ═════════ DANGER ═════════ */
.profil-section--danger {
  gap: 0;
}

.profil-danger {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 16px 20px;
  border: 0;
  border-top: 1px solid var(--md-outline-variant);
  background: transparent;
  color: var(--md-error);
  font: var(--typescale-body-md);
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition: background var(--duration-short) var(--ease-standard);
}
.profil-danger:first-child { border-top: 0; }
.profil-danger:active { background: var(--md-error-container); }
.profil-danger ion-icon { font-size: 20px; flex-shrink: 0; }
</style>