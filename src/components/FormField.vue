<template>
  <div
    class="field"
    :class="{
      'field--focused': focused,
      'field--filled': hasValue,
      'field--error': Boolean(error),
      'field--disabled': disabled,
    }"
  >
    <div class="field__box">
      <label :for="id" class="field__label">
        {{ label }}
        <span v-if="required" class="field__required" aria-hidden="true">*</span>
      </label>

      <div class="field__row">
        <ion-icon
          v-if="leadingIcon"
          :icon="leadingIcon"
          class="field__leading-icon"
          aria-hidden="true"
        />

        <ion-input
          :id="id"
          :value="modelValue"
          :type="typeReel"
          :placeholder="focused ? placeholder : ' '"
          :disabled="disabled"
          :aria-invalid="Boolean(error)"
          :aria-describedby="error ? `${id}-error` : undefined"
          class="field__input"
          @ion-input="onInput"
          @ion-focus="focused = true"
          @ion-blur="onBlur"
        />

        <button
          v-if="passwordToggle"
          type="button"
          class="field__trailing"
          :aria-label="visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
          @click="visible = !visible"
        >
          <ion-icon :icon="visible ? eyeOffOutline : eyeOutline" />
        </button>
      </div>
    </div>

    <p
      v-if="error"
      :id="`${id}-error`"
      class="field__error"
      role="alert"
    >
      <ion-icon :icon="alertCircleOutline" aria-hidden="true" />
      {{ error }}
    </p>

    <p v-else-if="hint" class="field__hint">{{ hint }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { IonInput, IonIcon } from '@ionic/vue'
import {
  eyeOutline,
  eyeOffOutline,
  alertCircleOutline,
} from 'ionicons/icons'
import type { Component } from 'vue'

const props = withDefaults(
  defineProps<{
    id: string
    label: string
    modelValue: string
    type?: 'text' | 'email' | 'password' | 'tel' | 'number'
    placeholder?: string
    required?: boolean
    disabled?: boolean
    error?: string
    hint?: string
    passwordToggle?: boolean
    leadingIcon?: Component | string
  }>(),
  {
    type: 'text',
    placeholder: '',
    required: false,
    disabled: false,
    error: '',
    hint: '',
    passwordToggle: false,
    leadingIcon: undefined,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  blur: []
}>()

const focused = ref(false)
const visible = ref(false)

const hasValue = computed(() => Boolean(props.modelValue) && props.modelValue.length > 0)

const typeReel = computed(() => {
  if (props.passwordToggle && props.type === 'password') {
    return visible.value ? 'text' : 'password'
  }
  return props.type
})

function onInput(event: Event) {
  const target = event.target as HTMLIonInputElement
  emit('update:modelValue', String(target.value ?? ''))
}

function onBlur() {
  focused.value = false
  emit('blur')
}
</script>

<style scoped>
.field {
  display: grid;
  gap: 6px;
  margin-bottom: 16px;
}

/* ═════════ BOX ═════════ */
.field__box {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 56px;
  padding: 0 16px;
  border: 1.5px solid var(--app-field-border);
  border-radius: var(--app-radius-sm);
  background: var(--app-field-background);
  transition:
    border-color var(--duration-short) var(--ease-standard),
    background-color var(--duration-short) var(--ease-standard),
    box-shadow var(--duration-short) var(--ease-standard);
}

@media (hover: hover) {
  .field:not(.field--error):not(.field--disabled) .field__box:hover {
    background: var(--app-field-background-hover);
    border-color: var(--app-field-border-hover);
  }
}

.field--focused .field__box {
  border-color: var(--md-primary);
  border-width: 2px;
  background: var(--app-field-background-hover);
  box-shadow: var(--app-field-focus-shadow);
  padding: 0 15px;
}

.field--error .field__box {
  border-color: var(--md-error);
}
.field--error.field--focused .field__box {
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--md-error) 14%, transparent);
}

.field--disabled .field__box {
  opacity: 0.55;
  cursor: not-allowed;
}

/* ═════════ LABEL FLOTTANT ═════════ */
.field__label {
  position: absolute;
  top: 50%;
  left: 16px;
  transform: translateY(-50%);
  padding: 0 4px;
  background: var(--app-field-background);
  color: var(--app-text-secondary);
  font: var(--typescale-body-md);
  pointer-events: none;
  transition:
    top var(--duration-short) var(--ease-emphasized),
    left var(--duration-short) var(--ease-emphasized),
    font var(--duration-short) var(--ease-emphasized),
    color var(--duration-short) var(--ease-standard),
    background-color var(--duration-short) var(--ease-standard);
}

.field--filled .field__label,
.field--focused .field__label {
  top: 0;
  left: 12px;
  font: var(--typescale-label-md);
  color: var(--app-text-secondary);
  background: var(--app-field-background-hover);
}

.field--focused .field__label {
  color: var(--md-primary);
}

.field--error .field__label {
  color: var(--md-error);
}

.field__required {
  color: var(--md-error);
  margin-left: 2px;
}

/* ═════════ ICÔNES ═════════ */
.field__leading-icon {
  font-size: 20px;
  color: var(--app-text-secondary);
  margin-right: 12px;
  flex-shrink: 0;
  transition: color var(--duration-short) var(--ease-standard);
}
.field--focused .field__leading-icon {
  color: var(--md-primary);
}
.field--error .field__leading-icon {
  color: var(--md-error);
}

.field__trailing {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  margin-left: 8px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--app-text-secondary);
  cursor: pointer;
  flex-shrink: 0;
  transition:
    background var(--duration-short) var(--ease-standard),
    color var(--duration-short) var(--ease-standard);
}
.field__trailing:hover { background: var(--app-surface-muted); color: var(--app-text); }
.field__trailing ion-icon { font-size: 20px; }

/* ═════════ INPUT ═════════ */
.field__row {
  display: flex;
  align-items: center;
  width: 100%;
  min-height: 52px;
}

.field__input {
  flex: 1;
  min-width: 0;
  --background: transparent;
  --border-width: 0;
  --highlight-height: 0;
  --padding-start: 0;
  --padding-end: 0;
  --padding-top: 20px;
  --padding-bottom: 6px;
  font: var(--typescale-body-lg);
  color: var(--app-text);
  padding-top: 20px;
}

.field__input::placeholder {
  color: transparent;
}
.field--focused .field__input::placeholder {
  color: var(--app-text-muted);
}

/* ═════════ MESSAGES ═════════ */
.field__error {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  color: var(--md-error);
  font: var(--typescale-label-md);
}
.field__error ion-icon {
  font-size: 14px;
  flex-shrink: 0;
}

.field__hint {
  margin: 0;
  color: var(--app-text-muted);
  font: var(--typescale-label-md);
  font-weight: 400;
}
</style>