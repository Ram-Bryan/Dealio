<template>
  <div class="telephone-field">
    <label :for="inputId">{{ label }}</label>
    <div class="phone-row" :class="{ 'has-error': Boolean(error) }">
      <button type="button" class="country-trigger" :aria-label="`Pays : ${paysSelectionne.nom} ${paysSelectionne.indicatif}. Choisir le pays`" @click="ouvrirPays">
        <span class="flag">{{ paysSelectionne.drapeau }}</span>
        <span class="country-name">{{ paysSelectionne.nom }}</span>
        <span class="country-code">{{ paysSelectionne.indicatif }}</span>
        <ion-icon :icon="chevronDownOutline" />
      </button>
      <ion-input
        :id="inputId"
        :value="modelValue"
        type="tel"
        inputmode="tel"
        :placeholder="paysSelectionne.exemple"
        :maxlength="23"
        autocomplete="tel-national"
        :aria-invalid="Boolean(error)"
        :aria-describedby="error ? `${inputId}-error` : undefined"
        @ion-input="mettreAJourTelephone"
        @ion-blur="$emit('blur')"
      />
    </div>
    <p v-if="error" :id="`${inputId}-error`" class="field-error">{{ error }}</p>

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
import { computed, nextTick, ref, useId, watch } from 'vue'
import {
  formatIncompletePhoneNumber,
  getCountries,
  getCountryCallingCode,
  parseIncompletePhoneNumber,
  type CountryCode,
} from 'libphonenumber-js/max'
import { formaterSaisieTelephone } from '@/utils/telephone'
import { IonModal, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonSearchbar, IonList, IonItem, IonLabel, IonIcon, IonInput } from '@ionic/vue'
import { chevronDownOutline } from 'ionicons/icons'

interface Pays { code: CountryCode; nom: string; indicatif: string; drapeau: string; exemple: string }

const props = withDefaults(defineProps<{ modelValue: string; indicatif: string; label?: string; error?: string }>(), {
  label: 'Téléphone', indicatif: 'MG', error: '',
})
const emit = defineEmits<{ 'update:modelValue': [value: string]; 'update:indicatif': [value: string]; blur: [] }>()
const inputId = useId()

const drapeau = (code: string) => [...code].map((lettre) => String.fromCodePoint(127397 + lettre.charCodeAt(0))).join('')
const nomsPays = new Intl.DisplayNames(['fr'], { type: 'region' })
const paysListe = getCountries().map((code) => ({
  code,
  nom: nomsPays.of(code) || code,
  indicatif: `+${getCountryCallingCode(code)}`,
  drapeau: drapeau(code),
  exemple: code === 'MG' ? '034 00 000 00' : 'Numéro local',
} satisfies Pays)).sort((a, b) => a.nom.localeCompare(b.nom, 'fr'))

const paysSelectionne = computed(() => paysListe.find((pays) => pays.code === props.indicatif) || paysListe.find((pays) => pays.code === 'MG') || paysListe[0])
const modalOuvert = ref(false)
const recherche = ref('')
const paysFiltres = computed(() => {
  const terme = recherche.value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr')
  return paysListe.filter((pays) => {
    const nom = pays.nom.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr')
    return !terme || nom.includes(terme) || pays.indicatif.includes(terme)
  })
})

function ouvrirPays() { modalOuvert.value = true }
function choisirPays(pays: Pays) {
  emit('update:indicatif', pays.code)
  modalOuvert.value = false
}

function chiffres(saisie: string): string {
  return parseIncompletePhoneNumber(saisie).replace(/\D/g, '')
}

function formatterNational(saisie: string, pays: CountryCode): string {
  return formatIncompletePhoneNumber(chiffres(saisie), pays)
}

function mettreAJourTelephone(event: CustomEvent<{ value?: string | null }>) {
  const saisie = String(event.detail.value ?? '').trim()
  const resultat = formaterSaisieTelephone(saisie, props.indicatif as CountryCode)
  if (!resultat.acceptee) {
    const cible = event.target as HTMLIonInputElement
    cible.value = props.modelValue
    return
  }
  if (resultat.pays !== props.indicatif) emit('update:indicatif', resultat.pays)
  emit('update:modelValue', resultat.valeur)
}

watch(() => props.indicatif, async (pays) => {
  await nextTick()
  const valeur = props.modelValue
  if (valeur.trim().startsWith('+')) {
    const resultat = formaterSaisieTelephone(valeur, pays as CountryCode)
    if (resultat.acceptee) {
      if (resultat.pays !== pays) emit('update:indicatif', resultat.pays)
      emit('update:modelValue', resultat.valeur)
    }
    return
  }
  emit('update:modelValue', formatterNational(valeur, pays as CountryCode))
})
</script>

<style scoped>
.telephone-field { display: grid; gap: 7px; margin-bottom: 16px; }
label { font-size: 14px; font-weight: 700; color: #1f2937; }
.phone-row { display: grid; grid-template-columns: auto 1fr; align-items: center; min-height: 52px; border: 1.5px solid var(--app-field-border); border-radius: var(--app-radius); background: var(--app-field-background); box-sizing: border-box; }
@media (hover: hover) { .phone-row:not(.has-error):hover { background: var(--app-field-background-hover); border-color: var(--app-field-border-hover); } }
.phone-row:focus-within { background: var(--app-field-background-hover); border-color: var(--ion-color-primary); box-shadow: var(--app-field-focus-shadow); }
.phone-row.has-error { border-color: var(--ion-color-danger); background: #fef2f2; }
.country-trigger { height: 52px; max-width: 190px; display: flex; align-items: center; gap: 6px; border: 0; border-right: 1px solid #eef0f3; background: transparent; padding: 0 10px; color: #111827; font-weight: 700; cursor: pointer; }
.country-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: 600; }
.country-code { font-size: 13px; white-space: nowrap; }
.country-trigger ion-icon { font-size: 16px; color: #9ca3af; }
.flag { font-size: 21px; line-height: 1; }.flag.large { margin-right: 12px; font-size: 25px; }
ion-input { --padding-start: 12px; --padding-end: 12px; --background: transparent; --border-width: 0; --highlight-height: 0; }
.field-error { color: var(--ion-color-danger); font-size: 12px; margin: 0; }
</style>
