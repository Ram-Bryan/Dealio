<template>
  <button
    class="btn"
    :class="[`btn--${variant}`, `btn--${size}`]"
    :type="type"
    :disabled="disabled || loading"
    :aria-busy="loading || undefined"
    @click="onClick"
  >
    <span
      v-if="!loading"
      ref="rippleHost"
      class="btn__ripple-host"
      aria-hidden="true"
    />

    <span v-if="loading" class="btn__spinner" aria-hidden="true">
      <svg viewBox="0 0 24 24" class="btn__spinner-svg">
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" opacity="0.25" />
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="48 56" />
      </svg>
    </span>

    <template v-else>
      <ion-icon v-if="icon" :icon="icon" class="btn__icon" aria-hidden="true" />
      <span class="btn__label">{{ label }}</span>
    </template>
  </button>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { IonIcon } from '@ionic/vue'
import type { Component } from 'vue'

type Variant = 'filled' | 'tonal' | 'outlined' | 'text' | 'elevated' | 'danger'
type Size = 'sm' | 'md' | 'lg'

const props = withDefaults(
  defineProps<{
    label: string
    type?: 'button' | 'submit'
    disabled?: boolean
    loading?: boolean
    variant?: Variant
    size?: Size
    icon?: Component | string
  }>(),
  {
    type: 'button',
    disabled: false,
    loading: false,
    variant: 'filled',
    size: 'md',
    icon: undefined,
  },
)

const emit = defineEmits<{ click: [] }>()

const rippleHost = ref<HTMLElement | null>(null)

function onClick(event: MouseEvent) {
  if (props.disabled || props.loading) return
  spawnRipple(event)
  emit('click')
}

function spawnRipple(event: MouseEvent) {
  const host = rippleHost.value
  if (!host) return
  const rect = host.getBoundingClientRect()
  const size = Math.max(rect.width, rect.height) * 2
  const x = event.clientX - rect.left - size / 2
  const y = event.clientY - rect.top - size / 2

  const ripple = document.createElement('span')
  ripple.className = 'btn__ripple'
  ripple.style.width = `${size}px`
  ripple.style.height = `${size}px`
  ripple.style.left = `${x}px`
  ripple.style.top = `${y}px`
  host.appendChild(ripple)

  window.setTimeout(() => ripple.remove(), 600)
}
</script>

<style scoped>
.btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 0 20px;
  border: 1px solid transparent;
  border-radius: var(--app-radius-md);
  font-family: var(--font-family-base);
  font: var(--typescale-label-lg);
  letter-spacing: 0.01em;
  cursor: pointer;
  overflow: hidden;
  -webkit-tap-highlight-color: transparent;
  transition:
    background-color var(--duration-short) var(--ease-standard),
    color var(--duration-short) var(--ease-standard),
    border-color var(--duration-short) var(--ease-standard),
    box-shadow var(--duration-medium) var(--ease-standard),
    transform var(--duration-short) var(--ease-emphasized);
}
.btn:active:not(:disabled) { transform: scale(0.98); }
.btn:disabled { cursor: not-allowed; opacity: 0.5; }

/* ═════════ TAILLES ═════════ */
.btn--sm { height: 36px; padding: 0 16px; font: var(--typescale-label-md); }
.btn--md { height: 48px; }
.btn--lg { height: 56px; padding: 0 24px; font: var(--typescale-title-md); }

/* ═════════ VARIANTES ═════════ */

/* filled */
.btn--filled {
  background: var(--md-primary);
  color: var(--md-on-primary);
  box-shadow: var(--app-elevation-1);
}
.btn--filled:hover:not(:disabled) {
  box-shadow: var(--app-elevation-2);
  background: color-mix(in srgb, var(--md-primary) 92%, black);
}

/* elevated */
.btn--elevated {
  background: var(--md-surface-container-lowest);
  color: var(--md-primary);
  box-shadow: var(--app-elevation-2);
}
.btn--elevated:hover:not(:disabled) {
  box-shadow: var(--app-elevation-3);
  background: var(--md-surface-container-low);
}

/* tonal */
.btn--tonal {
  background: var(--md-secondary-container);
  color: var(--md-on-secondary-container);
}
.btn--tonal:hover:not(:disabled) {
  background: color-mix(in srgb, var(--md-secondary-container) 88%, var(--md-on-secondary-container));
}

/* outlined */
.btn--outlined {
  background: transparent;
  color: var(--md-primary);
  border-color: var(--md-outline-variant);
}
.btn--outlined:hover:not(:disabled) {
  background: color-mix(in srgb, var(--md-primary) 6%, transparent);
  border-color: var(--md-outline);
}

/* text */
.btn--text {
  background: transparent;
  color: var(--md-primary);
  padding: 0 12px;
}
.btn--text:hover:not(:disabled) {
  background: color-mix(in srgb, var(--md-primary) 8%, transparent);
}

/* danger */
.btn--danger {
  background: var(--md-error);
  color: var(--md-on-error);
  box-shadow: var(--app-elevation-1);
}
.btn--danger:hover:not(:disabled) {
  box-shadow: var(--app-elevation-2);
  background: color-mix(in srgb, var(--md-error) 92%, black);
}

/* ═════════ ICÔNES & LABEL ═════════ */
.btn__icon {
  font-size: 20px;
  flex-shrink: 0;
}
.btn--sm .btn__icon { font-size: 18px; }
.btn--lg .btn__icon { font-size: 22px; }

.btn__label {
  display: inline-block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ═════════ SPINNER ═════════ */
.btn__spinner {
  display: inline-flex;
  width: 20px;
  height: 20px;
  align-items: center;
  justify-content: center;
}
.btn__spinner-svg {
  width: 100%;
  height: 100%;
  animation: btnSpin 0.9s linear infinite;
}
.btn__spinner-svg circle:nth-child(2) {
  animation: btnDash 1.4s var(--ease-standard) infinite;
  transform-origin: center;
}
@keyframes btnSpin { to { transform: rotate(360deg); } }
@keyframes btnDash {
  0%   { stroke-dashoffset: 0; }
  50%  { stroke-dashoffset: -14; }
  100% { stroke-dashoffset: -48; }
}

/* ═════════ RIPPLE ═════════ */
.btn__ripple-host {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: inherit;
  pointer-events: none;
}
:deep(.btn__ripple) {
  position: absolute;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.28;
  transform: scale(0);
  animation: btnRipple 550ms var(--ease-standard) forwards;
  pointer-events: none;
}
@keyframes btnRipple {
  to {
    transform: scale(1);
    opacity: 0;
  }
}
</style>