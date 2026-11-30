import { PREFIXES_MOBILES_MG } from '@/constants/validation'

const REGEX_TELEPHONE_MG = new RegExp(
  `^\\+261(?:${PREFIXES_MOBILES_MG.join('|')})\\d{7}$`,
)

export function normaliserTelephone(saisie: string): string {
  const chiffres = saisie.replace(/\D/g, '')

  if (!chiffres) return ''
  if (chiffres.startsWith('261')) return `+${chiffres}`
  if (chiffres.startsWith('0')) return `+261${chiffres.slice(1)}`
  if (chiffres.length === 9 && PREFIXES_MOBILES_MG.some((prefixe) => chiffres.startsWith(prefixe))) {
    return `+261${chiffres}`
  }

  return `+${chiffres}`
}

export function validerTelephone(telephone: string): boolean {
  return REGEX_TELEPHONE_MG.test(telephone)
}

export function formaterTelephoneMobile(saisie: string): string {
  let chiffres = saisie.replace(/\D/g, '')
  if (chiffres.startsWith('261')) chiffres = chiffres.slice(3)
  else if (chiffres.startsWith('0')) chiffres = chiffres.slice(1)

  chiffres = chiffres.slice(0, 10)
  if (chiffres.length <= 2) return chiffres
  if (chiffres.length <= 4) return `${chiffres.slice(0, 2)} ${chiffres.slice(2)}`
  if (chiffres.length <= 7) {
    return `${chiffres.slice(0, 2)} ${chiffres.slice(2, 4)} ${chiffres.slice(4)}`
  }

  return `${chiffres.slice(0, 2)} ${chiffres.slice(2, 4)} ${chiffres.slice(4, 7)} ${chiffres.slice(7)}`
}
