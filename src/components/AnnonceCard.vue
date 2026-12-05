<template>
  <article
    class="annonce-card"
    :class="`annonce-card--${variant}`"
    role="button"
    tabindex="0"
    :aria-label="`Voir l'annonce ${annonce.titre}`"
    @click="emit('select')"
    @keydown.enter="emit('select')"
  >
    <div class="card-media">
      <img :src="annonce.miniature || placeholder" :alt="annonce.titre" loading="lazy">
      <slot name="media-overlay" />
    </div>

    <div class="card-body">
      <div class="card-title-row">
        <h2 class="card-title">{{ annonce.titre }}</h2>
        <span v-if="date" class="card-date">{{ date }}</span>
      </div>

      <div class="card-category-row">
        <span class="card-category">{{ categorie || 'Annonce' }}</span>
        <span
          v-if="typeTransaction"
          class="transaction-badge"
          :class="typeTransaction === 'vente' ? 'badge-sale' : 'badge-rent'"
        >
          {{ TYPES_TRANSACTION[typeTransaction].libelle }}
        </span>
      </div>

      <p class="card-price">
        {{ formaterPrix(annonce.prix) }}<small v-if="annonce.periodicite">/{{ annonce.periodicite }}</small>
      </p>

      <p class="card-location">
        <ion-icon :icon="locationOutline" aria-hidden="true" />
        <span>{{ villeNom }}</span>
      </p>

      <slot name="actions" />
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { IonIcon } from '@ionic/vue'
import { locationOutline } from 'ionicons/icons'
import type { Annonce } from '@/types/annonce'
import type { Favori } from '@/types/favori'
import type { AvecId } from '@/types/common'
import { TYPES_TRANSACTION } from '@/constants/typesTransaction'
import { formaterDateRelative, formaterPrix } from '@/services/annonces'
import { useCategories } from '@/composables/useCategories'
import { nomLocaliteAffiche } from '@/utils/localisation'
import placeholder from '@/assets/images/placeholder-annonce.svg'

type DonneesAnnonce = AvecId<Annonce> | AvecId<Favori>

const props = withDefaults(defineProps<{
  annonce: DonneesAnnonce
  variant?: 'grid' | 'featured' | 'managed'
}>(), {
  variant: 'grid',
})

const emit = defineEmits<{ select: [] }>()
const { nomCategorie } = useCategories()

const categorie = computed(() => nomCategorie(props.annonce.categorieId))
const typeTransaction = computed(() => props.annonce.typeTransaction)
const villeNom = computed(() => {
  const nom = 'localisation' in props.annonce
    ? props.annonce.localisation.villeNom
    : props.annonce.villeNom
  return nomLocaliteAffiche(nom)
})
const date = computed(() => 'publieLe' in props.annonce
  ? formaterDateRelative(props.annonce.publieLe)
  : '')
</script>

<style scoped>
.annonce-card {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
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
  transform: scale(0.995);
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
}

.card-media::after {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.18) 0%, transparent 34%, transparent 76%, rgba(0, 0, 0, 0.14) 100%);
  content: '';
  pointer-events: none;
}

.card-title-row,
.card-category-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  min-width: 0;
}

.card-title-row {
  justify-content: space-between;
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
  line-height: 1.3;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.card-date,
.card-category {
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

.card-category-row {
  align-items: center;
  gap: 6px;
}

.card-category {
  flex: 1;
  min-width: 0;
}

.transaction-badge {
  flex: 0 0 auto;
  padding: 5px 9px;
  border-radius: var(--app-radius-pill);
  font-size: 10px;
  font-weight: 800;
  line-height: 1;
}

.card-price {
  display: flex;
  align-items: baseline;
  gap: 2px;
  margin: 0;
  color: var(--app-primary);
  font-size: 16px;
  font-weight: 800;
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
  margin: 0;
  color: var(--app-text-secondary);
  font-size: 11px;
  font-weight: 500;
}

.card-location ion-icon {
  flex: 0 0 auto;
  color: var(--app-text-muted);
  font-size: 13px;
}

.card-location span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
  padding: 12px;
}

.annonce-card--grid .card-title {
  font-size: 14px;
}

.annonce-card--featured .card-media {
  aspect-ratio: 16 / 10;
}

.annonce-card--featured .card-body {
  gap: 7px;
  padding: 14px;
}

.annonce-card--featured .card-title {
  font-size: 17px;
}

.annonce-card--featured .card-price {
  font-size: 21px;
}

.annonce-card--managed .card-media {
  aspect-ratio: 16 / 9;
  border-radius: var(--app-radius-md);
}

.annonce-card--managed {
  gap: 14px;
  padding: 14px;
  box-sizing: border-box;
}

.annonce-card--managed .card-body {
  gap: 8px;
  padding: 0 2px 2px;
}

.ion-palette-dark .card-price {
  color: #b6c4ff;
}
</style>