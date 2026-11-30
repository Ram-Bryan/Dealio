<template>
  <ChampSaisie
    :id="id"
    label="Mot de passe"
    placeholder="••••••••"
    :model-value="modelValue"
    :icone="lockClosedOutline"
    :type="typeSaisie"
    :erreur="erreur"
    :autocomplete="autocomplete"
    required
    @update:model-value="$emit('update:modelValue', $event)"
    @blur="$emit('blur')"
  >
    <template #info>
      <RouterLink
        v-if="lienOubli"
        class="oubli"
        :to="lienOubli"
      >
        Mot de passe oublié ?
      </RouterLink>
      <span v-else-if="force !== undefined">Min. 6 caractères</span>
    </template>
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
    <template #aide>
      <IndicateurForce
        v-if="force !== undefined"
        :niveau="force"
      />
    </template>
  </ChampSaisie>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue'
import { eyeOffOutline, eyeOutline, lockClosedOutline } from 'ionicons/icons'
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'

import IndicateurForce from '@/components/forms/IndicateurForce.vue'
import type { ForceMotDePasse } from '@/utils/forceMotDePasse'
import ChampSaisie from './ChampSaisie.vue'

withDefaults(
  defineProps<{
    id?: string
    modelValue: string
    force?: ForceMotDePasse
    erreur?: string | null
    autocomplete?: 'new-password' | 'current-password'
    lienOubli?: string
  }>(),
  {
    id: 'motDePasse',
    force: undefined,
    erreur: null,
    autocomplete: 'new-password',
    lienOubli: undefined,
  },
)
defineEmits<{ 'update:modelValue': [value: string]; blur: [] }>()

const visible = ref(false)
const typeSaisie = computed(() => (visible.value ? 'text' : 'password'))
const libelleBascule = computed(() =>
  visible.value ? 'Masquer le mot de passe' : 'Afficher le mot de passe',
)
</script>

<style scoped>
.bouton-visible { display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; padding: 0; color: var(--app-text-secondary); background: transparent; border: 0; border-radius: var(--app-radius-sm); cursor: pointer; font-size: 20px; }
.bouton-visible:focus-visible { outline: 2px solid var(--ion-color-primary); outline-offset: 1px; }
.oubli { color: var(--ion-color-primary); font-size: 12px; font-weight: 600; text-decoration: none; }
</style>
