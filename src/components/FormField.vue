<template>
  <div class="champ-formulaire">
    <label :for="champId">
      {{ label }}
      <span
        v-if="required"
        aria-hidden="true"
      >*</span>
    </label>
    <div
      class="zone-saisie"
      :class="{ 'avec-erreur': Boolean(erreur) }"
    >
      <span
        v-if="prefixe"
        class="prefixe"
        aria-hidden="true"
      >{{ prefixe }}</span>
      <ion-icon
        v-if="icone"
        :icon="icone"
        class="icone"
        aria-hidden="true"
      />
      <ion-input
        :id="champId"
        :value="modelValue"
        :type="type"
        :placeholder="placeholder"
        :autocomplete="autocomplete"
        :inputmode="inputmode"
        :disabled="disabled"
        :aria-invalid="Boolean(erreur)"
        :aria-describedby="erreur ? erreurId : undefined"
        @ion-input="$emit('update:modelValue', String($event.target.value ?? ''))"
        @ion-blur="$emit('blur')"
      />
      <slot name="action" />
    </div>
    <p
      v-if="erreur"
      :id="erreurId"
      class="erreur-champ"
      role="alert"
    >
      {{ erreur }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { IonIcon, IonInput } from '@ionic/vue'
import { computed, useId } from 'vue'

type AutocompleteChamp = 'name' | 'email' | 'tel' | 'new-password'
type InputModeChamp = 'text' | 'email' | 'tel' | 'numeric'

const props = withDefaults(
  defineProps<{
    id?: string
    label: string
    modelValue: string
    type?: 'text' | 'email' | 'password' | 'tel' | 'number'
    placeholder?: string
    icone?: string
    prefixe?: string
    erreur?: string
    autocomplete?: AutocompleteChamp
    inputmode?: InputModeChamp
    required?: boolean
    disabled?: boolean
  }>(),
  {
    id: undefined,
    type: 'text',
    placeholder: '',
    icone: undefined,
    prefixe: undefined,
    erreur: undefined,
    autocomplete: undefined,
    inputmode: undefined,
    required: false,
    disabled: false,
  },
)

defineEmits<{ 'update:modelValue': [value: string]; blur: [] }>()

const identifiantGenere = useId()
const champId = computed(() => props.id ?? identifiantGenere)
const erreurId = `${identifiantGenere}-erreur`
</script>

<style scoped>
.champ-formulaire {
  display: grid;
  gap: 6px;
  margin-bottom: var(--app-space);
}

label {
  font-size: 14px;
  font-weight: 600;
}

.zone-saisie {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 48px;
  padding: 0 12px;
  background: var(--app-surface);
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius);
}

.zone-saisie:focus-within {
  border-color: var(--ion-color-primary);
  outline: 2px solid var(--ion-color-primary-tint);
  outline-offset: 1px;
}

.zone-saisie.avec-erreur {
  border-color: var(--ion-color-danger);
}

ion-input {
  flex: 1;
  min-height: 48px;
  --padding-start: 0;
  --padding-end: 0;
}

.icone,
.prefixe {
  color: var(--app-text-secondary);
  font-size: 18px;
}

.erreur-champ {
  margin: 0;
  color: var(--ion-color-danger);
  font-size: 12px;
}
</style>
