<template>
  <div class="form-field">
    <label :for="id">
      {{ label }}
      <span v-if="required" aria-hidden="true">*</span>
    </label>
    <div class="input-wrap" :class="{ 'has-error': Boolean(error) }">
      <ion-input
        :id="id"
        :value="modelValue"
        :type="typeReel"
        :placeholder="placeholder"
        :disabled="disabled"
        :class="{ 'has-error': Boolean(error) }"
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
}>(), { type: 'text', placeholder: '', required: false, disabled: false, error: '', passwordToggle: false })

defineEmits<{ 'update:modelValue': [value: string]; blur: [] }>()
const visible = ref(false)
const typeReel = computed(() => props.passwordToggle && props.type === 'password' ? (visible.value ? 'text' : 'password') : props.type)
</script>

<style scoped>
.form-field { display: grid; gap: 7px; margin-bottom: 16px; }
label { font-size: 14px; font-weight: 700; color: #1f2937; }
.input-wrap { position: relative; border: 1.5px solid var(--app-field-border); border-radius: var(--app-radius); background: var(--app-field-background); box-sizing: border-box; }
@media (hover: hover) {
  .input-wrap:not(.has-error):hover { background: var(--app-field-background-hover); border-color: var(--app-field-border-hover); }
}
.input-wrap:focus-within { background: var(--app-field-background-hover); border-color: var(--ion-color-primary); box-shadow: var(--app-field-focus-shadow); }
.input-wrap.has-error { border-color: var(--ion-color-danger); background: #fef2f2; }
ion-input { --background: transparent; --border-width: 0; --highlight-height: 0; --padding-start: 14px; --padding-end: 46px; min-height: 52px; }
.eye-button { position: absolute; right: 8px; top: 50%; transform: translateY(-50%); z-index: 2; width: 38px; height: 38px; border: 0; border-radius: 10px; background: transparent; color: #6b7280; display: grid; place-items:center; }
.eye-button ion-icon { font-size: 20px; }
.field-error { color: var(--ion-color-danger); font-size: 12px; margin: 0; }
</style>
