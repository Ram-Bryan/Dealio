<template>
  <ion-page>
    <ion-header class="app-header profile-header">
      <ion-toolbar>
        <div class="profile-topbar">
          <h1>Profil</h1>
        </div>
      </ion-toolbar>
    </ion-header>

    <ion-content class="profile-content" :scroll-y="false">
      <main class="page-main page-main--tab profile-main">
        <!-- Carte d'identité -->
        <section class="identity-card surface-card">
          <div class="identity-head">
            <div class="avatar">
              <img v-if="photoProfil && !photoErreur" :src="photoProfil" alt="" @error="photoErreur = true">
              <span v-else>{{ initiale }}</span>
            </div>
            <div class="identity-copy">
              <h2>{{ nomAffiche }}</h2>
              <p v-if="telephoneProfil">
                <ion-icon :icon="callOutline" aria-hidden="true" />
                <span>{{ telephoneProfil }}</span>
              </p>
              <p v-if="emailProfil">
                <ion-icon :icon="mailOutline" aria-hidden="true" />
                <span>{{ emailProfil }}</span>
              </p>
              <p v-if="!telephoneProfil" class="identity-missing">
                <ion-icon :icon="callOutline" aria-hidden="true" />
                <span>Téléphone non renseigné</span>
              </p>
            </div>
          </div>

          <RouterLink to="/profil/modifier" class="edit-profile-button">
            <ion-icon :icon="pencilOutline" aria-hidden="true" />
            Modifier le profil
          </RouterLink>
        </section>

        <!-- Menu principal -->
        <nav class="menu-card surface-card" aria-label="Navigation du compte">
          <RouterLink to="/notifications" class="menu-row">
            <span class="menu-icon menu-icon--bell">
              <ion-icon :icon="notificationsOutline" />
            </span>
            <span class="menu-label">Notifications</span>
            <span v-if="notifications.nombre > 0" class="menu-badge">{{ formaterNombre(notifications.nombre) }}</span>
            <ion-icon :icon="chevronForwardOutline" class="menu-chevron" aria-hidden="true" />
          </RouterLink>

          <RouterLink to="/favoris" class="menu-row">
            <span class="menu-icon menu-icon--heart">
              <ion-icon :icon="heartOutline" />
            </span>
            <span class="menu-label">Mes favoris</span>
            <ion-icon :icon="chevronForwardOutline" class="menu-chevron" aria-hidden="true" />
          </RouterLink>

          <RouterLink to="/mes-annonces" class="menu-row">
            <span class="menu-icon menu-icon--file">
              <ion-icon :icon="fileTrayFullOutline" />
            </span>
            <span class="menu-label">Mes annonces</span>
            <ion-icon :icon="chevronForwardOutline" class="menu-chevron" aria-hidden="true" />
          </RouterLink>

          <RouterLink to="/comment-ca-marche" class="menu-row">
            <span class="menu-icon menu-icon--help">
              <ion-icon :icon="helpCircleOutline" />
            </span>
            <span class="menu-label">Comment fonctionne Dealio ?</span>
            <ion-icon :icon="chevronForwardOutline" class="menu-chevron" aria-hidden="true" />
          </RouterLink>

          <div class="menu-row menu-row--toggle">
            <span class="menu-icon menu-icon--moon">
              <ion-icon :icon="moonOutline" />
            </span>
            <span class="menu-label">Mode sombre</span>
            <ion-toggle
              :checked="theme.modeSombre"
              aria-label="Activer le mode sombre"
              @ion-change="theme.definirModeSombre($event.detail.checked)"
            />
          </div>
        </nav>

        <!-- Déconnexion -->
        <button type="button" class="logout-button" @click="deconnecter">
          <ion-icon :icon="logOutOutline" aria-hidden="true" />
          Se déconnecter
        </button>

        <button type="button" class="delete-button" @click="demanderSuppression">
          Supprimer mon compte
        </button>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  IonPage, IonHeader, IonToolbar, IonContent, IonIcon, IonToggle,
  alertController, loadingController, toastController,
} from '@ionic/vue'
import {
  callOutline, chevronForwardOutline, fileTrayFullOutline, heartOutline,
  helpCircleOutline, logOutOutline, mailOutline, moonOutline, notificationsOutline,
  pencilOutline,
} from 'ionicons/icons'
import { useAuthStore } from '@/stores/auth'
import { useNotificationsStore } from '@/stores/notifications'
import { useThemeStore } from '@/stores/theme'
import { deconnecter as fermer } from '@/services/auth'
import { supprimerCompte } from '@/services/utilisateurs'
import { formaterTelephoneNational } from '@/utils/telephone'
import { formaterNombre } from '@/utils/nombres'
import type { CountryCode } from 'libphonenumber-js/max'

const auth = useAuthStore()
const notifications = useNotificationsStore()
const theme = useThemeStore()
const router = useRouter()
const photoErreur = ref(false)

const nomAffiche = computed(
  () => auth.profil?.nom || auth.utilisateur?.displayName || 'Utilisateur Dealio',
)
const initiale = computed(() => nomAffiche.value.charAt(0).toUpperCase())
const emailProfil = computed(() => auth.utilisateur?.email || auth.profil?.email || '')
const telephoneProfil = computed(() => {
  const brut = auth.profil?.telephone
  if (!brut) return ''
  const { national } = formaterTelephoneNational(brut, auth.profil?.paysTelephone as CountryCode | undefined)
  return national || brut
})
const photoProfil = computed(() => auth.profil?.urlPhoto || auth.utilisateur?.photoURL || '')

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
      cssClass: 'success-toast',
    })
    await toast.present()
    await router.replace('/connexion')
  } catch (error) {
    await chargement.dismiss()
    const toast = await toastController.create({
      message: error instanceof Error ? error.message : 'Impossible de supprimer le compte.',
      duration: 3000,
      position: 'top',
      cssClass: 'error-toast',
    })
    await toast.present()
  }
}
</script>

<style scoped>
.profile-header ion-toolbar {
  --min-height: 62px;
}

.profile-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  padding: 0 16px;
}

.profile-topbar h1 {
  margin: 0;
  color: var(--app-text);
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -0.04em;
}

.profile-content {
  --background: var(--app-bg);
  --overflow: hidden;
}

.profile-main {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 10px;
  padding-bottom: calc(8px + env(safe-area-inset-bottom));
}

/* Carte d'identité */
.identity-card {
  padding: 14px;
}

.identity-head {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.avatar {
  position: relative;
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  flex: 0 0 64px;
  overflow: hidden;
  border-radius: 50%;
  background: var(--app-primary-soft-strong);
  color: var(--app-primary);
  font-size: 25px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.avatar img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.identity-copy {
  display: grid;
  flex: 1;
  gap: 10px;         /* espace entre nom, téléphone et email */
  min-width: 0;
  padding-top: 3px;
}

.identity-copy h2 {
  margin: 0 0 2px;
  overflow: hidden;
  color: var(--app-text);
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.035em;
  line-height: 1.15;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.identity-copy p {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  margin: 0;
  color: var(--app-text-secondary);
  font-size: 13px;
  font-weight: 500;
}

.identity-copy p span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.identity-copy ion-icon {
  flex: 0 0 auto;
  color: var(--app-primary);
  font-size: 16px;
}

.identity-missing {
  color: var(--app-danger) !important;
  font-size: 12px !important;
}

.identity-missing ion-icon {
  color: var(--app-danger);
}

.edit-profile-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  min-height: 40px;
  margin-top: 12px;
  border-top: 1px solid var(--app-border);
  padding-top: 12px;
  color: var(--app-primary);
  font-size: 15px;
  font-weight: 800;
  text-decoration: none;
}

.edit-profile-button ion-icon {
  font-size: 19px;
}

/* Menu */
.menu-card {
  overflow: hidden;
  padding: 0 6px;
}

.menu-row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 48px;
  padding: 4px 10px;
  border-bottom: 1px solid var(--app-border);
  color: var(--app-text);
  text-decoration: none;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.menu-row:last-child {
  border-bottom: 0;
}

.menu-icon {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  flex: 0 0 32px;
  border-radius: 10px;
  font-size: 18px;
}

.menu-icon--bell {
  background: var(--app-primary-soft);
  color: var(--app-primary);
}

.menu-icon--heart {
  background: var(--app-primary-soft);
  color: var(--app-primary);
}

.menu-icon--file {
  background: var(--app-primary-soft);
  color: var(--app-primary);
}

.menu-icon--help {
  background: var(--app-primary-soft);
  color: var(--app-primary);
}

.menu-icon--moon {
  background: var(--app-primary-soft);
  color: var(--app-primary);
}

.menu-label {
  flex: 1;
  min-width: 0;
  color: var(--app-text);
  font-size: 15px;
  font-weight: 600;
}

.menu-chevron {
  flex: 0 0 auto;
  color: var(--app-text-muted);
  font-size: 19px;
}

.menu-badge {
  display: grid;
  place-items: center;
  min-width: 24px;
  height: 24px;
  padding: 0 7px;
  border-radius: var(--app-radius-pill);
  background: #d92d20;
  color: #ffffff;
  font-size: 12px;
  font-weight: 800;
}

.menu-count {
  color: var(--app-text-muted);
  font-size: 13px;
  font-weight: 700;
}

.menu-row--toggle {
  cursor: default;
}

.menu-row--toggle ion-toggle {
  flex: 0 0 auto;
  --track-background: var(--app-border-strong);
  --track-background-checked: var(--app-primary);
  --handle-background: #ffffff;
  --handle-background-checked: #ffffff;
}

/* Déconnexion */
.logout-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  width: 100%;
  min-height: 46px;
  margin-top: 0;
  border: 0;
  border-radius: var(--app-radius-md);
  background: var(--app-danger-surface);
  color: #c1121f;
  font-family: inherit;
  font-size: 15px;
  font-weight: 800;
  cursor: pointer;
  transition: transform 150ms ease, background 160ms ease;
}

.logout-button:active {
  transform: scale(0.985);
}

.ion-palette-dark .logout-button {
  color: var(--app-danger);
}

.logout-button ion-icon {
  font-size: 20px;
}

.delete-button {
  align-self: center;
  padding: 4px 14px;
  border: 0;
  background: transparent;
  color: var(--app-text-muted);
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
}
</style>
