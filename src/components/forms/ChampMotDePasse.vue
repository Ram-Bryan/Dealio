<template>
  <FormField
    :id="id"
    label="Mot de passe"
    :model-value="modelValue"
    :type="typeSaisie"
    placeholder="••••••••"
    :icone="lockClosedOutline"
    autocomplete="new-password"
    inputmode="text"
    :erreur="erreur"
    required
    @update:model-value="$emit('update:modelValue', $event)"
    @blur="$emit('blur')"
  >
    <template #action>
      <button
        type="button"
        class="bouton-visible"
        :aria-label="libelleBascule"
        :aria-pressed="visible"
        @click="visible = !visible"
      >
        <ion-icon :icon="visible ? eyeOffOutline : eyeOutline" />
      </button>
    </template>
  </FormField>
  <p class="indice">
    {{ indice }}
  </p>
  <IndicateurForce :niveau="force" />
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue'
import { eyeOffOutline, eyeOutline, lockClosedOutline } from 'ionicons/icons'
import { computed, ref } from 'vue'

import FormField from '@/components/FormField.vue'
import { MOT_DE_PASSE_LONGUEUR_MIN } from '@/constants/validation'
import IndicateurForce from './IndicateurForce.vue'
import type { ForceMotDePasse } from '@/utils/forceMotDePasse'

withDefaults(
  defineProps<{
    id?: string
    modelValue: string
    force: ForceMotDePasse
    erreur?: string | null
  }>(),
  {
    id: undefined,
    erreur: null,
  },
)

defineEmits<{ 'update:modelValue': [value: string]; blur: [] }>()

const visible = ref(false)
const typeSaisie = computed(() => (visible.value ? 'text' : 'password'))
const libelleBascule = computed(() =>
  visible.value ? 'Masquer le mot de passe' : 'Afficher le mot de passe',
)
const indice = `Min. ${String(MOT_DE_PASSE_LONGUEUR_MIN)} caractères`
</script>

<style scoped>
.indice {
  margin: -8px 0 8px;
  color: var(--app-text-secondary);
  font-size: 12px;
}

.bouton-visible {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  padding: 0;
  color: var(--app-text-secondary);
  background: transparent;
  border: 0;
  border-radius: var(--app-radius);
  cursor: pointer;
  font-size: 20px;
}

.bouton-visible:focus-visible {
  outline: 2px solid var(--ion-color-primary);
  outline-offset: 1px;
}
</style>
