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
          <div class="avatar">{{ initiale }}</div>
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
        </section>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonIcon } from '@ionic/vue'
import { mailOutline, callOutline, notificationsOutline, logOutOutline } from 'ionicons/icons'
import { useAuthStore } from '@/stores/auth'
import { useNotificationsStore } from '@/stores/notifications'
import { deconnecter as fermer } from '@/services/auth'

const auth = useAuthStore()
const notifications = useNotificationsStore()
const router = useRouter()
const initiale = computed(() => (auth.profil?.nom || auth.utilisateur?.displayName || auth.utilisateur?.email || 'U').charAt(0).toUpperCase())
const emailProfil = computed(() => auth.utilisateur?.email || auth.profil?.email || '')
const telephoneProfil = computed(() => auth.profil?.telephone || '')

async function deconnecter() {
  await fermer()
  await router.replace('/connexion')
}
</script>

<style scoped>
.profile-header ion-toolbar { --background:#ffffff; --border-width:0 0 1px 0; }
.profile-content { --background:#f5f7fb; }
.profile-main { width:min(680px,100%); margin:auto; padding:16px 14px 96px; }
.identity-card { display:flex; align-items:center; gap:14px; background:white; border:1px solid #edf0f4; border-radius:20px; padding:16px; box-shadow:0 6px 20px rgba(15,23,42,.04); }
.avatar { width:68px; height:68px; flex:0 0 68px; border-radius:50%; background:linear-gradient(135deg,#2563eb,#60a5fa); color:white; display:grid; place-items:center; font-size:26px; font-weight:800; box-shadow:0 8px 18px rgba(37,99,235,.18); }
.identity-copy { min-width:0; flex:1; }.identity-copy h1 { margin:0 0 3px; font-size:20px; }.identity-copy p { margin:0; color:#7b8796; font-size:13px; }
.edit-button { height:38px; --border-radius:10px; --border-color:#dbe3ee; --color:#2563eb; font-size:12px; margin:0; }
.details-card,.actions-card { background:white; border:1px solid #edf0f4; border-radius:20px; padding:16px; margin-top:12px; box-shadow:0 6px 20px rgba(15,23,42,.04); }
.details-card h2 { margin:0 0 12px; font-size:16px; }
.detail-row { display:flex; align-items:center; gap:12px; min-height:64px; border-top:1px solid #f1f3f6; }.detail-row:first-of-type { border-top:0; }
.detail-icon { width:40px; height:40px; border-radius:12px; background:#eff6ff; color:#2563eb; display:grid; place-items:center; }.detail-icon ion-icon { font-size:20px; }
.detail-row div:last-child { min-width:0; }.detail-row span { display:block; color:#9ca3af; font-size:11px; }.detail-row strong { display:block; margin-top:3px; font-size:14px; word-break:break-word; }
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
  border: 2px solid #fff;
  transform: translateY(-50%);
  box-shadow: 0 3px 10px rgba(239, 68, 68, 0.32);
  pointer-events: none;
}
</style>
