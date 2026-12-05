<template>
  <div
    class="skeleton"
    :class="`skeleton--${variant}`"
    aria-label="Chargement"
    aria-busy="true"
    role="status"
  >
    <!-- TEXT (défaut) : barres horizontales -->
    <template v-if="variant === 'text'">
      <div
        v-for="n in lignes"
        :key="n"
        class="skeleton__bar"
        :style="{ width: n === lignes ? '72%' : '100%' }"
      />
    </template>

    <!-- LIST : avatar + 2 lignes, répété -->
    <template v-else-if="variant === 'list'">
      <div v-for="n in lignes" :key="n" class="skeleton__row">
        <div class="skeleton__avatar" />
        <div class="skeleton__row-body">
          <div class="skeleton__bar" style="width: 68%; height: 14px" />
          <div class="skeleton__bar" style="width: 42%; height: 12px" />
        </div>
      </div>
    </template>

    <!-- CARD : image + titre + prix + meta -->
    <template v-else-if="variant === 'card'">
      <div v-for="n in lignes" :key="n" class="skeleton__card">
        <div class="skeleton__image" />
        <div class="skeleton__card-body">
          <div class="skeleton__bar" style="width: 40%; height: 11px" />
          <div class="skeleton__bar" style="width: 88%; height: 16px" />
          <div class="skeleton__bar" style="width: 55%; height: 18px" />
          <div class="skeleton__bar" style="width: 35%; height: 11px" />
        </div>
      </div>
    </template>

    <!-- DETAIL : hero + titre + prix + paragraphes -->
    <template v-else-if="variant === 'detail'">
      <div class="skeleton__hero" />
      <div class="skeleton__detail-body">
        <div class="skeleton__bar" style="width: 36%; height: 22px" />
        <div class="skeleton__bar" style="width: 80%; height: 20px" />
        <div class="skeleton__bar" style="width: 56%; height: 16px" />
        <div class="skeleton__bar" style="width: 100%; height: 14px; margin-top: 8px" />
        <div class="skeleton__bar" style="width: 92%; height: 14px" />
        <div class="skeleton__bar" style="width: 76%; height: 14px" />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
type Variant = 'text' | 'list' | 'card' | 'detail'

withDefaults(
  defineProps<{
    lignes?: number
    variant?: Variant
  }>(),
  {
    lignes: 3,
    variant: 'text',
  },
)
</script>

<style scoped>
.skeleton {
  width: 100%;
  display: grid;
  gap: 12px;
  animation: m3-fade-in var(--duration-medium) var(--ease-standard) both;
}

/* ═════════ ÉLÉMENTS DE BASE ═════════ */
.skeleton__bar,
.skeleton__avatar,
.skeleton__image,
.skeleton__hero,
.skeleton__card {
  background: linear-gradient(
    90deg,
    var(--md-surface-container) 0%,
    var(--md-surface-container-high) 50%,
    var(--md-surface-container) 100%
  );
  background-size: 200% 100%;
  animation: m3-shimmer 1.6s ease-in-out infinite;
  border-radius: var(--app-radius-sm);
}

.skeleton__bar {
  height: 14px;
}

/* ═════════ LIST ═════════ */
.skeleton__row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: var(--app-radius-md);
  background: var(--app-surface);
}
.skeleton__avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  flex-shrink: 0;
}
.skeleton__row-body {
  flex: 1;
  display: grid;
  gap: 8px;
}

/* ═════════ CARD ═════════ */
.skeleton__card {
  padding: 0;
  overflow: hidden;
  border-radius: var(--app-radius-md);
  background: var(--app-surface);
  animation: none;
}
.skeleton__card .skeleton__image {
  width: 100%;
  aspect-ratio: 16 / 10;
  border-radius: 0;
}
.skeleton__card-body {
  display: grid;
  gap: 8px;
  padding: 14px;
}

/* ═════════ DETAIL ═════════ */
.skeleton__hero {
  width: 100%;
  aspect-ratio: 4 / 3;
  border-radius: 0;
}
.skeleton__detail-body {
  display: grid;
  gap: 10px;
  padding: 20px 16px;
}

/* ═════════ RESPECT reduced-motion ═════════ */
@media (prefers-reduced-motion: reduce) {
  .skeleton__bar,
  .skeleton__avatar,
  .skeleton__image,
  .skeleton__hero,
  .skeleton__card {
    animation: none;
    background: var(--md-surface-container);
  }
}
</style>