<template>
  <div class="conditions">
    <label class="condition">
      <span class="case">
        <input
          id="conditionsAcceptees"
          type="checkbox"
          :checked="conditions"
          :aria-invalid="Boolean(erreur)"
          :aria-describedby="erreur ? 'erreur-conditions' : undefined"
          required
          @change="mettreAJour('conditions', $event)"
          @blur="$emit('blurConditions')"
        >
        <ion-icon
          :icon="checkmarkOutline"
          class="coche"
          aria-hidden="true"
        />
      </span>
      <span class="texte">
        J'accepte les
        <button
          type="button"
          class="lien"
          title="Conditions d'utilisation — bientôt disponibles"
        >Conditions d'Utilisation</button>
        et la protection des données (Loi n° 2014-038 Madagascar).
      </span>
    </label>
    <p
      v-if="erreur"
      id="erreur-conditions"
      class="erreur"
      role="alert"
    >
      {{ erreur }}
    </p>

    <label class="condition alerte">
      <span class="case">
        <input
          id="alertes"
          type="checkbox"
          :checked="alertes"
          @change="mettreAJour('alertes', $event)"
        >
        <ion-icon
          :icon="checkmarkOutline"
          class="coche"
          aria-hidden="true"
        />
      </span>
      <span class="texte">
        <span class="titre">
          Alertes WhatsApp &amp; SMS
          <span class="badge">Gratuit</span>
        </span>
        <span class="description">
          Soyez averti dès qu'un acheteur vous écrit ou pour les baisses de prix.
        </span>
      </span>
    </label>
  </div>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue'
import { checkmarkOutline } from 'ionicons/icons'

type Cible = 'conditions' | 'alertes'

defineProps<{ conditions: boolean; alertes: boolean; erreur?: string | null }>()
const emit = defineEmits<{
  'update:conditions': [value: boolean]
  'update:alertes': [value: boolean]
  blurConditions: []
}>()

function mettreAJour(cible: Cible, evenement: Event): void {
  const element = evenement.target
  if (!(element instanceof HTMLInputElement)) return

  if (cible === 'conditions') emit('update:conditions', element.checked)
  else emit('update:alertes', element.checked)
}
</script>

<style scoped>
.conditions { display: grid; gap: 12px; }
.condition { display: flex; align-items: flex-start; gap: 12px; cursor: pointer; }
.case { position: relative; flex-shrink: 0; width: 20px; height: 20px; margin-top: 2px; }
.case input { width: 20px; height: 20px; margin: 0; appearance: none; background: var(--app-surface); border: 1px solid var(--app-border); border-radius: 6px; box-shadow: var(--app-shadow); cursor: pointer; }
.case input:checked { background: var(--ion-color-primary); border-color: var(--ion-color-primary); }
.alerte .case input:checked { background: var(--ion-color-secondary); border-color: var(--ion-color-secondary); }
.coche { position: absolute; top: 2px; left: 2px; color: var(--app-on-primary); font-size: 16px; opacity: 0; pointer-events: none; }
input:checked + .coche { opacity: 1; }
.texte { color: var(--app-text-secondary); font-size: 12px; line-height: 1.5; }
.lien { padding: 0; color: var(--ion-color-primary); background: none; border: 0; cursor: pointer; font: inherit; font-weight: 700; }
.erreur { margin: -6px 0 0; color: var(--app-error); font-size: 12px; }
.alerte { padding: 10px; background: var(--app-surface-container-low); border-radius: var(--app-radius); }
.titre { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; color: var(--ion-text-color); font-size: 13px; font-weight: 700; }
.badge { padding: 1px 6px; color: var(--app-on-secondary-container); background: var(--app-secondary-container); border-radius: 999px; font-size: 10px; }
.description { display: block; margin-top: 2px; }
</style>
