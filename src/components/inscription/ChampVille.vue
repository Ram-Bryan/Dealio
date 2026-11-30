<template>
  <!-- Le code.html de Stitch utilise un champ select natif pour la ville : ici tout passe par SelecteurFeuille. -->
  <SelecteurFeuille
    id="ville"
    label="Ville principale"
    info="Localisation"
    :model-value="modelValue"
    :options="options"
    :icone="locationOutline"
    @update:model-value="$emit('update:modelValue', $event)"
  />
</template>

<script setup lang="ts">
import { locationOutline } from 'ionicons/icons'

import { VILLES_MADAGASCAR } from '@/constants/inscription'
import SelecteurFeuille from '@/components/forms/SelecteurFeuille.vue'
import type { OptionSelecteur } from '@/types/selecteur'

defineProps<{ modelValue: string }>()
defineEmits<{ 'update:modelValue': [value: string] }>()

const options: OptionSelecteur<string>[] = VILLES_MADAGASCAR.map((ville) => ({
  valeur: ville,
  libelle: ville,
}))
</script>
