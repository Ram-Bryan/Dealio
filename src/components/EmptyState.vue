<template>
  <div class="empty">
    <div class="empty__icon-wrap">
      <div class="empty__pulse" aria-hidden="true" />
      <div class="empty__icon">
        <ion-icon :icon="iconName" />
      </div>
    </div>

    <h2 class="empty__title">{{ titre }}</h2>

    <p v-if="description || message" class="empty__text">
      {{ description || message }}
    </p>

    <button
      v-if="actionLabel"
      type="button"
      class="empty__action"
      @click="$emit('action')"
    >
      {{ actionLabel }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue'
import { cubeOutline } from 'ionicons/icons'
import type { Component } from 'vue'

withDefaults(
  defineProps<{
    titre: string
    description?: string
    message?: string
    actionLabel?: string
    iconName?: Component | string
  }>(),
  {
    description: '',
    message: '',
    actionLabel: '',
    iconName: cubeOutline,
  },
)

defineEmits<{ action: [] }>()
</script>

<style scoped>
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  min-height: 320px;
  padding: 40px 24px;
  text-align: center;
  animation: m3-fade-up var(--duration-emphasized) var(--ease-emphasized) both;
}

/* ═════════ ICÔNE + PULSE ═════════ */
.empty__icon-wrap {
  position: relative;
  display: grid;
  place-items: center;
  width: 112px;
  height: 112px;
  margin-bottom: 8px;
}

.empty__pulse {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: var(--md-primary-container);
  opacity: 0.5;
  animation: m3-pulse-ring 2.6s cubic-bezier(0.215, 0.61, 0.355, 1) infinite;
}

.empty__icon {
  position: relative;
  display: grid;
  place-items: center;
  width: 88px;
  height: 88px;
  border-radius: 50%;
  background: var(--md-primary-container);
  color: var(--md-on-primary-container);
  box-shadow: var(--app-elevation-1);
}
.empty__icon ion-icon {
  font-size: 40px;
}

/* ═════════ TEXTE ═════════ */
.empty__title {
  margin: 0;
  font: var(--typescale-headline-sm);
  color: var(--app-text);
  letter-spacing: -0.02em;
}

.empty__text {
  max-width: 320px;
  margin: 0;
  font: var(--typescale-body-md);
  color: var(--app-text-secondary);
  line-height: 1.5;
}

/* ═════════ ACTION ═════════ */
.empty__action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 44px;
  padding: 0 22px;
  margin-top: 8px;
  border: 0;
  border-radius: var(--app-radius-pill);
  background: var(--md-primary-container);
  color: var(--md-on-primary-container);
  font: var(--typescale-label-lg);
  cursor: pointer;
  transition:
    background var(--duration-short) var(--ease-standard),
    transform var(--duration-short) var(--ease-emphasized);
  -webkit-tap-highlight-color: transparent;
}
.empty__action:hover {
  background: color-mix(in srgb, var(--md-primary-container) 88%, var(--md-on-primary-container));
}
.empty__action:active {
  transform: scale(0.96);
}
</style>