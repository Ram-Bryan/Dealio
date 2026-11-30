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
