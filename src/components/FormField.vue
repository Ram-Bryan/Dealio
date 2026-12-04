<template>
  <div class="form-field">
    <div class="field-label">
      <label :for="id">
        {{ label }}
        <span v-if="required" class="required" aria-hidden="true">*</span>
      </label>
      <slot name="label-action" />
    </div>
    <div class="input-wrap" :class="{ 'has-error': Boolean(error), 'input-wrap--icon': Boolean(icon) }">
      <ion-icon v-if="icon" :icon="icon" class="field-icon" aria-hidden="true" />
      <ion-input
        :id="id"
        :value="modelValue"
        :type="typeReel"
        :placeholder="placeholder"
        :disabled="disabled"
        :autocomplete="autocomplete"
        :aria-invalid="Boolean(error)"
        :aria-describedby="error ? `${id}-error` : undefined"
        :class="{ 'has-error': Boolean(error) }"
        @ion-input="$emit('update:modelValue', String($event.target.value ?? ''))"
        @ion-blur="$emit('blur')"
      />
      <button
        v-if="passwordToggle"
        type="button"
        class="eye-button"
        :aria-label="visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
        @click="visible = !visible"
      >
        <ion-icon :icon="visible ? eyeOffOutline : eyeOutline" />
      </button>
    </div>
    <p v-if="error" :id="`${id}-error`" class="field-error">{{ error }}</p>
    <slot name="hint" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { IonInput, IonIcon } from '@ionic/vue'
import type { AutocompleteTypes } from '@ionic/core'
import { eyeOutline, eyeOffOutline } from 'ionicons/icons'

const props = withDefaults(defineProps<{
  id: string
  label: string
  modelValue: string
  type?: 'text' | 'email' | 'password' | 'tel' | 'number'
  placeholder?: string
  required?: boolean
  disabled?: boolean
  error?: string
  passwordToggle?: boolean
  icon?: string
  autocomplete?: AutocompleteTypes
}>(), {
  type: 'text',
  placeholder: '',
  required: false,
  disabled: false,
  error: '',
  passwordToggle: false,
  icon: '',
  autocomplete: 'off',
})

defineEmits<{ 'update:modelValue': [value: string]; blur: [] }>()
const visible = ref(false)
const typeReel = computed(() => props.passwordToggle && props.type === 'password' ? (visible.value ? 'text' : 'password') : props.type)
</script>

<style scoped>
.form-field {
  display: grid;
  gap: 0;
  margin-bottom: 16px;
}

.required {
  color: var(--app-danger);
}

.input-wrap {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 52px;
  border: 1px solid var(--app-field-border);
  border-radius: var(--app-radius);
  background: var(--app-field-background);
  box-sizing: border-box;
}

.input-wrap:focus-within {
  border-color: var(--app-primary);
  background: var(--app-surface);
  box-shadow: var(--app-field-focus-shadow);
}

.input-wrap.has-error {
  border-color: var(--app-danger);
  background: var(--app-danger-surface);
}

.field-icon {
  flex: 0 0 auto;
  margin-left: 14px;
  color: var(--app-text-secondary);
  font-size: 19px;
  pointer-events: none;
}

ion-input {
  --background: transparent;
  --border-width: 0;
  --highlight-height: 0;
  --padding-start: 14px;
  --padding-end: 14px;
  --placeholder-color: var(--app-text-muted);
  --placeholder-opacity: 0.85;
  --color: var(--app-text);
  min-height: 50px;
  font-size: 15px;
  font-weight: 500;
}

.input-wrap--icon ion-input {
  --padding-start: 10px;
}

.input-wrap:has(.eye-button) ion-input {
  --padding-end: 48px;
}

.eye-button {
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 2;
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  padding: 0;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--app-text-secondary);
  cursor: pointer;
}

.eye-button ion-icon {
  font-size: 20px;
}
</style>
