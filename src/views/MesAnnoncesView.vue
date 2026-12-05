<template>
  <ion-page>
    <ion-header class="app-header">
      <ion-toolbar>
        <ion-title>Mes annonces</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="mes-content">
      <main class="mes-main">
        <SkeletonLoading v-if="chargement" variant="card" :lignes="3" />

        <EmptyState
          v-else-if="!annonces.length"
          titre="Aucune annonce"
          message="Publiez votre première annonce."
          action-label="Créer une annonce"
          @action="router.push('/publier')"
        />

        <TransitionGroup v-else name="mes-list" tag="div" class="mes-list">
          <article
            v-for="a in annonces"
            :key="a.id"
            class="mes-card"
            @click="router.push(`/annonces/${a.id}`)"
          >
            <div class="mes-card__media">
              <img :src="a.miniature || placeholder" :alt="a.titre" loading="lazy" />
              <span
                class="mes-card__badge"
                :class="`mes-card__badge--${a.statut}`"
              >
                {{ STATUTS[a.statut].libelle }}
              </span>
            </div>

            <div class="mes-card__body">
              <h3 class="mes-card__title">{{ a.titre }}</h3>

              <p class="mes-card__price">
                {{ formaterPrix(a.prix) }}
                <span v-if="a.periodicite" class="mes-card__period">
                  / {{ a.periodicite }}
                </span>
              </p>

              <div class="mes-card__actions" @click.stop>
                <button
                  type="button"
                  class="mes-action mes-action--outlined"
                  @click="router.push(`/annonces/${a.id}/modifier`)"
                >
                  Modifier
                </button>

                <button
                  v-if="a.statut === 'publie'"
                  type="button"
                  class="mes-action mes-action--primary"
                  @click="changer(a, 'conclu')"
                >
                  {{ a.typeTransaction === 'vente' ? 'Vendue' : 'Louée' }}
                </button>

                <button
                  v-if="a.statut === 'conclu'"
                  type="button"
                  class="mes-action mes-action--outlined"
                  @click="changer(a, 'publie')"
                >
                  Republier
                </button>

                <button
                  type="button"
                  class="mes-action mes-action--icon"
                  aria-label="Supprimer"
                  @click="supprimer(a)"
                >
                  <ion-icon :icon="trashOutline" />
                </button>
              </div>
            </div>
          </article>
        </TransitionGroup>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonIcon, alertController, onIonViewWillEnter,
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

onIonViewWillEnter(charger)
</script>

<style scoped>
.mes-content {
  --background: var(--md-surface);
}

.mes-main {
  padding: 20px 16px calc(120px + env(safe-area-inset-bottom));
  max-width: 720px;
  margin: 0 auto;
}

.mes-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* ═════════ CARD ═════════ */
.mes-card {
  display: grid;
  grid-template-columns: 110px 1fr;
  gap: 14px;
  padding: 12px;
  border-radius: var(--app-radius-md);
  background: var(--md-surface-container-lowest);
  box-shadow: var(--app-elevation-1);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    transform var(--duration-medium) var(--ease-emphasized),
    box-shadow var(--duration-medium) var(--ease-standard);
}

.mes-card:hover {
  transform: translateY(-1px);
  box-shadow: var(--app-elevation-2);
}
.mes-card:active {
  transform: scale(0.99);
  box-shadow: var(--app-elevation-1);
}

.mes-card__media {
  position: relative;
  width: 110px;
  height: 110px;
  border-radius: var(--app-radius-sm);
  overflow: hidden;
  background: var(--md-surface-container);
  flex-shrink: 0;
}
.mes-card__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.mes-card__badge {
  position: absolute;
  top: 6px;
  left: 6px;
  padding: 3px 8px;
  border-radius: var(--app-radius-pill);
  font: var(--typescale-label-sm);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  backdrop-filter: blur(8px);
}

.mes-card__badge--publie {
  background: var(--md-secondary-container);
  color: var(--md-on-secondary-container);
}

.mes-card__badge--conclu {
  background: var(--md-surface-container-high);
  color: var(--md-on-surface-variant);
}

.mes-card__badge--supprime {
  background: var(--md-error-container);
  color: var(--md-on-error-container);
}

/* ─── BODY ─── */
.mes-card__body {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.mes-card__title {
  margin: 0;
  font: var(--typescale-title-md);
  color: var(--md-on-surface);
  letter-spacing: -0.01em;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.3;
}

.mes-card__price {
  margin: 0;
  font: var(--typescale-title-md);
  color: var(--md-primary);
  font-weight: 700;
  letter-spacing: -0.01em;
}

.mes-card__period {
  font: var(--typescale-label-md);
  color: var(--md-on-surface-variant);
  font-weight: 500;
}

/* ═════════ ACTIONS ═════════ */
.mes-card__actions {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: auto;
  flex-wrap: wrap;
}

.mes-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 32px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: var(--app-radius-pill);
  font: var(--typescale-label-md);
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background var(--duration-short) var(--ease-standard),
    color var(--duration-short) var(--ease-standard),
    border-color var(--duration-short) var(--ease-standard),
    transform var(--duration-short) var(--ease-emphasized);
  -webkit-tap-highlight-color: transparent;
}
.mes-action:active { transform: scale(0.96); }

.mes-action--primary {
  background: var(--md-primary);
  color: var(--md-on-primary);
}

.mes-action--outlined {
  background: transparent;
  border-color: var(--md-outline-variant);
  color: var(--md-primary);
}
.mes-action--outlined:hover {
  background: var(--md-surface-container-low);
  border-color: var(--md-outline);
}

.mes-action--icon {
  width: 32px;
  padding: 0;
  background: transparent;
  color: var(--md-error);
}
.mes-action--icon:hover { background: var(--md-error-container); }
.mes-action--icon ion-icon { font-size: 18px; }

/* ═════════ RESPONSIVE ═════════ */
@media (max-width: 420px) {
  .mes-card {
    grid-template-columns: 90px 1fr;
    gap: 10px;
    padding: 10px;
  }
  .mes-card__media { width: 90px; height: 90px; }
  .mes-action { height: 30px; padding: 0 10px; font-size: 11px; }
}

/* ═════════ TRANSITION ═════════ */
.mes-list-move,
.mes-list-enter-active,
.mes-list-leave-active {
  transition:
    opacity var(--duration-medium) var(--ease-standard),
    transform var(--duration-medium) var(--ease-emphasized);
}

.mes-list-enter-from { opacity: 0; transform: translateY(-12px); }
.mes-list-leave-to { opacity: 0; transform: translateX(-24px) scale(0.96); }
.mes-list-leave-active { position: absolute; width: calc(100% - 32px); }
</style>