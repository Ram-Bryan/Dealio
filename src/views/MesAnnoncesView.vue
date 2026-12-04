<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar class="mine-toolbar">
        <div class="mine-header-inner">
          <div class="mine-topbar">
            <div class="mine-heading">
              <button type="button" class="app-icon-button back-button" aria-label="Retour" @click="router.push('/accueil')">
                <ion-icon :icon="arrowBackOutline" />
              </button>
              <h1 class="mine-title">Mes annonces</h1>
            </div>

            <span class="count-pill">
              <ion-icon :icon="storefrontOutline" />
              {{ annonces.length }}
            </span>
          </div>

          <div class="segmented" role="tablist" aria-label="Filtrer mes annonces">
            <button
              type="button"
              role="tab"
              class="segment"
              :class="{ 'segment--active': onglet === 'actives' }"
              :aria-selected="onglet === 'actives'"
              @click="onglet = 'actives'"
            >
              <span>Actives</span>
              <span class="segment-count" :class="{ 'segment-count--active': onglet === 'actives' }">{{ annoncesActives.length }}</span>
            </button>
            <button
              type="button"
              role="tab"
              class="segment"
              :class="{ 'segment--active': onglet === 'conclu' }"
              :aria-selected="onglet === 'conclu'"
              @click="onglet = 'conclu'"
            >
              <span>Vendues ou Louées</span>
              <span class="segment-count" :class="{ 'segment-count--active': onglet === 'conclu' }">{{ annoncesConclues.length }}</span>
            </button>
          </div>
        </div>
      </ion-toolbar>
    </ion-header>

    <ion-content class="mes-annonces-content">
      <main class="mes-annonces-main">
        <div v-if="chargement" class="skeleton-list">
          <div v-for="i in 3" :key="i" class="skeleton-card">
            <ion-skeleton-text class="skeleton-media" animated />
            <div class="skeleton-lines">
              <ion-skeleton-text animated style="width: 55%" />
              <ion-skeleton-text animated style="width: 85%" />
              <ion-skeleton-text animated style="width: 40%" />
            </div>
          </div>
        </div>

        <EmptyState
          v-else-if="!annonces.length"
          titre="Aucune annonce"
          message="Publiez votre première annonce pour la retrouver ici."
          action-label="Créer une annonce"
          :icon-name="storefrontOutline"
          @action="router.push('/publier')"
        />

        <template v-else>
          <div v-if="!annoncesAffichees.length" class="tab-empty">
            <div class="tab-empty-icon">
              <ion-icon :icon="onglet === 'actives' ? pricetagOutline : checkmarkDoneOutline" />
            </div>
            <h2>{{ onglet === 'actives' ? 'Aucune annonce active' : 'Aucune annonce conclue' }}</h2>
            <p>
              {{ onglet === 'actives'
                ? "Vos annonces actives apparaîtront ici dès leur publication."
                : "Les annonces vendues ou louées apparaîtront ici." }}
            </p>
            <button v-if="onglet === 'actives'" type="button" class="app-chip" @click="router.push('/publier')">
              Publier une annonce
            </button>
          </div>

          <div v-else class="list">
            <article
              v-for="a in annoncesAffichees"
              :key="a.id"
              class="listing-card"
              :class="{ 'listing-card--conclu': a.statut === 'conclu' }"
              @click="router.push(`/annonces/${a.id}`)"
            >
              <div class="card-top">
                <div class="card-media">
                  <img :src="a.miniature || placeholder" :alt="a.titre" loading="lazy">
                  <span class="status-badge app-badge" :class="a.statut === 'publie' ? 'status-badge--active' : 'status-badge--conclu'">
                    {{ libelleStatut(a) }}
                  </span>
                </div>

                <div class="card-info">
                  <div class="meta-row">
                    <span class="meta-category">{{ categorieLibelle(a.categorieId) }} • {{ TYPES_TRANSACTION[a.typeTransaction].libelle }}</span>
                    <span class="meta-date">{{ formaterDateRelative(a.publieLe) }}</span>
                  </div>

                  <h2 class="card-title">{{ a.titre }}</h2>

                  <p class="card-price" :class="{ 'card-price--conclu': a.statut === 'conclu' }">
                    {{ formaterPrix(a.prix) }}<small v-if="a.periodicite"> / {{ a.periodicite }}</small>
                  </p>

                  <div class="location-row">
                    <ion-icon :icon="locationOutline" />
                    <span class="ellipsis">{{ a.localisation.villeNom }}</span>
                  </div>
                </div>
              </div>

              <div v-if="a.statut === 'publie'" class="card-actions" @click.stop>
                <button type="button" class="action action--neutral" @click="router.push(`/annonces/${a.id}/modifier`)">
                  <ion-icon :icon="createOutline" />
                  <span>Modifier</span>
                </button>
                <button type="button" class="action action--primary" @click="changer(a, 'conclu')">
                  <ion-icon :icon="checkmarkCircleOutline" />
                  <span>{{ a.typeTransaction === 'vente' ? 'Vendu' : 'Loué' }}</span>
                </button>
                <button type="button" class="action action--danger" @click="supprimer(a)">
                  <ion-icon :icon="trashOutline" />
                  <span>Supprimer</span>
                </button>
              </div>

              <div v-else class="card-actions card-actions--two" @click.stop>
                <button type="button" class="action action--reactivate" @click="changer(a, 'publie')">
                  <ion-icon :icon="refreshOutline" />
                  <span>Réactiver l'annonce</span>
                </button>
                <button type="button" class="action action--danger" @click="supprimer(a)">
                  <ion-icon :icon="trashOutline" />
                  <span>Supprimer</span>
                </button>
              </div>
            </article>
          </div>
        </template>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  IonPage, IonHeader, IonToolbar, IonContent, IonIcon,
  IonSkeletonText, alertController, onIonViewWillEnter,
} from '@ionic/vue'
import {
  arrowBackOutline, checkmarkCircleOutline, checkmarkDoneOutline,
  createOutline, locationOutline, pricetagOutline, refreshOutline,
  storefrontOutline, trashOutline,
} from 'ionicons/icons'
import EmptyState from '@/components/EmptyState.vue'
import placeholder from '@/assets/images/placeholder-annonce.svg'
import {
  listerMesAnnonces, changerStatut, formaterPrix, formaterDateRelative,
} from '@/services/annonces'
import { listerCategories } from '@/services/categories'
import { TYPES_TRANSACTION } from '@/constants/typesTransaction'
import type { Annonce } from '@/types/annonce'
import type { AvecId } from '@/types/common'
import type { Categorie } from '@/types/categorie'

const router = useRouter()
const annonces = ref<AvecId<Annonce>[]>([])
const categories = ref<AvecId<Categorie>[]>([])
const chargement = ref(true)
const onglet = ref<'actives' | 'conclu'>('actives')

const annoncesActives = computed(() => annonces.value.filter((a) => a.statut === 'publie'))
const annoncesConclues = computed(() => annonces.value.filter((a) => a.statut === 'conclu'))
const annoncesAffichees = computed(() => (onglet.value === 'actives' ? annoncesActives.value : annoncesConclues.value))

const categoriesParId = computed(() => {
  const map = new Map<string, string>()
  categories.value.forEach((categorie) => map.set(categorie.id, categorie.libelle))
  return map
})

function categorieLibelle(id: string): string {
  return categoriesParId.value.get(id) ?? 'Annonce'
}

function libelleStatut(a: AvecId<Annonce>): string {
  return a.statut === 'conclu' ? TYPES_TRANSACTION[a.typeTransaction].libelleConclu : 'Active'
}

async function chargerCategories() {
  try {
    categories.value = await listerCategories()
  } catch {
    categories.value = []
  }
}

async function charger() {
  try {
    annonces.value = await listerMesAnnonces()
  } catch {
    annonces.value = []
  }
  chargement.value = false
}

async function changer(a: AvecId<Annonce>, vers: 'publie' | 'conclu' | 'supprime') {
  await changerStatut(a.id, a.statut, vers)
  await charger()
}

async function supprimer(a: AvecId<Annonce>) {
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

onMounted(() => {
  void chargerCategories()
})

onIonViewWillEnter(charger)
</script>

<style scoped>
/* ---------- Header ---------- */
.mine-toolbar {
  --min-height: 0;
  --padding-start: 0;
  --padding-end: 0;
  --padding-top: env(safe-area-inset-top);
  --padding-bottom: 0;
  --background: rgba(248, 249, 255, 0.96);
  --border-width: 0;
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  box-shadow: 0 1px 0 rgba(197, 197, 211, 0.28);
}

.ion-palette-dark .mine-toolbar {
  --background: rgba(11, 28, 48, 0.96);
}

.mine-header-inner {
  padding: 10px 16px 12px;
  max-width: 720px;
  margin: 0 auto;
}

.mine-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.mine-heading {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.back-button {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  background: transparent;
}

.back-button ion-icon {
  font-size: 22px;
}

.mine-title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  line-height: 28px;
  letter-spacing: -0.03em;
  color: var(--ion-text-color);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.count-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 11px;
  border-radius: var(--app-radius-pill);
  background: var(--app-primary-soft);
  color: var(--app-primary);
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
}

.count-pill ion-icon {
  font-size: 15px;
}

/* ---------- Segmented control ---------- */
.segmented {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  margin-top: 12px;
  padding: 4px;
  border-radius: var(--app-radius-sm);
  background: var(--app-surface-low);
}

.segment {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 9px 8px;
  border: 0;
  border-radius: var(--app-radius-xs);
  background: transparent;
  color: var(--app-text-secondary);
  font-family: var(--ion-font-family);
  font-size: 13px;
  font-weight: 700;
  line-height: 16px;
  transition: background-color 160ms ease, color 160ms ease, box-shadow 160ms ease;
  white-space: nowrap;
}

.segment--active {
  background: var(--app-surface);
  color: var(--app-primary-container);
  box-shadow: var(--app-shadow);
}

.ion-palette-dark .segment--active {
  color: var(--app-primary);
}

.segment-count {
  padding: 1px 7px;
  border-radius: var(--app-radius-pill);
  background: var(--app-surface-container);
  color: var(--app-text-secondary);
  font-size: 11px;
  font-weight: 700;
}

.segment-count--active {
  background: var(--app-primary-soft);
  color: var(--app-primary);
}

/* ---------- Contenu ---------- */
.mes-annonces-content {
  --background: var(--ion-background-color);
}

.mes-annonces-main {
  padding: 16px 16px calc(96px + env(safe-area-inset-bottom));
  max-width: 720px;
  margin: 0 auto;
}

/* ---------- Liste ---------- */
.list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* ---------- Squelette ---------- */
.skeleton-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.skeleton-card {
  display: flex;
  gap: 12px;
  padding: 12px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius);
  background: var(--app-surface);
}

.skeleton-media {
  width: 120px;
  height: 120px;
  flex-shrink: 0;
  border-radius: var(--app-radius-sm);
}

.skeleton-lines {
  flex: 1;
  display: grid;
  align-content: center;
  gap: 10px;
}

.skeleton-lines ion-skeleton-text {
  height: 14px;
  border-radius: 6px;
  margin: 0;
}

/* ---------- Carte ---------- */
.listing-card {
  background: var(--app-surface);
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius);
  padding: 12px;
  box-shadow: var(--app-shadow);
  cursor: pointer;
  transition: transform 150ms ease, box-shadow 200ms ease;
  -webkit-tap-highlight-color: transparent;
}

.listing-card:active {
  transform: scale(0.99);
  box-shadow: var(--app-shadow-md);
}

.listing-card--conclu {
  opacity: 0.94;
}

.card-top {
  display: flex;
  gap: 12px;
}

.card-media {
  position: relative;
  width: 120px;
  height: 120px;
  flex-shrink: 0;
  border-radius: var(--app-radius-sm);
  overflow: hidden;
  background: var(--app-surface-low);
}

.card-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.listing-card--conclu .card-media img {
  filter: grayscale(28%);
}

.status-badge {
  position: absolute;
  top: 6px;
  left: 6px;
  padding: 4px 9px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-transform: none;
}

.status-badge--active {
  background: var(--app-badge-success-background);
  color: var(--app-badge-success-color);
}

.status-badge--conclu {
  background: var(--app-tertiary-soft);
  color: var(--app-tertiary-text);
}

.card-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.meta-category,
.meta-date {
  font-size: 11px;
  font-weight: 600;
  color: var(--app-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.meta-category {
  min-width: 0;
}

.card-title {
  margin: 3px 0 0;
  font-size: 16px;
  font-weight: 700;
  line-height: 21px;
  letter-spacing: -0.01em;
  color: var(--ion-text-color);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-price {
  margin: 5px 0 0;
  font-size: 19px;
  font-weight: 700;
  line-height: 24px;
  letter-spacing: -0.02em;
  color: var(--app-primary-container);
}

.ion-palette-dark .card-price {
  color: var(--app-primary);
}

.card-price--conclu {
  color: var(--app-text-muted);
  text-decoration: line-through;
}

.ion-palette-dark .card-price--conclu {
  color: var(--app-text-muted);
}

.card-price small {
  font-size: 12px;
  font-weight: 600;
}

.location-row {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: auto;
  padding-top: 6px;
  color: var(--app-text-muted);
  font-size: 12px;
  min-width: 0;
}

.location-row ion-icon {
  font-size: 15px;
  color: var(--app-primary-container);
  flex-shrink: 0;
}

.ion-palette-dark .location-row ion-icon {
  color: var(--app-primary);
}

/* ---------- Actions ---------- */
.card-actions {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--app-border);
}

.card-actions--two {
  grid-template-columns: repeat(2, 1fr);
}

.action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 9px 6px;
  border: 0;
  border-radius: var(--app-radius-xs);
  font-family: var(--ion-font-family);
  font-size: 12px;
  font-weight: 700;
  line-height: 16px;
  transition: transform 140ms ease, opacity 140ms ease;
  min-width: 0;
}

.action:active {
  transform: scale(0.95);
}

.action ion-icon {
  font-size: 16px;
  flex-shrink: 0;
}

.action span {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.action--neutral {
  background: var(--app-surface-low);
  color: var(--ion-text-color);
}

.action--primary {
  background: var(--app-primary-soft);
  color: var(--app-primary);
}

.action--danger {
  background: var(--app-error-soft);
  color: var(--app-error-text);
}

.action--reactivate {
  background: var(--app-surface-low);
  color: var(--app-primary-container);
}

.ion-palette-dark .action--reactivate {
  color: var(--app-primary);
}

/* ---------- État vide d'un onglet ---------- */
.tab-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 44px 24px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius);
  background: var(--app-surface);
  box-shadow: var(--app-shadow);
}

.tab-empty-icon {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--app-surface-low);
  color: var(--app-primary-container);
  margin-bottom: 12px;
}

.ion-palette-dark .tab-empty-icon {
  color: var(--app-primary);
}

.tab-empty-icon ion-icon {
  font-size: 28px;
}

.tab-empty h2 {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  color: var(--ion-text-color);
}

.tab-empty p {
  margin: 6px 0 14px;
  max-width: 280px;
  font-size: 14px;
  line-height: 20px;
  color: var(--app-text-secondary);
}
</style>
