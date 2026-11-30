import { nextTick } from 'vue'

type ValeurChamp = string | boolean
type Validateurs<T> = { [K in keyof T]: (valeur: T[K]) => string | null }

export function useChampsValidables<T extends Record<keyof T, ValeurChamp>>(
  champs: T,
  erreurs: Record<keyof T, string | null>,
  validateurs: Validateurs<T>,
  ordre: readonly (keyof T)[],
): {
  modifierChamp: <K extends keyof T>(champ: K, valeur: T[K]) => void
  validerALaSortie: (champ: keyof T) => void
  validerTousLesChamps: () => boolean
} {
  const touches = new Set<keyof T>()

  function validerChamp<K extends keyof T>(champ: K): boolean {
    erreurs[champ] = validateurs[champ](champs[champ])
    return erreurs[champ] === null
  }

  function modifierChamp<K extends keyof T>(champ: K, valeur: T[K]): void {
    champs[champ] = valeur
    if (touches.has(champ)) validerChamp(champ)
  }

  function validerALaSortie(champ: keyof T): void {
    touches.add(champ)
    validerChamp(champ)
  }

  async function placerFocus(champ: keyof T): Promise<void> {
    await nextTick()
    const cible = document.getElementById(String(champ))
    if (!cible) return

    if ('setFocus' in cible && typeof cible.setFocus === 'function') {
      cible.setFocus()
      return
    }

    cible.focus()
  }

  function validerTousLesChamps(): boolean {
    for (const champ of ordre) {
      touches.add(champ)
      if (validerChamp(champ)) continue

      void placerFocus(champ)
      return false
    }

    return true
  }

  return { modifierChamp, validerALaSortie, validerTousLesChamps }
}
