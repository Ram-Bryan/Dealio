<template>
  <p
    v-if="erreurGenerale"
    class="erreur-generale"
    role="alert"
  >
    {{ erreurGenerale }}
  </p>

  <form
    novalidate
    @submit.prevent="soumettre"
  >
    <FormField
      v-for="champ in CHAMPS_TEXTE"
      :id="champ.id"
      :key="champ.id"
      :model-value="champs[champ.id]"
      :label="champ.label"
      :type="champ.type"
      :autocomplete="champ.autocomplete"
      :inputmode="champ.inputmode"
      :icone="champ.icone"
      :prefixe="champ.prefixe"
      :erreur="erreurs[champ.id]"
      required
      @update:model-value="definirValeur(champ.id, $event)"
      @blur="validerALaSortie(champ.id)"
    />

    <ChampMotDePasse
      id="motDePasse"
      :model-value="champs.motDePasse"
      :force="forceMotDePasse"
      :erreur="erreurs.motDePasse"
      @update:model-value="modifierChamp('motDePasse', $event)"
      @blur="validerALaSortie('motDePasse')"
    />

    <div class="conditions">
      <input
        id="conditionsAcceptees"
        type="checkbox"
        :checked="champs.conditionsAcceptees"
        :aria-invalid="Boolean(erreurs.conditionsAcceptees)"
        :aria-describedby="erreurs.conditionsAcceptees ? 'erreur-conditions' : undefined"
        @change="changerConditions"
        @blur="validerALaSortie('conditionsAcceptees')"
      >
      <label for="conditionsAcceptees">J’accepte les conditions d’utilisation.</label>
    </div>
    <p
      v-if="erreurs.conditionsAcceptees"
      id="erreur-conditions"
      class="erreur-champ"
      role="alert"
    >
      {{ erreurs.conditionsAcceptees }}
    </p>
    <PrimaryButton
      label="Créer mon compte"
      type="submit"
      :loading="enCours"
    />
  </form>
</template>
<script setup lang="ts">
import { callOutline, mailOutline, personOutline } from 'ionicons/icons'
import FormField from '@/components/FormField.vue'
import PrimaryButton from '@/components/PrimaryButton.vue'
import { useFormulaireInscription } from '@/composables/useFormulaireInscription'
import ChampMotDePasse from './ChampMotDePasse.vue'

type IdChampTexte = 'nom' | 'email' | 'telephone'

interface ChampTexte {
  id: IdChampTexte
  label: string
  type?: 'text' | 'email' | 'tel'
  autocomplete: 'name' | 'email' | 'tel'
  inputmode: 'text' | 'email' | 'tel'
  icone: string
  prefixe?: string
}

const CHAMPS_TEXTE: ChampTexte[] = [
  { id: 'nom', label: 'Nom complet', autocomplete: 'name', inputmode: 'text', icone: personOutline },
  { id: 'email', label: 'Adresse email', type: 'email', autocomplete: 'email', inputmode: 'email', icone: mailOutline },
  { id: 'telephone', label: 'Numéro de téléphone', type: 'tel', autocomplete: 'tel', inputmode: 'tel', icone: callOutline, prefixe: '+261' },
]

const {
  champs,
  erreurs,
  erreurGenerale,
  enCours,
  forceMotDePasse,
  modifierChamp,
  validerALaSortie,
  soumettre,
} = useFormulaireInscription()

function definirValeur(champ: IdChampTexte, valeur: string): void {
  modifierChamp(champ, valeur)
}

function changerConditions(evenement: Event): void {
  const cible = evenement.target
  if (cible instanceof HTMLInputElement) {
    modifierChamp('conditionsAcceptees', cible.checked)
  }
}
</script>

<style scoped>
.erreur-generale { padding: 12px; color: var(--ion-color-danger); background: var(--app-surface); border: 1px solid var(--ion-color-danger); border-radius: var(--app-radius); }
.conditions { display: flex; align-items: flex-start; gap: 10px; color: var(--app-text-secondary); font-size: 14px; }
.conditions input { width: 20px; height: 20px; margin: 0; accent-color: var(--ion-color-primary); }
.erreur-champ { margin: 6px 0 0; color: var(--ion-color-danger); font-size: 12px; }
</style>
