<template>
  <p
    v-if="erreurGenerale"
    class="erreur-generale"
    role="alert"
  >
    {{ erreurGenerale }}
  </p>

  <form
    class="formulaire"
    novalidate
    @submit.prevent="soumettre"
  >
    <ChampSaisie
      id="nom"
      label="Nom complet ou Société"
      placeholder="Ex: Andry Rakoto"
      :model-value="champs.nom"
      :icone="idCardOutline"
      :erreur="erreurs.nom"
      autocomplete="name"
      required
      @update:model-value="modifierChamp('nom', $event)"
      @blur="validerALaSortie('nom')"
    >
      <template #info>
        <span>Visible sur vos annonces</span>
      </template>
    </ChampSaisie>

    <ChampsContact
      :telephone="champs.telephone"
      :email="champs.email"
      :erreur-telephone="erreurs.telephone"
      :erreur-email="erreurs.email"
      @update:telephone="modifierChamp('telephone', $event)"
      @update:email="modifierChamp('email', $event)"
      @blur-telephone="validerALaSortie('telephone')"
      @blur-email="validerALaSortie('email')"
    />

    <ChampVille v-model="ville" />

    <MotDePasseMaquette
      :model-value="champs.motDePasse"
      :force="forceMotDePasse"
      :erreur="erreurs.motDePasse"
      @update:model-value="modifierChamp('motDePasse', $event)"
      @blur="validerALaSortie('motDePasse')"
    />

    <ConditionsInscription
      :conditions="champs.conditionsAcceptees"
      :alertes="alertes"
      :erreur="erreurs.conditionsAcceptees"
      @update:conditions="modifierChamp('conditionsAcceptees', $event)"
      @update:alertes="alertes = $event"
      @blur-conditions="validerALaSortie('conditionsAcceptees')"
    />

    <BoutonPrincipal :loading="enCours" />
  </form>
</template>

<script setup lang="ts">
import { idCardOutline } from 'ionicons/icons'
import { ref } from 'vue'

import { useFormulaireInscription } from '@/composables/useFormulaireInscription'
import { VILLE_DEFAUT } from '@/constants/inscription'
import type { TypeCompte } from '@/types/utilisateur'
import BoutonPrincipal from '@/components/inscription/BoutonPrincipal.vue'
import ChampSaisie from '@/components/inscription/ChampSaisie.vue'
import ChampVille from '@/components/inscription/ChampVille.vue'
import ChampsContact from '@/components/inscription/ChampsContact.vue'
import ConditionsInscription from '@/components/inscription/ConditionsInscription.vue'
import MotDePasseMaquette from '@/components/inscription/MotDePasseMaquette.vue'

const props = defineProps<{ typeCompte: TypeCompte }>()

const {
  champs,
  erreurs,
  erreurGenerale,
  enCours,
  forceMotDePasse,
  modifierChamp,
  validerALaSortie,
  soumettre: soumettreInscription,
} = useFormulaireInscription()

const ville = ref<string>(VILLE_DEFAUT)
const alertes = ref(false)

async function soumettre(): Promise<void> {
  await soumettreInscription({
    typeCompte: props.typeCompte,
    ville: ville.value,
    alertesWhatsApp: alertes.value,
  })
}
</script>

<style scoped>
.erreur-generale {
  margin: 0 0 16px;
  padding: 12px;
  color: var(--app-error);
  background: var(--app-surface);
  border: 1px solid var(--app-error);
  border-radius: var(--app-radius);
  font-size: 13px;
}
.formulaire {
  display: grid;
  gap: 20px;
}
</style>
