<template>
  <ion-page>
    <ion-header class="app-header">
      <ion-toolbar>
        <div class="list-topbar">
          <h1>Mes annonces</h1>
        </div>
      </ion-toolbar>
    </ion-header>

    <ion-content class="list-page">
      <main class="page-main page-main--tab list-main">
        <div class="segmented" role="tablist" aria-label="Filtrer mes annonces">
          <button
            type="button"
            role="tab"
            class="segment"
            :class="{ 'segment--active': onglet === 'actives' }"
            :aria-selected="onglet === 'actives'"
            @click="onglet = 'actives'"
          >
            Actives
          </button>
          <button
            type="button"
            role="tab"
            class="segment"
            :class="{ 'segment--active': onglet === 'conclues' }"
            :aria-selected="onglet === 'conclues'"
            @click="onglet = 'conclues'"
          >
            Conclues
          </button>
        </div>

        <p v-if="!chargement" class="results-count">
          {{ formaterNombre(annoncesAffichees.length) }} annonce{{ annoncesAffichees.length === 1 ? '' : 's' }}
        </p>

        <SkeletonLoading v-if="chargement" variant="cards" :lignes="3" />

        <EmptyState
          v-else-if="!annoncesAffichees.length"
          :titre="onglet === 'actives' ? 'Aucune annonce active' : 'Aucune annonce conclue'"
          :message="onglet === 'actives'
            ? 'Publiez votre première annonce pour la voir apparaître ici.'
            : 'Les annonces vendues ou louées apparaîtront ici.'"
          :action-label="onglet === 'actives' ? 'Créer une annonce' : ''"
          :icon-name="onglet === 'actives' ? fileTrayFullOutline : checkmarkDoneOutline"
          @action="router.push('/publier')"
        />

        <div v-else class="annonce-list">
          <article
            v-for="annonce in annoncesAffichees"
            :key="annonce.id"
            class="annonce-card"
            @click="ouvrir(annonce.id)"
          >
            <!-- Média + statut -->
            <div class="card-media">
              <img :src="annonce.miniature || placeholder" :alt="annonce.titre" loading="lazy">
              <span
                class="status-pill"
                :class="annonce.statut === 'publie' ? 'status-pill--active' : 'status-pill--done'"
              >
                {{ annonce.statut === 'publie' ? 'Active' : (annonce.typeTransaction === 'vente' ? 'Vendue' : 'Louée') }}
              </span>
            </div>

            <!-- Contenu -->
            <div class="card-content">
              <h2 class="card-title">{{ annonce.titre }}</h2>

              <div class="card-header">
                <span class="card-category">{{ categorie(annonce) }}</span>
                <span
                  class="transaction-badge"
                  :class="annonce.typeTransaction === 'vente' ? 'badge-sale' : 'badge-rent'"
                >
                  {{ TYPES_TRANSACTION[annonce.typeTransaction].libelle }}
                </span>
              </div>

              <p class="card-price">
                {{ formaterPrix(annonce.prix) }}<small v-if="annonce.periodicite">/{{ annonce.periodicite }}</small>
              </p>

              <p class="card-location">
                <ion-icon :icon="locationOutline" aria-hidden="true" />
                <span>{{ annonce.localisation.villeNom }}</span>
              </p>
            </div>

            <!-- Actions -->
            <div class="card-actions" @click.stop>
              <RouterLink
                :to="`/annonces/${annonce.id}/modifier`"
                class="action action--soft"
                aria-label="Modifier l'annonce"
              >
                <ion-icon :icon="pencilOutline" aria-hidden="true" />
                <span>Modifier</span>
              </RouterLink>

              <button
                v-if="annonce.statut === 'publie'"
                type="button"
                class="action action--confirm"
                :aria-label="annonce.typeTransaction === 'vente' ? 'Marquer comme vendue' : 'Marquer comme louée'"
                @click="changer(annonce, 'conclu')"
              >
                <ion-icon :icon="checkmarkCircleOutline" aria-hidden="true" />
                <span>{{ annonce.typeTransaction === 'vente' ? 'Vendu' : 'Loué' }}</span>
              </button>

              <button
                v-else
                type="button"
                class="action action--soft"
                aria-label="Republier l'annonce"
                @click="changer(annonce, 'publie')"
              >
                <ion-icon :icon="refreshOutline" aria-hidden="true" />
                <span>Republier</span>
              </button>

              <button
                type="button"
                class="action action--danger action--icon"
                aria-label="Supprimer l'annonce"
                title="Supprimer l'annonce"
                @click="supprimer(annonce)"
              >
                <ion-icon :icon="trashOutline" aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  IonPage, IonHeader, IonToolbar, IonContent, IonIcon,
  alertController, toastController, onIonViewWillEnter,
} from '@ionic/vue'
import {
  checkmarkCircleOutline, checkmarkDoneOutline,
  fileTrayFullOutline, locationOutline, pencilOutline, refreshOutline,
  trashOutline,
} from 'ionicons/icons'
import SkeletonLoading from '@/components/SkeletonLoading.vue'
import EmptyState from '@/components/EmptyState.vue'
import { listerMesAnnonces, changerStatut, formaterPrix } from '@/services/annonces'
import { formaterNombre } from '@/utils/nombres'
import { TYPES_TRANSACTION } from '@/constants/typesTransaction'
import { useCategories } from '@/composables/useCategories'
import placeholder from '@/assets/images/placeholder-annonce.svg'
import type { Annonce } from '@/types/annonce'
import type { AvecId } from '@/types/common'

const router = useRouter()
const { nomCategorie, charger: chargerCategories } = useCategories()

const annonces = ref<AvecId<Annonce>[]>([])
const chargement = ref(true)
const onglet = ref<'actives' | 'conclues'>('actives')

const actives = computed(() => annonces.value.filter((annonce) => annonce.statut === 'publie'))
const conclues = computed(() => annonces.value.filter((annonce) => annonce.statut === 'conclu'))
const annoncesAffichees = computed(() => onglet.value === 'actives' ? actives.value : conclues.value)

function categorie(annonce: AvecId<Annonce>): string {
  return nomCategorie(annonce.categorieId) || 'Annonce'
}

async function charger() {
  chargement.value = true
  try {
    annonces.value = await listerMesAnnonces()
  } catch {
    annonces.value = []
  } finally {
    chargement.value = false
  }
}

onIonViewWillEnter(async () => {
  await Promise.all([charger(), chargerCategories()])
})

function ouvrir(id: string): void {
  void router.push(`/annonces/${id}`)
}

async function changer(annonce: AvecId<Annonce>, vers: 'publie' | 'conclu') {
  try {
    await changerStatut(annonce.id, annonce.statut, vers)
    annonce.statut = vers
    const toast = await toastController.create({
      message: vers === 'conclu' ? 'Annonce marquée comme conclue' : 'Annonce republiée',
      duration: 2000,
      position: 'top',
      cssClass: 'success-toast',
    })
    await toast.present()
    if (vers === 'conclu') onglet.value = 'conclues'
    else onglet.value = 'actives'
  } catch (e) {
    const toast = await toastController.create({
      message: e instanceof Error ? e.message : 'Impossible de changer le statut',
      duration: 2500,
      position: 'top',
      cssClass: 'error-toast',
    })
    await toast.present()
  }
}

async function supprimer(annonce: AvecId<Annonce>) {
  const alerte = await alertController.create({
    header: 'Supprimer cette annonce ?',
    message: 'Cette action est définitive et l’annonce ne sera plus visible.',
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      {
        text: 'Supprimer',
        role: 'destructive',
        handler: () => { void confirmerSuppression(annonce) },
      },
    ],
  })
  await alerte.present()
}

async function confirmerSuppression(annonce: AvecId<Annonce>) {
  try {
    await changerStatut(annonce.id, annonce.statut, 'supprime')
    annonces.value = annonces.value.filter((item) => item.id !== annonce.id)
    const toast = await toastController.create({
      message: 'Annonce supprimée',
      duration: 2000,
      position: 'top',
      cssClass: 'success-toast',
    })
    await toast.present()
  } catch (e) {
    const toast = await toastController.create({
      message: e instanceof Error ? e.message : 'Impossible de supprimer l’annonce',
      duration: 2500,
      position: 'top',
      cssClass: 'error-toast',
    })
    await toast.present()
  }
}
</script>

<style scoped>
.list-topbar {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 0 16px;
}

.list-topbar h1 {
  flex: 1;
  margin: 0;
  color: var(--app-text);
  font-size: 21px;
  font-weight: 800;
  letter-spacing: -0.035em;
}

.list-page {
  --background: var(--app-bg);
}

.list-main {
  padding-top: 14px;
}

/* Segments */
.segmented {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  padding: 4px;
  margin-bottom: 16px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-md);
  background: var(--app-surface-muted);
}

.segment {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 8px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--app-text-secondary);
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: background 180ms ease, color 180ms ease, box-shadow 180ms ease;
}

.segment--active {
  background: var(--app-surface);
  color: var(--app-primary);
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08);
}

/* Cartes */
.annonce-list {
  display: grid;
  gap: 16px;
  width: 100%;
  min-width: 0;
}

.annonce-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  width: 100%;
  min-width: 0;
  padding: 14px;
  overflow: hidden;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-lg);
  background: var(--app-surface);
  box-shadow: var(--app-shadow-card);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: transform 160ms ease, box-shadow 160ms ease;
}

.annonce-card:active {
  transform: scale(0.995);
}

/* Ligne media + contenu */
.card-media {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-radius: var(--app-radius-md);
  background: var(--app-field-background);
}

.card-media img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.status-pill {
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 1;
  padding: 5px 10px;
  border-radius: var(--app-radius-pill);
  font-size: 10px;
  font-weight: 800;
  line-height: 1;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.16);
}

.status-pill--active {
  background: var(--app-accent-soft);
  color: var(--app-accent-strong);
}

.status-pill--done {
  background: var(--app-badge-success-background);
  color: var(--app-badge-success-color);
}

.card-content {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 8px;
  min-width: 0;
}

.card-category {
  min-width: 0;
  overflow: hidden;
  color: var(--app-text-secondary);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.01em;
  text-overflow: ellipsis;
  text-transform: uppercase;
  white-space: nowrap;
}

.transaction-badge {
  flex: 0 0 auto;
  padding: 5px 10px;
  border-radius: var(--app-radius-pill);
  font-size: 11px;
  font-weight: 800;
  line-height: 1;
}

.card-title {
  display: -webkit-box;
  margin: 0;
  overflow: hidden;
  color: var(--app-text);
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.015em;
  line-height: 1.3;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.card-price {
  display: flex;
  align-items: baseline;
  gap: 3px;
  margin: 2px 0 0;
  color: var(--app-primary);
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.15;
  white-space: nowrap;
}

.card-price small {
  color: var(--app-text-muted);
  font-size: 12px;
  font-weight: 600;
}

.card-location {
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  margin: 0;
  color: var(--app-text-secondary);
  font-size: 12px;
  font-weight: 500;
}

.card-location ion-icon {
  flex: 0 0 auto;
  color: var(--app-text-muted);
  font-size: 14px;
}

.card-location span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ion-palette-dark .card-price {
  color: #b6c4ff;
}

.results-count {
  margin: -8px 0 14px;
  color: var(--app-text-secondary);
  font-size: 11px;
  font-weight: 600;
  text-align: right;
}

/* Actions */
.card-actions {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 32px;
  gap: 8px;
  min-width: 0;
  padding-top: 12px;
  border-top: 1px solid var(--app-border);
}

.action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 40px;
  min-width: 0;
  gap: 6px;
  padding: 0 8px;
  border: 0;
  border-radius: var(--app-radius-sm);
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
  text-decoration: none;
  cursor: pointer;
  transition: transform 150ms ease, background 160ms ease, opacity 160ms ease;
}

.action:active {
  transform: scale(0.97);
}

.action:focus-visible {
  outline: 3px solid var(--app-primary);
  outline-offset: 2px;
}

.action ion-icon {
  flex: 0 0 auto;
  font-size: 16px;
}

.action--soft {
  background: var(--app-primary-soft);
  color: var(--app-primary);
}

.action--confirm {
  background: var(--app-button-primary-background);
  color: var(--app-button-primary-color);
}

.action--danger {
  background: var(--app-danger-surface);
  color: #c1121f;
}

.action--icon {
  width: 32px;
  min-width: 32px;
  min-height: 32px;
  padding: 0;
}

.ion-palette-dark .action--danger {
  color: var(--app-danger);
}

/* Adaptation petits écrans */
@media (max-width: 380px) {
  .annonce-card {
    padding: 12px;
    gap: 12px;
  }

  .action {
    gap: 4px;
    padding: 0 4px;
    font-size: 10px;
  }
}
</style>