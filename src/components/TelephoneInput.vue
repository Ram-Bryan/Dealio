<template>
  <div class="telephone-field">
    <label>{{ label }}</label>
    <div class="phone-row" :class="{ 'has-error': Boolean(error) }">
      <button type="button" class="country-trigger" aria-label="Choisir le pays" @click="ouvrirPays">
        <span class="flag">{{ paysSelectionne.drapeau }}</span>
        <span>{{ paysSelectionne.indicatif }}</span>
        <ion-icon :icon="chevronDownOutline" />
      </button>
      <ion-input
        :value="modelValue"
        type="tel"
        inputmode="tel"
        :placeholder="paysSelectionne.exemple"
        @ion-input="$emit('update:modelValue', String($event.detail.value ?? ''))"
        @ion-blur="$emit('blur')"
      />
    </div>
    <p v-if="error" class="field-error">{{ error }}</p>

    <ion-modal :is-open="modalOuvert" @did-dismiss="modalOuvert=false">
      <ion-header>
        <ion-toolbar>
          <ion-title>Choisir un pays</ion-title>
          <ion-buttons slot="end">
            <ion-button @click="modalOuvert=false">Fermer</ion-button>
          </ion-buttons>
        </ion-toolbar>
      </ion-header>
      <ion-content>
        <ion-searchbar v-model="recherche" placeholder="Rechercher un pays" />
        <ion-list>
          <ion-item
            v-for="pays in paysFiltres"
            :key="pays.code"
            button
            @click="choisirPays(pays)
          "
          >
            <span class="flag large">{{ pays.drapeau }}</span>
            <ion-label>
              <h3>{{ pays.nom }}</h3>
              <p>{{ pays.indicatif }}</p>
            </ion-label>
          </ion-item>
        </ion-list>
      </ion-content>
    </ion-modal>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { getCountries, getCountryCallingCode } from 'libphonenumber-js'
import { IonModal, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonSearchbar, IonList, IonItem, IonLabel, IonIcon, IonInput } from '@ionic/vue'
import { chevronDownOutline } from 'ionicons/icons'

interface Pays { code: string; nom: string; indicatif: string; drapeau: string; exemple: string }

const props = withDefaults(defineProps<{ modelValue: string; indicatif: string; label?: string; error?: string }>(), {
  label: 'Téléphone', indicatif: 'MG', error: '',
})
const emit = defineEmits<{ 'update:modelValue': [value: string]; 'update:indicatif': [value: string]; blur: [] }>()

const drapeau = (code: string) => [...code].map((lettre) => String.fromCodePoint(127397 + lettre.charCodeAt(0))).join('')
const nomsPays = new Intl.DisplayNames(['fr'], { type: 'region' })
const paysListe = getCountries().map((code) => ({
  code,
  nom: nomsPays.of(code) || code,
  indicatif: `+${getCountryCallingCode(code)}`,
  drapeau: drapeau(code),
  exemple: code === 'MG' ? '34 00 000 00' : 'Numéro local',
})) as Pays[]

const paysSelectionne = computed(() => paysListe.find((pays) => pays.code === props.indicatif) || paysListe.find((pays) => pays.code === 'MG') || paysListe[0])
const modalOuvert = ref(false)
const recherche = ref('')
const paysFiltres = computed(() => {
  const terme = recherche.value.toLocaleLowerCase()
  return paysListe.filter((pays) => !terme || pays.nom.toLocaleLowerCase().includes(terme) || pays.indicatif.includes(terme))
})

function ouvrirPays() { modalOuvert.value = true }
function choisirPays(pays: Pays) {
  emit('update:indicatif', pays.code)
  modalOuvert.value = false
}
</script>

<style scoped>
.telephone-field { display: grid; gap: 7px; margin-bottom: 16px; }
label { font-size: 14px; font-weight: 700; color: #1f2937; }
.phone-row { display: grid; grid-template-columns: auto 1fr; align-items: center; min-height: 52px; border: 1.5px solid #e5e7eb; border-radius: 14px; background: white; transition: .2s ease; }
.phone-row:focus-within { border-color: var(--ion-color-primary); box-shadow: 0 0 0 4px rgba(15,118,110,.08); }
.phone-row.has-error { border-color: var(--ion-color-danger); }
.country-trigger { height: 52px; display: flex; align-items: center; gap: 7px; border: 0; border-right: 1px solid #eef0f3; background: transparent; padding: 0 10px; color: #111827; font-weight: 700; }
.country-trigger ion-icon { font-size: 16px; color: #9ca3af; }
.flag { font-size: 21px; line-height: 1; }.flag.large { margin-right: 12px; font-size: 25px; }
ion-input { --padding-start: 12px; --padding-end: 12px; --background: transparent; }
.field-error { color: var(--ion-color-danger); font-size: 12px; margin: 0; }
</style>
