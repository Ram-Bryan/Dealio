<template>
  <ion-page>
    <ion-header><ion-toolbar><ion-title>{{ mode?'Modifier':'Publier une annonce' }}</ion-title></ion-toolbar></ion-header><ion-content class="ion-padding">
      <ion-note
        v-if="erreur"
        color="danger"
      >
        {{ erreur }}
      </ion-note><FormField
        id="titre"
        v-model="titre"
        label="Titre"
      /><ion-item>
        <ion-label position="stacked">
          Description
        </ion-label><ion-textarea
          v-model="description"
          :rows="5"
        />
      </ion-item><CategorieSelect v-model="categorieId" /><VilleSelect v-model="ville" /><ion-segment v-model="type">
        <ion-segment-button value="vente">
          <ion-label>Vente</ion-label>
        </ion-segment-button><ion-segment-button value="location">
          <ion-label>Location</ion-label>
        </ion-segment-button>
      </ion-segment><FormField
        id="prix"
        v-model="prix"
        label="Prix (Ar)"
        type="number"
      /><ion-item v-if="type==='location'">
        <ion-select
          v-model="periodicite"
          label="Périodicité"
          label-placement="stacked"
        >
          <ion-select-option
            v-for="p in PERIODICITES_IDS"
            :key="p"
            :value="p"
          >
            {{ PERIODICITES[p].libelle }}
          </ion-select-option>
        </ion-select>
      </ion-item><div class="photos">
        <ion-button
          fill="outline"
          @click="ajouterDepuisCamera"
        >
          Prendre une photo
        </ion-button><ion-button
          fill="outline"
          @click="ajouterDepuisGalerie"
        >
          Galerie
        </ion-button><div class="thumbnails">
          <img
            v-for="photo in photos"
            :key="photo.ordre"
            :src="photo.donnees"
          ><ion-button
            v-for="photo in photos"
            :key="'r'+photo.ordre"
            size="small"
            fill="clear"
            @click="retirer(photo.ordre)"
          >
            Retirer
          </ion-button>
        </div>
      </div><PrimaryButton
        :label="mode?'Enregistrer':'Publier'"
        :loading="envoi"
        :disabled="envoi||!titre||!prix||!ville||!categorieId"
        @click="publier"
      />
    </ion-content>
  </ion-page>
</template>
<script setup lang="ts">import{computed,onMounted,ref}from'vue';import{useRoute,useRouter}from'vue-router';import{IonPage,IonHeader,IonToolbar,IonTitle,IonContent,IonNote,IonItem,IonLabel,IonTextarea,IonSegment,IonSegmentButton,IonSelect,IonSelectOption,IonButton}from'@ionic/vue';import FormField from'@/components/FormField.vue';import PrimaryButton from'@/components/PrimaryButton.vue';import CategorieSelect from'@/components/CategorieSelect.vue';import VilleSelect,{type VilleSelection}from'@/components/VilleSelect.vue';import{usePhotoPicker}from'@/composables/usePhotoPicker';import{PERIODICITES,PERIODICITES_IDS,type Periodicite}from'@/constants/periodicites';import{creerAnnonce,modifierAnnonce,lireAnnonce}from'@/services/annonces';const route=useRoute();const router=useRouter();const mode=Boolean(route.params.id);const titre=ref('');const description=ref('');const categorieId=ref<string|null>(null);const ville=ref<VilleSelection|null>(null);const type=ref<'vente'|'location'>('vente');const prix=ref('');const periodicite=ref<Periodicite|undefined>();const erreur=ref('');const envoi=ref(false);const picker=usePhotoPicker();const photos = computed(() => picker.photos.value ?? []);const{ajouterDepuisCamera,ajouterDepuisGalerie,retirer}=picker;onMounted(async()=>{if(mode){try{const r=await lireAnnonce(String(route.params.id));titre.value=r.annonce.titre;description.value=r.annonce.description;categorieId.value=r.annonce.categorieId;ville.value={villeId:r.annonce.localisation.villeId,villeNom:r.annonce.localisation.villeNom};type.value=r.annonce.typeTransaction;prix.value=String(r.annonce.prix);periodicite.value=r.annonce.periodicite;picker.reinitialiser(r.photos)}catch(e){erreur.value=e instanceof Error?e.message:'Erreur'}}});async function publier(){if(!ville.value||!categorieId.value)return;erreur.value='';envoi.value=true;try{const formulaire={titre:titre.value,description:description.value,categorieId:categorieId.value,typeTransaction:type.value,prix:Number(prix.value),periodicite:type.value==='location'?periodicite.value:undefined,localisation:{villeId:ville.value.villeId,villeNom:ville.value.villeNom}} as any;const id=mode?String(route.params.id):await creerAnnonce(formulaire,photos.value,picker.miniature.value ?? null);if(mode)await modifierAnnonce(id,formulaire,photos.value,picker.miniature.value ?? null);await router.replace(`/annonces/${id}`)}catch(e){erreur.value=e instanceof Error?e.message:'Erreur'}finally{envoi.value=false}}</script>
<style scoped>ion-item{margin-bottom:12px}.photos{margin:16px 0}.thumbnails{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}.thumbnails img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:10px}</style>
