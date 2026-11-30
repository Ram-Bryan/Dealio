export function estAnnulation(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '')
  const normalise = message.toLocaleLowerCase()
  return normalise.includes('cancel')
    || normalise.includes('annulé')
    || normalise.includes('annule')
    || normalise.includes('user dismissed')
    || normalise.includes('photos app')
}

export function messageErreurClient(error: unknown, repli = 'Une erreur est survenue. Veuillez réessayer.'):
  string {
  if (estAnnulation(error)) return ''

  if (error instanceof Error) {
    const message = error.message.trim()
    const technique = /(^|[\s/:._-])(firebase|firestore|permission-denied|failed-precondition|index|http\b|undefined|network\s*(error|request failed)|exception|stack)/i.test(message)
    if (message && !technique) return message
  }

  return repli
}
