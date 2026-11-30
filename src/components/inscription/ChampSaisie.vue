<template>
  <div class="champ">
    <div class="en-tete">
      <label :for="id">{{ label }}</label>
      <slot name="info">
        <span v-if="info">{{ info }}</span>
      </slot>
    </div>

    <div
      class="controle"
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
      <input
        :id="id"
        :value="modelValue"
        :type="type"
        :placeholder="placeholder"
        :autocomplete="autocomplete"
        :autocapitalize="autocapitalize"
        :inputmode="inputmode"
        :maxlength="maxlength"
        :required="required"
        :aria-invalid="Boolean(erreur)"
        :aria-describedby="erreur ? erreurId : undefined"
        @input="mettreAJour"
        @blur="$emit('blur')"
      >
      <ion-icon
        v-if="iconeFin"
        :icon="iconeFin"
        class="icone icone-fin"
        aria-hidden="true"
      />
      <slot name="action" />
    </div>
    <p
      v-if="erreur"
      :id="erreurId"
      class="erreur"
      role="alert"
    >
      {{ erreur }}
    </p>
    <slot name="aide" />
  </div>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue'
import { computed } from 'vue'

type TypeSaisie = 'text' | 'email' | 'password' | 'tel'

const props = withDefaults(
  defineProps<{
    id: string
    label: string
    modelValue: string
    info?: string
    placeholder?: string
    type?: TypeSaisie
    icone?: string
    iconeFin?: string
    prefixe?: string
    erreur?: string | null
    autocomplete?: 'name' | 'email' | 'tel' | 'username' | 'new-password' | 'current-password'
    autocapitalize?: 'none' | 'off' | 'on'
    inputmode?: 'text' | 'email' | 'tel' | 'numeric'
    maxlength?: number
    required?: boolean
  }>(),
  {
    info: undefined,
    placeholder: '',
    type: 'text',
    icone: undefined,
    iconeFin: undefined,
    prefixe: undefined,
    erreur: null,
    autocomplete: undefined,
    autocapitalize: undefined,
    inputmode: undefined,
    maxlength: undefined,
    required: false,
  },
)

const emit = defineEmits<{ 'update:modelValue': [value: string]; blur: [] }>()
const erreurId = computed(() => `${props.id}-erreur`)

function mettreAJour(evenement: Event): void {
  const cible = evenement.target
  if (cible instanceof HTMLInputElement) emit('update:modelValue', cible.value)
}
</script>

<style scoped src="./champSaisie.css"></style>
