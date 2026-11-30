<template>
  <ion-page>
    <ion-header><ion-toolbar><ion-title>Notifications</ion-title></ion-toolbar></ion-header><ion-content class="ion-padding">
      <SkeletonLoading v-if="notifications.chargement" /><EmptyState
        v-else-if="!notifications.notifications.length"
        titre="Aucune notification"
        message="Vous serez informé lorsqu’une annonce est signalée."
      /><ion-list v-else>
        <ion-item
          v-for="n in notifications.notifications"
          :key="n.id"
        >
          <template #start>
            <ion-icon

              :icon="alertCircleOutline"
              color="warning"
            />
          </template><ion-label><h2>Annonce signalée</h2><p>{{ n.annonceTitre }}</p></ion-label><ion-button
            fill="clear"
            @click="notifications.supprimer(n.id)"
          >
            Vu
          </ion-button>
        </ion-item>
      </ion-list>
    </ion-content>
  </ion-page>
</template>
<script setup lang="ts">import{onMounted}from'vue';import{IonPage,IonHeader,IonToolbar,IonTitle,IonContent,IonList,IonItem,IonIcon,IonLabel,IonButton}from'@ionic/vue';import{alertCircleOutline}from'ionicons/icons';import SkeletonLoading from'@/components/SkeletonLoading.vue';import EmptyState from'@/components/EmptyState.vue';import { useNotificationsStore } from '@/stores/notifications';const notifications = useNotificationsStore();onMounted(() => void notifications.charger())</script>
