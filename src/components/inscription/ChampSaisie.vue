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
    autocomplete?: 'name' | 'email' | 'tel' | 'new-password'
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

<style scoped>
.champ { display: grid; gap: 6px; }
.en-tete { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
label { color: var(--ion-color-primary); font-size: 12px; font-weight: 600; }
.en-tete span { color: var(--app-text-secondary); font-size: 12px; }
.controle { display: flex; align-items: center; gap: 8px; min-height: 48px; padding: 0 12px; background: var(--app-surface); border: 1px solid transparent; border-radius: var(--app-radius); box-shadow: var(--app-shadow); transition: border-color 160ms, box-shadow 160ms; }
.controle:focus-within { border-color: var(--ion-color-primary); box-shadow: var(--app-shadow-md); }
.controle.avec-erreur { border-color: var(--app-error); }
input { flex: 1; min-width: 0; height: 46px; padding: 0; color: var(--ion-text-color); background: transparent; border: 0; outline: 0; font: inherit; font-size: 14px; }
input::placeholder { color: var(--app-outline); }
.icone { flex-shrink: 0; color: var(--app-text-secondary); font-size: 20px; }
.icone-fin { margin-left: auto; }
.prefixe { flex-shrink: 0; padding-right: 8px; color: var(--ion-color-primary); border-right: 1px solid var(--app-border); font-size: 14px; font-weight: 600; }
.erreur { margin: 0; color: var(--app-error); font-size: 12px; }
</style>
