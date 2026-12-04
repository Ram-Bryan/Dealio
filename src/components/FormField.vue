<template>
  <div class="form-field">
    <label :for="id">
      {{ label }}
      <span v-if="required" aria-hidden="true">*</span>
    </label>
    <div class="input-wrap" :class="{ 'has-error': Boolean(error), 'has-icon': Boolean(icone), 'has-toggle': passwordToggle }">
      <ion-icon v-if="icone" :icon="icone" class="field-icon" aria-hidden="true" />
      <ion-input
        :id="id"
        :value="modelValue"
        :type="typeReel"
        :placeholder="placeholder"
        :disabled="disabled"
        @ion-input="$emit('update:modelValue', String($event.target.value ?? ''))"
        @ion-blur="$emit('blur')"
      />
      <button v-if="passwordToggle" type="button" class="eye-button" :aria-label="visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'" @click="visible=!visible">
        <ion-icon :icon="visible ? eyeOffOutline : eyeOutline" />
      </button>
    </div>
    <p v-if="error" class="field-error">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { IonInput, IonIcon } from '@ionic/vue'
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
  icone?: string
}>(), { type: 'text', placeholder: '', required: false, disabled: false, error: '', passwordToggle: false, icone: '' })

defineEmits<{ 'update:modelValue': [value: string]; blur: [] }>()
const visible = ref(false)
const typeReel = computed(() => props.passwordToggle && props.type === 'password' ? (visible.value ? 'text' : 'password') : props.type)
</script>

<style scoped>
.form-field { display: grid; gap: 7px; margin-bottom: 14px; }

label {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.01em;
  color: var(--ion-text-color);
}

.input-wrap {
  position: relative;
  display: flex;
  align-items: center;
  border: 1.5px solid var(--app-field-border);
  border-radius: var(--app-radius-sm);
  background: var(--app-field-background);
  box-sizing: border-box;
  min-height: 52px;
}

@media (hover: hover) {
  .input-wrap:not(.has-error):hover { background: var(--app-field-background-hover); border-color: var(--app-field-border-hover); }
}

.input-wrap:focus-within {
  background: var(--app-surface);
  border-color: var(--ion-color-primary);
  box-shadow: var(--app-field-focus-shadow);
}

.input-wrap.has-error { border-color: var(--ion-color-danger); background: var(--app-error-soft); }

.field-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 20px;
  color: var(--app-text-muted);
  pointer-events: none;
  z-index: 2;
}

.input-wrap.has-icon ion-input { --padding-start: 44px; }

ion-input {
  --background: transparent;
  --border-width: 0;
  --highlight-height: 0;
  --padding-start: 14px;
  --padding-end: 14px;
  min-height: 50px;
  font-size: 16px;
}

.input-wrap.has-toggle ion-input { --padding-end: 46px; }

.eye-button {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 2;
  width: 38px;
  height: 38px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--app-text-muted);
  display: grid;
  place-items: center;
}

.eye-button ion-icon { font-size: 20px; }
.field-error { color: var(--ion-color-danger); font-size: 12px; margin: 0; }
</style>
