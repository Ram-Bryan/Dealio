<template>
  <article
    class="annonce-card"
    :class="{ 'annonce-card--featured': featured }"
    role="button"
    tabindex="0"
    :aria-label="`Voir l'annonce ${annonce.titre}`"
    @click="ouvrir"
    @keydown.enter="ouvrir"
  >
    <div class="card-media">
      <img
        :src="annonce.miniature || placeholder"
        :alt="annonce.titre"
        loading="lazy"
      >
      <span
        class="type-badge"
        :class="annonce.typeTransaction === 'vente' ? 'badge-sale' : 'badge-rent'"
      >
        {{ TYPES_TRANSACTION[annonce.typeTransaction].libelle }}
      </span>
      <div class="favorite-slot">
        <BoutonFavori
          :annonce-id="annonce.id"
          :titre="annonce.titre"
          :prix="annonce.prix"
          :periodicite="annonce.periodicite"
          :ville-nom="annonce.localisation.villeNom"
          :miniature="annonce.miniature"
          :type-transaction="annonce.typeTransaction"
          :categorie-id="annonce.categorieId"
        />
      </div>
    </div>

    <div class="card-body">
      <div class="card-title-row">
        <h3 class="card-title">
          {{ annonce.titre }}
        </h3>
        <span
          v-if="date"
          class="card-date"
        >{{ date }}</span>
      </div>

      <span
        v-if="categorie"
        class="card-category"
      >{{ categorie }}</span>

      <p class="card-price">
        <span>{{ formaterPrix(annonce.prix) }}</span>
        <small v-if="annonce.periodicite">/{{ annonce.periodicite }}</small>
      </p>

      <p class="card-location">
        <ion-icon
          :icon="locationOutline"
          aria-hidden="true"
        />
        <span>{{ nomLocalite }}</span>
      </p>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { IonIcon } from '@ionic/vue'
import { locationOutline } from 'ionicons/icons'
import BoutonFavori from '@/components/BoutonFavori.vue'
import placeholder from '@/assets/images/placeholder-annonce.svg'
import { TYPES_TRANSACTION } from '@/constants/typesTransaction'
import { formaterDateRelative, formaterPrix } from '@/services/annonces'
import { useCategories } from '@/composables/useCategories'
import { nomLocaliteAffiche } from '@/utils/localisation'
import type { Annonce } from '@/types/annonce'
import type { AvecId } from '@/types/common'

const props = withDefaults(defineProps<{ annonce: AvecId<Annonce>; featured?: boolean }>(), {
  featured: false,
})

const router = useRouter()
const { nomCategorie } = useCategories()

const categorie = computed(() => {
  const nom = nomCategorie(props.annonce.categorieId)
  return nom
})

const date = computed(() => formaterDateRelative(props.annonce.publieLe))
const nomLocalite = computed(() => nomLocaliteAffiche(props.annonce.localisation.villeNom))

function ouvrir(): void {
  void router.push(`/annonces/${props.annonce.id}`)
}
</script>

<style scoped>
.annonce-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-lg);
  background: var(--app-surface);
  box-shadow: var(--app-shadow-card);
  cursor: pointer;
  transition: transform 160ms ease, box-shadow 160ms ease;
  -webkit-tap-highlight-color: transparent;
}

.annonce-card:active {
  transform: scale(0.985);
}

.annonce-card:focus-visible {
  outline: 3px solid var(--app-primary);
  outline-offset: 2px;
}

.card-media {
  position: relative;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: var(--app-field-background);
}

.card-media img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 300ms ease;
}

.annonce-card:hover .card-media img {
  transform: scale(1.03);
}

.card-media::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.18) 0%, transparent 34%, transparent 76%, rgba(0, 0, 0, 0.14) 100%);
  pointer-events: none;
}

.type-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 2;
  padding: 5px 10px;
  border-radius: var(--app-radius-pill);
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.1);
}

.favorite-slot {
  position: absolute;
  top: 9px;
  right: 9px;
  z-index: 2;
}

.card-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 5px;
  padding: 12px;
}

.card-title-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  min-width: 0;
}

.card-category,
.card-date {
  overflow: hidden;
  color: var(--app-text-secondary);
  font-size: 11px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card-date {
  flex: 0 0 auto;
  margin-left: auto;
  color: var(--app-text-muted);
}

.card-title {
  display: -webkit-box;
  flex: 1;
  min-width: 0;
  margin: 0;
  overflow: hidden;
  color: var(--app-text);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: -0.01em;
  line-height: 1.3;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.card-category {
  margin-bottom: 6px;
}

.card-price {
  display: flex;
  align-items: baseline;
  gap: 2px;
  margin: 0;
  color: var(--app-primary);
  font-size: 16px;
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.2;
  white-space: nowrap;
}

.card-price small {
  color: var(--app-text-muted);
  font-size: 11px;
  font-weight: 600;
}

.card-location {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  margin: 1px 0 0;
  color: var(--app-text-secondary);
  font-size: 11px;
  font-weight: 500;
}

.card-location ion-icon {
  flex: 0 0 auto;
  font-size: 13px;
}

.card-location span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Carte mise en avant */
.annonce-card--featured .card-body {
  gap: 7px;
  padding: 14px;
}

.annonce-card--featured .card-title {
  font-size: 18px;
  line-height: 1.28;
}

.annonce-card--featured .card-price {
  font-size: 21px;
}

.annonce-card--featured .card-category,
.annonce-card--featured .card-date {
  font-size: 12px;
}

.annonce-card--featured .card-location {
  font-size: 12px;
}

.ion-palette-dark .card-price {
  color: #b6c4ff;
}
</style>
