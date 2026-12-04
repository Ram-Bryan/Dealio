<template>
  <ion-page>
    <ion-header class="profile-header">
      <ion-toolbar>
        <ion-title>Profil</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="profile-content">
      <main class="profile-main">
        <section class="identity-card">
          <div class="avatar">
            <img v-if="photoProfil && !photoErreur" :src="photoProfil" alt="" @error="photoErreur = true">
            <span v-else>{{ initiale }}</span>
          </div>
          <div class="identity-copy">
            <h1>{{ auth.profil?.nom || auth.utilisateur?.displayName || 'Utilisateur' }}</h1>
            <p>Compte Dealio</p>
          </div>
          <ion-button class="edit-button" fill="outline" router-link="/profil/modifier">
            Modifier
          </ion-button>
        </section>

        <section class="details-card">
          <h2>Informations</h2>

          <div class="detail-row">
            <div class="detail-icon"><ion-icon :icon="mailOutline" /></div>
            <div>
              <span>Email</span>
              <strong :class="{ 'detail-missing': !emailProfil }">{{ emailProfil || 'Veuillez ajouter un email' }}</strong>
            </div>
          </div>

          <div class="detail-row">
            <div class="detail-icon"><ion-icon :icon="callOutline" /></div>
            <div>
              <span>Téléphone</span>
              <strong :class="{ 'detail-missing': !telephoneProfil }">{{ telephoneProfil || 'Veuillez ajouter un téléphone' }}</strong>
            </div>
          </div>
        </section>

        <section class="preferences-card">
          <h2>Préférences</h2>
          <div class="preference-row">
            <div class="preference-icon"><ion-icon :icon="moonOutline" /></div>
            <div class="preference-copy">
              <strong>Mode sombre</strong>
              <span>Une apparence plus douce, partout dans Dealio</span>
            </div>
            <ion-toggle
              :checked="theme.modeSombre"
              aria-label="Activer le mode sombre"
              @ion-change="theme.definirModeSombre($event.detail.checked)"
            />
          </div>
        </section>

        <section class="actions-card">
          <div class="notification-action">
            <ion-button expand="block" fill="outline" router-link="/notifications">
              <ion-icon slot="start" :icon="notificationsOutline" />
              Notifications
            </ion-button>
            <span v-if="notifications.nombre > 0" class="notification-badge" />
          </div>
          <ion-button expand="block" fill="clear" color="danger" @click="deconnecter">
            <ion-icon slot="start" :icon="logOutOutline" />
            Se déconnecter
          </ion-button>
          <ion-button expand="block" fill="clear" color="danger" @click="demanderSuppression">
            <ion-icon slot="start" :icon="trashOutline" />
            Supprimer mon compte
          </ion-button>
        </section>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonIcon, IonToggle, alertController, loadingController, toastController } from '@ionic/vue'
import { mailOutline, callOutline, notificationsOutline, logOutOutline, moonOutline, trashOutline } from 'ionicons/icons'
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
.profile-header ion-toolbar { --background:var(--app-surface); --border-width:0 0 1px 0; --border-color:var(--app-border); }
.profile-content { --background:var(--ion-background-color); }
.profile-main { width:min(680px,100%); margin:auto; padding:16px 14px 24px; }
.identity-card { display:flex; align-items:center; gap:14px; background:var(--app-surface); border:1px solid var(--app-border); border-radius:20px; padding:16px; box-shadow:var(--app-shadow); color:var(--ion-text-color); }
.avatar { position:relative; box-sizing:border-box; width:68px; height:68px; aspect-ratio:1; flex:0 0 68px; overflow:hidden; border-radius:50%; background:linear-gradient(135deg,#2563eb,#60a5fa); color:white; display:grid; place-items:center; font-size:26px; font-weight:800; box-shadow:0 8px 18px rgba(37,99,235,.18); }
.avatar img { position:absolute; inset:0; display:block; width:100%; height:100%; min-width:100%; min-height:100%; object-fit:cover; object-position:center; }
.identity-copy { min-width:0; flex:1; }.identity-copy h1 { margin:0 0 3px; font-size:20px; }.identity-copy p { margin:0; color:var(--app-text-secondary); font-size:13px; }
.edit-button { height:38px; --border-radius:10px; --border-color:var(--app-border); --color:var(--ion-color-primary); font-size:12px; margin:0; }
.details-card,.preferences-card,.actions-card { background:var(--app-surface); border:1px solid var(--app-border); border-radius:20px; padding:16px; margin-top:12px; box-shadow:var(--app-shadow); color:var(--ion-text-color); }
.details-card h2,.preferences-card h2 { margin:0 0 12px; font-size:16px; }
.detail-row { display:flex; align-items:center; gap:12px; min-height:64px; border-top:1px solid var(--app-border); }.detail-row:first-of-type { border-top:0; }
.detail-icon { width:40px; height:40px; border-radius:12px; background:#eff6ff; color:#2563eb; display:grid; place-items:center; }.detail-icon ion-icon { font-size:20px; }
.detail-row div:last-child { min-width:0; }.detail-row span { display:block; color:var(--app-text-secondary); font-size:11px; }.detail-row strong { display:block; margin-top:3px; font-size:14px; word-break:break-word; }
.preference-row { display:flex; align-items:center; gap:12px; min-height:56px; border-top:1px solid var(--app-border); padding-top:12px; }
.preference-icon { width:40px; height:40px; flex:0 0 40px; border-radius:12px; background:#eff6ff; color:#2563eb; display:grid; place-items:center; }.preference-icon ion-icon { font-size:20px; }
.preference-copy { display:grid; gap:3px; flex:1; min-width:0; }.preference-copy strong { font-size:14px; }.preference-copy span { color:var(--app-text-secondary); font-size:12px; }
.preference-row ion-toggle { flex:0 0 auto; --track-background:var(--app-border); --track-background-checked:var(--ion-color-primary); }
.actions-card ion-button { height:48px; --border-radius:12px; margin:0 0 8px; }.actions-card ion-button:last-child { margin-bottom:0; }
.detail-missing { color: #dc2626; }
.notification-action { position: relative; }
.notification-badge {
  position: absolute;
  top: 50%;
  left: 12px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #ef4444;
  border: 2px solid var(--app-surface);
  transform: translateY(-50%);
  box-shadow: 0 3px 10px rgba(239, 68, 68, 0.32);
  pointer-events: none;
}
</style>
