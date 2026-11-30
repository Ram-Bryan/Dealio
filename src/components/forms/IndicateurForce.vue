<template>
  <div
    class="indicateur-force"
    :class="`niveau-${niveau}`"
  >
    <div
      class="barres"
      aria-hidden="true"
    >
      <span
        v-for="index in nombreBarres"
        :key="index"
        class="barre"
        :class="{ actif: index <= niveau }"
      />
    </div>
    <span class="libelle">{{ libelle }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import { LIBELLES_FORCE_MOT_DE_PASSE } from '@/constants/validation'
import type { ForceMotDePasse } from '@/utils/forceMotDePasse'

const props = defineProps<{ niveau: ForceMotDePasse }>()

const nombreBarres = LIBELLES_FORCE_MOT_DE_PASSE.length - 1
const libelle = computed(() => LIBELLES_FORCE_MOT_DE_PASSE[props.niveau])
</script>

<style scoped>
.indicateur-force {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
}

.barres {
  display: flex;
  flex: 1;
  gap: 4px;
}

.barre {
  flex: 1;
  height: 4px;
  border-radius: 999px;
  background: var(--app-border);
  transition: background 200ms ease;
}

.niveau-1 .barre.actif {
  background: var(--ion-color-danger);
}

.niveau-2 .barre.actif {
  background: var(--ion-color-warning);
}

.niveau-3 .barre.actif {
  background: var(--ion-color-success);
}

.libelle {
  min-width: 88px;
  color: var(--app-text-secondary);
  font-size: 12px;
  text-align: right;
}
</style>
