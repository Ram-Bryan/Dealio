<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Mes annonces</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="mes-annonces-content">
      <main class="mes-annonces-main">
        <SkeletonLoading v-if="chargement" />

        <EmptyState
          v-else-if="!annonces.length"
          titre="Aucune annonce"
          message="Publiez votre première annonce."
          action-label="Créer une annonce"
          @action="router.push('/publier')"
        />

        <div v-else class="list">
          <article
            v-for="a in annonces"
            :key="a.id"
            class="card"
            @click="router.push(`/annonces/${a.id}`)"
          >
            <!-- Badge statut en haut à droite -->
            <span class="badge" :class="`badge--${a.statut}`">
              {{ STATUTS[a.statut].libelle }}
            </span>

            <!-- Miniature -->
            <div class="card-media">
              <img :src="a.miniature || placeholder" :alt="a.titre" loading="lazy">
            </div>

            <!-- Infos + actions -->
            <div class="card-body">
              <div class="card-info">
                <h3 class="card-title">{{ a.titre }}</h3>

                <div class="card-price">
                  <span class="price-value">{{ formaterPrix(a.prix) }}</span>
                  <span v-if="a.periodicite" class="price-period">/{{ a.periodicite }}</span>
                </div>
              </div>

              <div class="card-actions" @click.stop>
                <ion-button
                  size="small"
                  fill="outline"
                  class="action-btn"
                  :router-link="`/annonces/${a.id}/modifier`"
                >
                  Modifier
                </ion-button>

                <ion-button
                  v-if="a.statut === 'publie'"
                  size="small"
                  class="action-btn action-btn--primary"
                  @click="changer(a, 'conclu')"
                >
                  {{ a.typeTransaction === 'vente' ? 'Vendue' : 'Louée' }}
                </ion-button>

                <ion-button
                  v-if="a.statut === 'conclu'"
                  size="small"
                  fill="outline"
                  class="action-btn action-btn--outline-primary"
                  @click="changer(a, 'publie')"
                >
                  Republier
                </ion-button>

                <button
                  type="button"
                  class="action-delete"
                  aria-label="Supprimer"
                  @click="supprimer(a)"
                >
                  <ion-icon :icon="trashOutline" />
                </button>
              </div>
            </div>
          </article>
        </div>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonButton, IonIcon, alertController, onIonViewWillEnter,
} from '@ionic/vue'
import { trashOutline } from 'ionicons/icons'
import SkeletonLoading from '@/components/SkeletonLoading.vue'
import EmptyState from '@/components/EmptyState.vue'
import { listerMesAnnonces, changerStatut, formaterPrix } from '@/services/annonces'
import { STATUTS } from '@/constants/statuts'
import placeholder from '@/assets/images/placeholder-annonce.svg'
import type { Annonce } from '@/types/annonce'
import type { AvecId } from '@/types/common'

const router = useRouter()
const annonces = ref<AvecId<Annonce>[]>([])
const chargement = ref(true)

async function charger() {
  annonces.value = await listerMesAnnonces().catch(() => [])
  chargement.value = false
}

async function changer(a: AvecId<Annonce>, vers: 'publie' | 'conclu' | 'supprime') {
  await changerStatut(a.id, a.statut, vers)
  await charger()
}

async function supprimer(a: any) {
  const alerte = await alertController.create({
    header: 'Supprimer ?',
    message: 'Cette annonce sera supprimée.',
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      { text: 'Supprimer', role: 'destructive', handler: () => changer(a, 'supprime') },
    ],
  })
  await alerte.present()
}

onIonViewWillEnter(charger)
</script>

<style scoped>
/* ---------- Page ---------- */
.mes-annonces-content {
  --background: #f7f8fa;
}
.mes-annonces-main {
  padding: 16px 16px 100px;
  max-width: 720px;
  margin: 0 auto;
}

/* ---------- Liste ---------- */
.list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* ---------- Carte cliquable ---------- */
.card {
  position: relative; /* nécessaire pour positionner le badge en absolu */
  display: grid;
  grid-template-columns: 100px 1fr;
  gap: 14px;
  background: #ffffff;
  border: 1px solid #eef0f3;
  border-radius: 18px;
  padding: 14px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.2s ease, border-color 0.15s;
  -webkit-tap-highlight-color: transparent;
}
.card:active {
  transform: scale(0.99);
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
  border-color: #e0e3e8;
}

/* ---------- Badge statut (coin supérieur droit) ---------- */
.badge {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 1;
  display: inline-block;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.3px;
  text-transform: uppercase;
  padding: 3px 8px;
  border-radius: 6px;
  background: #f2f3f6;
  color: #6b7280;
}
.badge--publie {
  background: #ecfdf5;
  color: #059669;
}
.badge--conclu {
  background: #f2f3f6;
  color: #6b7280;
}
.badge--supprime {
  background: #fef2f2;
  color: #dc2626;
}

/* ---------- Média ---------- */
.card-media {
  width: 100px;
  height: 100px;
  border-radius: 12px;
  overflow: hidden;
  background: #f2f3f6;
  flex-shrink: 0;
}
.card-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* ---------- Body ---------- */
.card-body {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0;
  gap: 10px;
}
.card-info {
  min-width: 0;
}

/* Titre (avec padding-right pour éviter le badge) */
.card-title {
  margin: 0 0 8px;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.3px;
  line-height: 1.3;
  color: #0f172a;
  padding-right: 70px; /* laisse la place au badge */
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Prix */
.card-price {
  display: flex;
  align-items: baseline;
  gap: 4px;
}
.price-value {
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: -0.2px;
}
.price-period {
  font-size: 11px;
  font-weight: 500;
  color: #9ca3af;
}

/* ---------- Actions ---------- */
.card-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

/* Largeur identique pour TOUS les boutons */
.action-btn {
  --border-radius: 8px;
  --padding-start: 0;
  --padding-end: 0;
  height: 32px;
  width: 80px;
  min-width: 80px;
  flex-shrink: 0;
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  text-transform: none;
  --border-color: #e5e7eb;
  --color: #374151;
}
.action-btn--primary {
  --background: #2563eb;
  --background-activated: #1d4ed8;
  --color: #ffffff;
  --border-color: transparent;
}
/* Republier : fond blanc, contour bleu, texte bleu */
.action-btn--outline-primary {
  --background: #ffffff;
  --background-activated: #eff6ff;
  --color: #2563eb;
  --border-color: #2563eb;
}

/* Bouton supprimer en icône seule */
.action-delete {
  margin-left: auto;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #dc2626;
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: background 0.15s;
  flex-shrink: 0;
}
.action-delete ion-icon { font-size: 18px; }
.action-delete:active { background: #fef2f2; }
</style>