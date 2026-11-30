<template>
  <ion-page>
    <ion-header><ion-toolbar><ion-title>Notifications</ion-title></ion-toolbar></ion-header><ion-content class="ion-padding">
      <SkeletonLoading v-if="chargement" /><EmptyState
        v-else-if="!notifications.length"
        titre="Aucune notification"
        message="Vous serez informé lorsqu’une annonce est signalée."
      /><ion-list v-else>
        <ion-item
          v-for="n in notifications"
          :key="n.id"
        >
          <template #start>
            <ion-icon

              :icon="alertCircleOutline"
              color="warning"
            />
          </template><ion-label><h2>Annonce signalée</h2><p>{{ n.annonceTitre }}</p></ion-label><ion-button
            fill="clear"
            @click="supprimer(n.id)"
          >
            Vu
          </ion-button>
        </ion-item>
      </ion-list>
    </ion-content>
  </ion-page>
</template>
<script setup lang="ts">import{onMounted,ref}from'vue';import{IonPage,IonHeader,IonToolbar,IonTitle,IonContent,IonList,IonItem,IonIcon,IonLabel,IonButton}from'@ionic/vue';import{alertCircleOutline}from'ionicons/icons';import SkeletonLoading from'@/components/SkeletonLoading.vue';import EmptyState from'@/components/EmptyState.vue';import{listerNotifications,supprimerNotification}from'@/services/notifications';const notifications=ref<any[]>([]);const chargement=ref(true);async function charger(){const r=await listerNotifications().catch(()=>[]);notifications.value=r;chargement.value=false}async function supprimer(id:string){await supprimerNotification(id);await charger()}onMounted(charger)</script>
