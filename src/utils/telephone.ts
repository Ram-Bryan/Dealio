export function normaliserTelephone(saisie: string): string | null {
  const brut = saisie.trim()
  const chiffres = brut.replace(/\D/g, '')
  if (brut.startsWith('+')) {
    return /^\d{8,15}$/.test(chiffres) ? `+${chiffres}` : null
  }
  if (/^0?3\d{8}$/.test(chiffres)) {
    const local = chiffres.startsWith('0') ? chiffres.slice(1) : chiffres
    return `+261${local}`
  }
  if (/^\d{8,15}$/.test(chiffres)) return `+${chiffres}`
  return null
}

export function validerTelephone(saisie: string): boolean {
  return normaliserTelephone(saisie) !== null
}
