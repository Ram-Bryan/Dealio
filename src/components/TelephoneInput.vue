<template>
  <div class="telephone-field">
    <label :for="inputId">{{ label }}</label>
    <div class="phone-row" :class="{ 'has-error': Boolean(error) }">
      <button type="button" class="country-trigger" :aria-label="`Pays : ${paysSelectionne.nom} ${paysSelectionne.indicatif}. Choisir le pays`" @click="ouvrirPays">
        <ion-icon :icon="callOutline" class="phone-icon" />
        <span class="flag">{{ paysSelectionne.drapeau }}</span>
        <span class="country-code">{{ paysSelectionne.indicatif }}</span>
        <ion-icon :icon="chevronDownOutline" class="chevron" />
      </button>
      <ion-input
        :id="inputId"
        :value="modelValue"
        type="tel"
        inputmode="tel"
        :placeholder="paysSelectionne.exemple"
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
            @click="choisirPays(pays)"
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
import { computed, onMounted, ref, useId } from 'vue'
import {
  getCountries,
  getCountryCallingCode,
  getExampleNumber,
  parseIncompletePhoneNumber,
  type CountryCode,
} from 'libphonenumber-js/max'
import examples from 'libphonenumber-js/mobile/examples'
import { formaterSaisieTelephone } from '@/utils/telephone'
import { IonModal, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonSearchbar, IonList, IonItem, IonLabel, IonIcon, IonInput } from '@ionic/vue'
import { callOutline, chevronDownOutline } from 'ionicons/icons'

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

// Cache des longueurs maximales par pays (évite de recalculer à chaque frappe)
const longueursMax = new Map<CountryCode, number>()

function getMaxNationalLength(pays: CountryCode): number {
  const cached = longueursMax.get(pays)
  if (cached !== undefined) return cached

  let longueur = 15 // fallback E.164 max
  try {
    const exemple = getExampleNumber(pays, examples)
    if (exemple?.nationalNumber) {
      longueur = exemple.nationalNumber.length
    }
  } catch {
    // ignore, on garde le fallback
  }
  longueursMax.set(pays, longueur)
  return longueur
}

function ouvrirPays() { modalOuvert.value = true }
function choisirPays(pays: Pays) {
  emit('update:indicatif', pays.code)
  modalOuvert.value = false
}

function chiffres(saisie: string): string {
  return parseIncompletePhoneNumber(saisie).replace(/\D/g, '')
}

function mettreAJourTelephone(event: CustomEvent<{ value?: string | null }>) {
  const cible = event.target as HTMLIonInputElement
  const saisie = String(event.detail.value ?? '').trim()
  const pays = props.indicatif as CountryCode

  // Cas vide
  if (!saisie) {
    cible.value = ''
    emit('update:modelValue', '')
    return
  }

  const estInternational = saisie.startsWith('+') || saisie.startsWith('00')
  const chiffresBruts = chiffres(saisie)

  // Bornage : on rejette en restaurant la valeur formatée précédente
  if (estInternational) {
    if (chiffresBruts.length > 15) {
      cible.value = props.modelValue
      return
    }
  } else {
    const maxLongueur = getMaxNationalLength(pays)
    if (chiffresBruts.length > maxLongueur + 1) {
      cible.value = props.modelValue
      return
    }
  }

  const resultat = formaterSaisieTelephone(saisie, pays)

  if (!resultat.acceptee) {
    cible.value = props.modelValue
    return
  }

  cible.value = resultat.valeur

  if (resultat.pays !== props.indicatif) emit('update:indicatif', resultat.pays)
  emit('update:modelValue', resultat.valeur)
}


// Normalise un E.164 pré-rempli par le parent au montage
onMounted(() => {
  const valeur = props.modelValue?.trim()
  if (!valeur || !valeur.startsWith('+')) return
  const resultat = formaterSaisieTelephone(valeur, props.indicatif as CountryCode)
  if (!resultat.acceptee) return
  if (resultat.pays !== props.indicatif) emit('update:indicatif', resultat.pays)
  if (resultat.valeur !== props.modelValue) emit('update:modelValue', resultat.valeur)
})
</script>

<style scoped>
.telephone-field { display: grid; gap: 0; margin-bottom: 16px; }

label {
  display: block;
  margin-bottom: 7px;
  color: var(--app-text);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.phone-row {
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: center;
  min-height: 52px;
  border: 1px solid var(--app-field-border);
  border-radius: var(--app-radius);
  background: var(--app-field-background);
  box-sizing: border-box;
}

.phone-row:focus-within {
  background: var(--app-surface);
  border-color: var(--app-primary);
  box-shadow: var(--app-field-focus-shadow);
}

.phone-row.has-error {
  border-color: var(--app-danger);
  background: var(--app-danger-surface);
}

.country-trigger {
  height: 50px;
  max-width: 180px;
  display: flex;
  align-items: center;
  gap: 6px;
  border: 0;
  border-right: 1px solid var(--app-field-border);
  background: transparent;
  padding: 0 10px 0 13px;
  color: var(--app-text);
  font-family: inherit;
  font-weight: 700;
  cursor: pointer;
}

.phone-icon {
  font-size: 17px;
  color: var(--app-text-secondary);
}

.country-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: 600; }
.country-code { font-size: 13px; white-space: nowrap; }
.country-trigger .chevron { font-size: 15px; color: var(--app-text-muted); }
.flag { font-size: 19px; line-height: 1; }
.flag.large { margin-right: 12px; font-size: 25px; }

ion-input {
  --padding-start: 12px;
  --padding-end: 12px;
  --background: transparent;
  --border-width: 0;
  --highlight-height: 0;
  --color: var(--app-text);
  --placeholder-color: var(--app-text-muted);
  min-height: 50px;
  font-size: 15px;
  font-weight: 500;
}
</style>