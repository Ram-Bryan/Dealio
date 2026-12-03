import {
  AsYouType,
  formatIncompletePhoneNumber,
  getCountryCallingCode,
  isSupportedCountry,
  parsePhoneNumberFromString,
  parseIncompletePhoneNumber,
  validatePhoneNumberLength,
  type CountryCode,
} from 'libphonenumber-js/max'

export interface ValidationTelephone {
  possible: boolean
  valide: boolean
  e164: string | null
  erreur: string
}

export interface SaisieTelephoneFormatee {
  valeur: string
  pays: CountryCode
  acceptee: boolean
}

const chiffres = (saisie: string) => parseIncompletePhoneNumber(saisie).replace(/\D/g, '')

function formaterSaisieInternationale(saisie: string, paysActuel: CountryCode): SaisieTelephoneFormatee {
  const formateur = new AsYouType()
  const valeurFormatee = formateur.input(saisie)
  const pays = formateur.getCountry()
  if (!pays) {
    return { valeur: valeurFormatee, pays: paysActuel, acceptee: chiffres(saisie).length <= 15 }
  }

  const telephone = formateur.getNumber()?.formatNational()
    ?? formatIncompletePhoneNumber(formateur.getNumber()?.nationalNumber ?? '', pays)
  return { valeur: telephone, pays, acceptee: chiffres(saisie).length <= 15 }
}

/** Format live, détecte les numéros internationaux collés et respecte les limites du pays. */
export function formaterSaisieTelephone(saisie: string, paysActuel: CountryCode): SaisieTelephoneFormatee {
  if (!isSupportedCountry(paysActuel)) return { valeur: saisie, pays: 'MG', acceptee: false }
  const texte = saisie.trim()
  if (!texte) return { valeur: '', pays: paysActuel, acceptee: true }
  if (texte.startsWith('+') || texte.startsWith('00')) {
    return formaterSaisieInternationale(texte.startsWith('00') ? `+${texte.slice(2)}` : texte, paysActuel)
  }

  const national = chiffres(texte)
  const longueur = validatePhoneNumberLength(national, paysActuel)
  if (longueur === 'TOO_LONG' || national.length > 15) {
    // Un numéro E.164 collé sans signe + dépasse normalement la longueur nationale.
    const international = new AsYouType()
    international.input(`+${national}`)
    const telephone = international.getNumber()
    if (telephone?.isPossible() && international.getCountry()) {
      return formaterSaisieInternationale(`+${national}`, paysActuel)
    }
    return { valeur: '', pays: paysActuel, acceptee: false }
  }

  const numeroNationalComplet = parsePhoneNumberFromString(national, paysActuel)
  if (numeroNationalComplet?.isValid()) {
    return { valeur: numeroNationalComplet.formatNational(), pays: paysActuel, acceptee: true }
  }

  return {
    valeur: formatIncompletePhoneNumber(national, paysActuel),
    pays: paysActuel,
    acceptee: true,
  }
}

export function analyserTelephone(
  saisie: string,
  pays: CountryCode = 'MG',
): ValidationTelephone {
  if (!isSupportedCountry(pays)) {
    return { possible: false, valide: false, e164: null, erreur: 'Le pays sélectionné n’est pas pris en charge.' }
  }
  const texte = saisie.trim()
  if (!texte) {
    return { possible: false, valide: false, e164: null, erreur: 'Saisissez un numéro de téléphone.' }
  }

  const numero = parsePhoneNumberFromString(texte, pays)
  const possible = numero?.isPossible() ?? false
  const valide = numero?.isValid() ?? false
  if (numero && valide) {
    return { possible, valide, e164: numero.number, erreur: '' }
  }

  const longueur = validatePhoneNumberLength(texte, pays)
  if (longueur === 'TOO_SHORT') {
    return { possible, valide: false, e164: null, erreur: 'Le numéro est trop court pour ce pays.' }
  }
  if (longueur === 'TOO_LONG') {
    return { possible, valide: false, e164: null, erreur: 'Le numéro dépasse la longueur autorisée pour ce pays.' }
  }
  if (longueur === 'INVALID_LENGTH') {
    return { possible, valide: false, e164: null, erreur: 'La longueur du numéro ne correspond pas à ce pays.' }
  }
  if (possible) {
    return { possible: true, valide: false, e164: null, erreur: 'Le préfixe ou le numéro n’est pas valide pour ce pays.' }
  }
  return { possible: false, valide: false, e164: null, erreur: 'Ce numéro ne respecte pas le plan de numérotation de ce pays.' }
}

export function normaliserTelephone(saisie: string, pays: CountryCode = 'MG'): string | null {
  return analyserTelephone(saisie, pays).e164
}

export function formaterTelephoneNational(saisie: string, paysPrefere?: CountryCode): {
  pays?: CountryCode
  national: string
} {
  const numero = parsePhoneNumberFromString(saisie)
  if (!numero) return { national: '' }
  const pays = paysPrefere && isSupportedCountry(paysPrefere) && getCountryCallingCode(paysPrefere) === numero.countryCallingCode
    ? paysPrefere
    : numero.country
  const avecPays = pays ? parsePhoneNumberFromString(numero.number, pays) : undefined
  return { pays, national: avecPays?.formatNational() ?? numero.formatNational() }
}

export function validerTelephone(saisie: string, pays: CountryCode = 'MG'): boolean {
  return analyserTelephone(saisie, pays).valide
}
