<template>
  <ion-page>
    <ion-header><ion-toolbar><ion-title>Mes annonces</ion-title></ion-toolbar></ion-header><ion-content class="ion-padding">
      <SkeletonLoading v-if="chargement" /><EmptyState
        v-else-if="!annonces.length"
        titre="Aucune annonce"
        message="Publiez votre première annonce."
        action-label="Créer une annonce"
        @action="router.push('/publier')"
      /><div
        v-else
        class="list"
      >
        <article
          v-for="a in annonces"
          :key="a.id"
        >
          <img :src="a.miniature||placeholder"><div>
            <span class="badge">{{ STATUTS[a.statut].libelle }}</span><h3>{{ a.titre }}</h3><strong>{{ formaterPrix(a.prix) }}</strong><div class="actions">
              <ion-button
                size="small"
                fill="outline"
                :router-link="`/annonces/${a.id}/modifier`"
              >
                Modifier
              </ion-button><ion-button
                v-if="a.statut==='publie'"
                size="small"
                @click="changer(a,'conclu')"
              >
                {{ a.typeTransaction==='vente'?'Vendue':'Louée' }}
              </ion-button><ion-button
                v-if="a.statut==='conclu'"
                size="small"
                @click="changer(a,'publie')"
              >
                Republier
              </ion-button><ion-button
                size="small"
                fill="clear"
                color="danger"
                @click="supprimer(a)"
              >
                Supprimer
              </ion-button>
            </div>
          </div>
        </article>
      </div>
    </ion-content>
  </ion-page>
</template>
<script setup lang="ts">import{onMounted,ref}from'vue';import{useRouter}from'vue-router';import{IonPage,IonHeader,IonToolbar,IonTitle,IonContent,IonButton,alertController}from'@ionic/vue';import SkeletonLoading from'@/components/SkeletonLoading.vue';import EmptyState from'@/components/EmptyState.vue';import{listerMesAnnonces,changerStatut,formaterPrix}from'@/services/annonces';import{STATUTS}from'@/constants/statuts';import placeholder from'@/assets/images/placeholder-annonce.svg';import type { Annonce } from '@/types/annonce';import type { AvecId } from '@/types/common';const router=useRouter();const annonces=ref<AvecId<Annonce>[]>([]);const chargement=ref(true);async function charger(){annonces.value=await listerMesAnnonces().catch(()=>[]);chargement.value=false}async function changer(a: AvecId<Annonce>, vers: 'publie' | 'conclu' | 'supprime') { await changerStatut(a.id, a.statut, vers); await charger() }async function supprimer(a:any){const alerte=await alertController.create({header:'Supprimer ?',message:'Cette annonce sera masquée.',buttons:[{text:'Annuler',role:'cancel'},{text:'Supprimer',role:'destructive',handler:()=>changer(a,'supprime')}]});await alerte.present()}onMounted(charger)</script>
<style scoped>.list article{display:grid;grid-template-columns:120px 1fr;gap:12px;background:white;border-radius:14px;padding:10px;margin-bottom:12px}.list img{width:120px;height:90px;object-fit:cover;border-radius:10px}.badge{font-size:11px;color:#2563eb}.actions{display:flex;flex-wrap:wrap}.list h3{margin:4px 0}</style>
