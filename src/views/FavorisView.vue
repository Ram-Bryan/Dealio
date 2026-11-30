<template>
  <ion-page>
    <ion-header><ion-toolbar><ion-title>Favoris</ion-title></ion-toolbar></ion-header><ion-content class="ion-padding">
      <SkeletonLoading v-if="chargement" /><EmptyState
        v-else-if="!favoris.length"
        titre="Aucun favori"
        message="Ajoutez des annonces pour les retrouver ici."
        action-label="Voir les annonces"
        @action="router.push('/accueil')"
      /><ion-list v-else>
        <ion-item
          v-for="f in favoris"
          :key="f.id"
        >
          <template #start>
            <ion-thumbnail>
              <img :src="f.miniature||placeholder">
            </ion-thumbnail>
          </template><ion-label><h2>{{ f.titre }}</h2><p>{{ formaterPrix(f.prix) }} {{ f.periodicite?' / '+f.periodicite:'' }}</p><p>{{ f.villeNom }}</p></ion-label><ion-button
            fill="clear"
            color="danger"
            @click="retirer(f.id)"
          >
            Retirer
          </ion-button>
        </ion-item>
      </ion-list>
    </ion-content>
  </ion-page>
</template>
<script setup lang="ts">import{onMounted,ref}from'vue';import{useRouter}from'vue-router';import{IonPage,IonHeader,IonToolbar,IonTitle,IonContent,IonList,IonItem,IonThumbnail,IonLabel,IonButton}from'@ionic/vue';import SkeletonLoading from'@/components/SkeletonLoading.vue';import EmptyState from'@/components/EmptyState.vue';import{listerFavoris,retirerFavori}from'@/services/favoris';import{formaterPrix}from'@/services/annonces';import placeholder from'@/assets/images/placeholder-annonce.svg';const router=useRouter();const favoris=ref<any[]>([]);const chargement=ref(true);async function charger(){chargement.value=true;const r=await listerFavoris().catch(()=>({favoris:[]}));favoris.value=r.favoris;chargement.value=false}async function retirer(id:string){await retirerFavori(id);await charger()}onMounted(charger)</script>
