<template>
  <div class="form-field">
    <label :for="id">{{ label }} <span
      v-if="required"
      aria-hidden="true"
    >*</span></label>
    <ion-input
      :id="id"
      :value="modelValue"
      :type="type"
      :placeholder="placeholder"
      :disabled="disabled"
      :class="{ 'has-error': Boolean(error) }"
      @ion-input="$emit('update:modelValue', String($event.target.value ?? ''))"
      @ion-blur="$emit('blur')"
    />
    <p
      v-if="error"
      class="field-error"
    >
      {{ error }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { IonInput } from '@ionic/vue'

withDefaults(defineProps<{
  id: string
  label: string
  modelValue: string
  type?: 'text' | 'email' | 'password' | 'tel' | 'number'
  placeholder?: string
  required?: boolean
  disabled?: boolean
  error?: string
}>(), {
  type: 'text',
  placeholder: '',
  required: false,
  disabled: false,
  error: '',
})

defineEmits<{ 'update:modelValue': [value: string]; blur: [] }>()
</script>

<style scoped>
.form-field {
  display: grid;
  gap: 6px;
  margin-bottom: 16px;
}

label {
  font-size: 14px;
  font-weight: 600;
}

ion-input {
  --background: var(--app-surface);
  --padding-start: 12px;
  --padding-end: 12px;
  min-height: 48px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius);
}

ion-input.has-error {
  border-color: var(--ion-color-danger);
}

.field-error {
  color: var(--ion-color-danger);
  font-size: 12px;
  margin: 0;
}
</style>
