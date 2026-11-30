<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <template #start>
          <ion-buttons><ion-back-button default-href="/profil" /></ion-buttons>
        </template><ion-title>Modifier le profil</ion-title>
      </ion-toolbar>
    </ion-header><ion-content class="ion-padding">
      <ion-note
        v-if="erreur"
        color="danger"
      >
        {{ erreur }}
      </ion-note><FormField
        id="nom"
        v-model="nom"
        label="Nom"
      /><FormField
        id="telephone"
        v-model="telephone"
        label="Téléphone"
        type="tel"
      /><PrimaryButton
        label="Enregistrer"
        :loading="chargement"
        @click="enregistrer"
      /><ion-button
        expand="block"
        fill="clear"
        color="danger"
        @click="supprimer"
      >
        Supprimer mon compte
      </ion-button>
    </ion-content>
  </ion-page>
</template>
<script setup lang="ts">import{onMounted,ref}from'vue';import{useRouter}from'vue-router';import{IonPage,IonHeader,IonToolbar,IonButtons,IonBackButton,IonTitle,IonContent,IonNote,IonButton,alertController}from'@ionic/vue';import FormField from'@/components/FormField.vue';import PrimaryButton from'@/components/PrimaryButton.vue';import{useAuthStore}from'@/stores/auth';import{mettreAJourProfil,supprimerCompte}from'@/services/utilisateurs';const auth=useAuthStore();const router=useRouter();const nom=ref('');const telephone=ref('');const erreur=ref('');const chargement=ref(false);onMounted(()=>{nom.value=auth.profil?.nom||'';telephone.value=auth.profil?.telephone||''});async function enregistrer(){chargement.value=true;erreur.value='';try{await mettreAJourProfil({nom:nom.value,telephone:telephone.value});await router.replace('/profil')}catch(e){erreur.value=e instanceof Error?e.message:'Erreur'}finally{chargement.value=false}}async function supprimer(){const alerte=await alertController.create({header:'Supprimer le compte ?',message:'Vos annonces seront supprimées définitivement de l’affichage.',buttons:[{text:'Annuler',role:'cancel'},{text:'Supprimer',role:'destructive',handler:async()=>{try{await supprimerCompte();await router.replace('/connexion')}catch(e){erreur.value=e instanceof Error?e.message:'Erreur'}}}]});await alerte.present()}</script>
