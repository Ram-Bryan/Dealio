<template>
  <ion-page>
    <ion-content class="accueil-content ion-padding">
      <header class="accueil-header">
        <div>
          <span class="accueil-hello">Bonjour</span>
          <h1>Découvrez les annonces</h1>
        </div>
        <ion-button class="filter-button" fill="clear" aria-label="Filtres" @click="ouvrirFiltres=true">
          <ion-icon :icon="optionsOutline" />
        </ion-button>
      </header>
      <template #fixed>
        <ion-refresher

          @ion-refresh="rafraichir"
        >
          <ion-refresher-content />
        </ion-refresher>
      </template>
      <SkeletonLoading
        v-if="chargement"
        :lignes="5"
      /><ErrorMessage
        v-else-if="erreur"
        :message="erreur"
      /><EmptyState
        v-else-if="!annonces.length"
        titre="Aucune annonce"
        message="Il n’y a encore aucune annonce à découvrir."
        action-label="Créer une annonce"
        @action="router.push('/publier')"
      />
      <div
        v-else
        class="grid"
      >
        <article
          v-for="annonce in annonces"
          :key="annonce.id"
          class="card"
          @click="router.push(`/annonces/${annonce.id}`)"
        >
          <img :src="annonce.miniature||placeholder"><div class="body">
            <div class="line">
              <span class="type">{{ TYPES_TRANSACTION[annonce.typeTransaction].libelle }}</span><BoutonFavori
                :annonce-id="annonce.id"
                :titre="annonce.titre"
                :prix="annonce.prix"
                :periodicite="annonce.periodicite"
                :ville-nom="annonce.localisation.villeNom"
                :miniature="annonce.miniature"
              />
            </div><h3>{{ annonce.titre }}</h3><strong>{{ formaterPrix(annonce.prix) }} {{ annonce.periodicite ? '/'+annonce.periodicite : '' }}</strong><p>{{ annonce.localisation.villeNom }}</p>
          </div>
        </article>
      </div>
      <ion-infinite-scroll
        v-if="!fin"
        @ion-infinite="chargerPlus"
      >
        <ion-infinite-scroll-content />
      </ion-infinite-scroll>
    </ion-content>
  </ion-page>
</template>
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  IonPage, IonButton, IonIcon, IonContent,
  IonRefresher, IonRefresherContent,
  IonInfiniteScroll, IonInfiniteScrollContent,
} from '@ionic/vue'
import { optionsOutline } from 'ionicons/icons'
import SkeletonLoading from '@/components/SkeletonLoading.vue'
import ErrorMessage from '@/components/ErrorMessage.vue'
import EmptyState from '@/components/EmptyState.vue'
import BoutonFavori from '@/components/BoutonFavori.vue'
import placeholder from '@/assets/images/placeholder-annonce.svg'
import { listerAnnonces, formaterPrix, type FiltresAnnonces, type ResultatListe } from '@/services/annonces'
import { TYPES_TRANSACTION } from '@/constants/typesTransaction'
import type { AvecId } from '@/types/common'
import type { Annonce } from '@/types/annonce'
const router=useRouter(); const annonces=ref<AvecId<Annonce>[]>([]); const chargement=ref(true); const erreur=ref(''); const fin=ref(false); let curseur:any=null; const ouvrirFiltres=ref(false); const filtres=ref<FiltresAnnonces>({})
async function charger(reset=false){if(reset){curseur=null;annonces.value=[]} chargement.value=reset;erreur.value='';try{const r:ResultatListe=await listerAnnonces(filtres.value,curseur);annonces.value.push(...r.annonces);curseur=r.curseur;fin.value=!r.curseur||r.annonces.length===0}catch(e){erreur.value=e instanceof Error?e.message:'Erreur réseau'}finally{chargement.value=false}}
async function chargerPlus(e:any){await charger(false);e.target.complete()}async function rafraichir(e:any){await charger(true);e.target.complete()}onMounted(()=>charger(true))
</script>
<style scoped>.grid{display:grid;gap:14px;padding-bottom:92px}.card{background:white;border-radius:16px;overflow:hidden;box-shadow:var(--app-shadow);cursor:pointer}.card img{width:100%;aspect-ratio:4/3;object-fit:cover}.body{padding:12px}.body h3{margin:8px 0 4px;font-size:16px}.body p{margin:5px 0;color:var(--app-text-secondary);font-size:13px}.line{display:flex;justify-content:space-between;align-items:center}.type{font-size:12px;background:#dbeafe;color:#1d4ed8;padding:4px 8px;border-radius:999px}.accueil-content{--ion-padding-top:0}.accueil-header{display:flex;justify-content:space-between;align-items:center;padding:16px 0}.accueil-hello{font-size:14px;color:var(--app-text-secondary)}.filter-button{--ion-padding-start:0;--ion-padding-end:0}</style>
