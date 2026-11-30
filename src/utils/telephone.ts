export function normaliserTelephone(saisie: string): string | null {
  const chiffres = saisie.replace(/[^0-9+]/g, '').replace(/\+/, '')
  if (chiffres.startsWith('261')) {
    const local = chiffres.slice(3)
    return /^3\d{8}$/.test(local) ? `+261${local}` : null
  }
  if (/^0?3\d{8}$/.test(chiffres)) {
    const local = chiffres.startsWith('0') ? chiffres.slice(1) : chiffres
    return `+261${local}`
  }
  return null
}

export function validerTelephone(saisie: string): boolean {
  return normaliserTelephone(saisie) !== null
}
