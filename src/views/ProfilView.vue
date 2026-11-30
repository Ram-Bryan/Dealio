<template>
  <ion-page>
    <ion-header><ion-toolbar><ion-title>Profil</ion-title></ion-toolbar></ion-header><ion-content class="ion-padding">
      <div class="profile">
        <div class="avatar">
          {{ initiale }}
        </div><h2>{{ auth.profil?.nom||auth.utilisateur?.email }}</h2><p>{{ auth.profil?.telephone||'Téléphone non renseigné' }}</p>
      </div><ion-button
        expand="block"
        router-link="/profil/modifier"
      >
        Modifier le profil
      </ion-button><ion-button
        expand="block"
        fill="outline"
        router-link="/notifications"
      >
        Notifications
      </ion-button><ion-button
        expand="block"
        fill="clear"
        color="danger"
        @click="deconnecter"
      >
        Se déconnecter
      </ion-button>
    </ion-content>
  </ion-page>
</template>
<script setup lang="ts">import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButton } from '@ionic/vue'
import { useAuthStore } from '@/stores/auth'
import { deconnecter as fermer } from '@/services/auth'

const auth = useAuthStore()
const router = useRouter()
const initiale = computed(() => (auth.profil?.nom || auth.utilisateur?.email || 'U').charAt(0).toUpperCase())

async function deconnecter() {
  await fermer()
  await router.replace('/connexion')
}</script>
<style scoped>.profile{text-align:center;padding:24px}.avatar{width:88px;height:88px;border-radius:50%;margin:auto;background:var(--ion-color-primary);color:white;display:grid;place-items:center;font-size:38px;font-weight:800}.profile h2{margin-bottom:4px}</style>
