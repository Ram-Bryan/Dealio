<template>
  <div
    class="tel"
    :class="{
      'tel--focused': focused,
      'tel--filled': Boolean(modelValue),
      'tel--error': Boolean(error),
    }"
  >
    <div class="tel__box">
      <label :for="inputId" class="tel__label">{{ label }}</label>

      <button
        type="button"
        class="tel__country"
        :aria-label="`Pays : ${paysSelectionne.nom} ${paysSelectionne.indicatif}. Choisir le pays`"
        @click="ouvrirPays"
      >
        <span class="tel__flag">{{ paysSelectionne.drapeau }}</span>
        <span class="tel__code">{{ paysSelectionne.indicatif }}</span>
        <ion-icon :icon="chevronDownOutline" class="tel__chevron" aria-hidden="true" />
      </button>

      <ion-input
        :id="inputId"
        :value="modelValue"
        type="tel"
        inputmode="tel"
        :placeholder="focused ? paysSelectionne.exemple : ' '"
        autocomplete="tel-national"
        :aria-invalid="Boolean(error)"
        :aria-describedby="error ? `${inputId}-error` : undefined"
        class="tel__input"
        @ion-input="mettreAJourTelephone"
        @ion-focus="focused = true"
        @ion-blur="onBlur"
      />
    </div>

    <p
      v-if="error"
      :id="`${inputId}-error`"
      class="tel__error"
      role="alert"
    >
      <ion-icon :icon="alertCircleOutline" aria-hidden="true" />
      {{ error }}
    </p>

    <!-- MODAL PAYS -->
    <ion-modal
      :is-open="modalOuvert"
      class="country-modal"
      @did-dismiss="modalOuvert = false"
    >
      <ion-content class="country-content">
        <header class="country-header">
          <h2 class="country-title">Choisir un pays</h2>
          <button
            type="button"
            class="country-close"
            aria-label="Fermer"
            @click="modalOuvert = false"
          >
            <ion-icon :icon="closeOutline" />
          </button>
        </header>

        <div class="country-search-wrap">
          <ion-icon :icon="searchOutline" class="country-search-icon" aria-hidden="true" />
          <input
            v-model="recherche"
            type="text"
            class="country-search"
            placeholder="Rechercher un pays"
          />
        </div>

        <ul class="country-list">
          <li
            v-for="pays in paysFiltres"
            :key="pays.code"
            class="country-item"
            :class="{ 'country-item--active': pays.code === indicatif }"
            @click="choisirPays(pays)"
          >
            <span class="country-item__flag">{{ pays.drapeau }}</span>
            <div class="country-item__body">
              <span class="country-item__name">{{ pays.nom }}</span>
              <span class="country-item__code">{{ pays.indicatif }}</span>
            </div>
            <ion-icon
              v-if="pays.code === indicatif"
              :icon="checkmarkOutline"
              class="country-item__check"
              aria-hidden="true"
            />
          </li>
        </ul>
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
import {
  IonModal,
  IonContent,
  IonIcon,
  IonInput,
} from '@ionic/vue'
import {
  chevronDownOutline,
  closeOutline,
  searchOutline,
  checkmarkOutline,
  alertCircleOutline,
} from 'ionicons/icons'

interface Pays { code: CountryCode; nom: string; indicatif: string; drapeau: string; exemple: string }

const props = withDefaults(
  defineProps<{
    modelValue: string
    indicatif: string
    label?: string
    error?: string
  }>(),
  {
    label: 'Téléphone',
    indicatif: 'MG',
    error: '',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'update:indicatif': [value: string]
  blur: []
}>()

const inputId = useId()
const focused = ref(false)

const drapeau = (code: string) =>
  [...code].map((lettre) => String.fromCodePoint(127397 + lettre.charCodeAt(0))).join('')

const nomsPays = new Intl.DisplayNames(['fr'], { type: 'region' })

const paysListe = getCountries()
  .map((code) => ({
    code,
    nom: nomsPays.of(code) || code,
    indicatif: `+${getCountryCallingCode(code)}`,
    drapeau: drapeau(code),
    exemple: code === 'MG' ? '034 00 000 00' : 'Numéro local',
  } satisfies Pays))
  .sort((a, b) => a.nom.localeCompare(b.nom, 'fr'))

const paysSelectionne = computed(
  () =>
    paysListe.find((pays) => pays.code === props.indicatif) ||
    paysListe.find((pays) => pays.code === 'MG') ||
    paysListe[0],
)

const modalOuvert = ref(false)
const recherche = ref('')

const paysFiltres = computed(() => {
  const terme = recherche.value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('fr')
  return paysListe.filter((pays) => {
    const nom = pays.nom
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('fr')
    return !terme || nom.includes(terme) || pays.indicatif.includes(terme)
  })
})

const longueursMax = new Map<CountryCode, number>()

function getMaxNationalLength(pays: CountryCode): number {
  const cached = longueursMax.get(pays)
  if (cached !== undefined) return cached

  let longueur = 15
  try {
    const exemple = getExampleNumber(pays, examples)
    if (exemple?.nationalNumber) longueur = exemple.nationalNumber.length
  } catch {
    /* ignore */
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

function onBlur() {
  focused.value = false
  emit('blur')
}

function mettreAJourTelephone(event: CustomEvent<{ value?: string | null }>) {
  const cible = event.target as HTMLIonInputElement
  const saisie = String(event.detail.value ?? '').trim()
  const pays = props.indicatif as CountryCode

  if (!saisie) {
    cible.value = ''
    emit('update:modelValue', '')
    return
  }

  const estInternational = saisie.startsWith('+') || saisie.startsWith('00')
  const chiffresBruts = chiffres(saisie)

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
.tel {
  display: grid;
  gap: 6px;
  margin-bottom: 16px;
}

/* ═════════ BOX ═════════ */
.tel__box {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 56px;
  border: 1.5px solid var(--app-field-border);
  border-radius: var(--app-radius-sm);
  background: var(--app-field-background);
  transition:
    border-color var(--duration-short) var(--ease-standard),
    background var(--duration-short) var(--ease-standard),
    box-shadow var(--duration-short) var(--ease-standard);
}

@media (hover: hover) {
  .tel:not(.tel--error):not(.tel--focused) .tel__box:hover {
    background: var(--app-field-background-hover);
    border-color: var(--app-field-border-hover);
  }
}

.tel--focused .tel__box {
  border-color: var(--md-primary);
  border-width: 2px;
  background: var(--app-field-background-hover);
  box-shadow: var(--app-field-focus-shadow);
}

.tel--error .tel__box { border-color: var(--md-error); }
.tel--error.tel--focused .tel__box {
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--md-error) 14%, transparent);
}

/* ═════════ LABEL FLOTTANT ═════════ */
.tel__label {
  position: absolute;
  top: 50%;
  left: 14px;
  transform: translateY(-50%);
  padding: 0 4px;
  background: var(--app-field-background);
  color: var(--app-text-secondary);
  font: var(--typescale-body-md);
  pointer-events: none;
  transition:
    top var(--duration-short) var(--ease-emphasized),
    left var(--duration-short) var(--ease-emphasized),
    font var(--duration-short) var(--ease-emphasized),
    color var(--duration-short) var(--ease-standard),
    background-color var(--duration-short) var(--ease-standard);
  z-index: 1;
}

.tel--filled .tel__label,
.tel--focused .tel__label {
  top: 0;
  left: 12px;
  font: var(--typescale-label-md);
  background: var(--app-field-background-hover);
}

.tel--focused .tel__label { color: var(--md-primary); }
.tel--error .tel__label { color: var(--md-error); }

/* ═════════ COUNTRY TRIGGER ═════════ */
.tel__country {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 52px;
  padding: 0 12px;
  border: 0;
  border-right: 1px solid var(--md-outline-variant);
  background: transparent;
  color: var(--md-on-surface);
  cursor: pointer;
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;
  transition: background var(--duration-short) var(--ease-standard);
}

.tel__country:active {
  background: var(--md-surface-container-low);
}

.tel__flag {
  font-size: 22px;
  line-height: 1;
}

.tel__code {
  font: var(--typescale-label-lg);
  color: var(--md-on-surface);
  white-space: nowrap;
}

.tel__chevron {
  font-size: 14px;
  color: var(--md-on-surface-variant);
  margin-left: 2px;
}

/* ═════════ INPUT ═════════ */
.tel__input {
  flex: 1;
  min-width: 0;
  --background: transparent;
  --border-width: 0;
  --highlight-height: 0;
  --padding-start: 14px;
  --padding-end: 14px;
  --padding-top: 18px;
  --padding-bottom: 4px;
  font: var(--typescale-body-lg);
  color: var(--app-text);
  padding-top: 18px;
}

.tel__input::placeholder { color: transparent; }
.tel--focused .tel__input::placeholder { color: var(--app-text-muted); }

/* ═════════ ERROR ═════════ */
.tel__error {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  color: var(--md-error);
  font: var(--typescale-label-md);
}
.tel__error ion-icon { font-size: 14px; }

/* ═════════ MODAL PAYS ═════════ */
.country-modal {
  --background: var(--md-surface-container-lowest);
  --border-radius: var(--app-radius-lg) var(--app-radius-lg) 0 0;
}

.country-content {
  --background: var(--md-surface-container-lowest);
}

.country-header {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 20px 12px;
  background: var(--md-surface-container-lowest);
  border-bottom: 1px solid var(--md-outline-variant);
}

.country-title {
  margin: 0;
  font: var(--typescale-headline-sm);
  color: var(--md-on-surface);
  letter-spacing: -0.02em;
}

.country-close {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--md-surface-container-low);
  color: var(--md-on-surface);
  cursor: pointer;
}
.country-close ion-icon { font-size: 20px; }

.country-search-wrap {
  position: relative;
  display: flex;
  align-items: center;
  margin: 12px 20px;
  height: 48px;
  padding: 0 14px;
  border: 1.5px solid var(--app-field-border);
  border-radius: var(--app-radius-sm);
  background: var(--app-field-background);
  transition: border-color var(--duration-short) var(--ease-standard);
}
.country-search-wrap:focus-within {
  border-color: var(--md-primary);
  border-width: 2px;
  padding: 0 13px;
}

.country-search-icon {
  font-size: 18px;
  color: var(--md-on-surface-variant);
  margin-right: 10px;
}

.country-search {
  flex: 1;
  border: 0;
  outline: 0;
  background: transparent;
  font: var(--typescale-body-md);
  color: var(--md-on-surface);
}
.country-search::placeholder { color: var(--md-outline); }

.country-list {
  list-style: none;
  padding: 8px 0 24px;
  margin: 0;
}

.country-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 20px;
  cursor: pointer;
  transition: background var(--duration-short) var(--ease-standard);
}
.country-item:active { background: var(--md-surface-container-low); }
.country-item--active { background: var(--md-secondary-container); }

.country-item__flag {
  font-size: 26px;
  line-height: 1;
}

.country-item__body {
  flex: 1;
  display: grid;
  gap: 2px;
}

.country-item__name {
  font: var(--typescale-body-md);
  font-weight: 600;
  color: var(--md-on-surface);
}

.country-item__code {
  font: var(--typescale-label-md);
  color: var(--md-on-surface-variant);
}

.country-item__check {
  font-size: 20px;
  color: var(--md-on-secondary-container);
}
</style>