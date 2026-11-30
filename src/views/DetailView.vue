<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <template #start>
          <ion-buttons><ion-back-button default-href="/accueil" /></ion-buttons>
        </template><ion-title>Annonce</ion-title>
      </ion-toolbar>
    </ion-header><ion-content v-if="data">
      <div class="gallery">
        <img :src="photos[0]?.donnees||placeholder">
      </div><div class="content">
        <span class="badge">{{ TYPES_TRANSACTION[data.annonce.typeTransaction].libelle }}</span><h1>{{ data.annonce.titre }}</h1><strong class="price">{{ formaterPrix(data.annonce.prix) }} {{ data.annonce.periodicite?'/'+data.annonce.periodicite:'' }}</strong><p>{{ data.annonce.description }}</p><h3>Localisation</h3><p>{{ data.annonce.localisation.villeNom }}</p><h3>Vendeur</h3><p>{{ data.annonce.proprietaireNom }}</p><div
          v-if="!proprietaire"
          class="actions"
        >
          <ion-button
            expand="block"
            @click="contacter"
          >
            Contacter sur WhatsApp
          </ion-button><ion-button
            expand="block"
            fill="outline"
            @click="appeler"
          >
            Appeler
          </ion-button><ion-button
            expand="block"
            fill="clear"
            @click="modal=true"
          >
            Signaler
          </ion-button>
        </div><ion-button
          expand="block"
          fill="outline"
          @click="partager"
        >
          <ion-icon :icon="shareSocialOutline" />Partager
        </ion-button>
      </div><ModalSignalement
        v-if="modal"
        :annonce-id="data.annonce.id"
        :annonce-titre="data.annonce.titre"
        @close="modal=false"
      />
    </ion-content>
  </ion-page>
</template>
<script setup lang="ts">import {computed,onMounted,ref} from 'vue';import {useRoute} from 'vue-router';import {IonPage,IonHeader,IonToolbar,IonTitle,IonButtons,IonBackButton,IonContent,IonButton,IonIcon,}from '@ionic/vue';import {Share} from '@capacitor/share';import{shareSocialOutline}from'ionicons/icons';import{lireAnnonce,formaterPrix}from'@/services/annonces';import{lireProfil}from'@/services/utilisateurs';import{TYPES_TRANSACTION}from'@/constants/typesTransaction';import{useAuthStore}from'@/stores/auth';import{normaliserTelephone}from'@/utils/telephone';import ModalSignalement from'@/components/ModalSignalement.vue';import placeholder from'@/assets/images/placeholder-annonce.svg';import type { Annonce, PhotoAnnonce } from '@/types/annonce';import type { Utilisateur } from '@/types/utilisateur';import type { AvecId } from '@/types/common';const route=useRoute();const auth=useAuthStore();const data=ref<{ annonce: AvecId<Annonce>; photos: PhotoAnnonce[] } | null>(null);const photos=ref<PhotoAnnonce[]>([]);const profile=ref<Utilisateur | null>(null);const modal=ref(false);const proprietaire=computed(()=>auth.utilisateur?.uid===data.value?.annonce.proprietaireId);onMounted(async()=>{data.value=await lireAnnonce(String(route.params.id));photos.value=data.value.photos;profile.value=await lireProfil(data.value.annonce.proprietaireId)});function contacter() {const annonce = data.value?.annonce;if (!annonce) return;const tel = normaliserTelephone(profile.value?.telephone || '');if (!tel) return;const message = encodeURIComponent(`Bonjour, je suis intéressé par « ${annonce.titre} »`);window.open(`https://wa.me/${tel.replace('+', '')}?text=${message}`, '_blank')}function appeler() {const tel = normaliserTelephone(profile.value?.telephone || '');if (tel) window.location.href = `tel:${tel}`}async function partager() {const annonce = data.value?.annonce;if (!annonce) return;await Share.share({ title: annonce.titre, text: annonce.description, url: window.location.href })}</script>
<style scoped>.gallery img{width:100%;aspect-ratio:4/3;object-fit:cover}.content{background:white;border-radius:24px 24px 0 0;margin-top:-20px;position:relative;padding:20px}.badge{background:#ccfbf1;color:#115e59;border-radius:99px;padding:5px 10px;font-size:12px}.content h1{font-size:22px}.price{color:var(--ion-color-primary);font-size:20px}.actions{display:grid;margin-top:16px}</style>
