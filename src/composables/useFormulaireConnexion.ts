import { nextTick, reactive, ref } from 'vue'
import type { Ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { MESSAGES_VALIDATION } from '@/constants/validation'
import { useAuthStore } from '@/stores/auth'
import { cibleRedirectionSure } from '@/utils/redirection'
import { validerEmail, validerMotDePasseSaisi } from '@/utils/validation'

type Champ = 'email' | 'motDePasse'
type Erreurs = Record<Champ, string | null>

const VALIDATEURS: Record<Champ, (valeur: string) => string | null> = {
  email: validerEmail,
  motDePasse: validerMotDePasseSaisi,
}
const ORDRE_CHAMPS: Champ[] = ['email', 'motDePasse']

export function useFormulaireConnexion(): {
  champs: { email: string; motDePasse: string }
  erreurs: Erreurs
  erreurGenerale: Ref<string | null>
  enCours: Ref<boolean>
  modifierChamp: (champ: Champ, valeur: string) => void
  validerALaSortie: (champ: Champ) => void
  soumettre: () => Promise<void>
} {
  const route = useRoute()
  const router = useRouter()
  const authStore = useAuthStore()

  const champs = reactive({ email: '', motDePasse: '' })
  const erreurs = reactive<Erreurs>({ email: null, motDePasse: null })
  const erreurGenerale = ref<string | null>(null)
  const enCours = ref(false)
  const touches: Record<Champ, boolean> = { email: false, motDePasse: false }

  function validerChamp(champ: Champ): boolean {
    erreurs[champ] = VALIDATEURS[champ](champs[champ])
    return erreurs[champ] === null
  }

  function modifierChamp(champ: Champ, valeur: string): void {
    champs[champ] = valeur
    erreurGenerale.value = null
    if (touches[champ]) validerChamp(champ)
  }

  function validerALaSortie(champ: Champ): void {
    touches[champ] = true
    validerChamp(champ)
  }

  async function placerFocus(champ: Champ): Promise<void> {
    await nextTick()
    document.getElementById(champ)?.focus()
  }

  function validerTousLesChamps(): boolean {
    let premierInvalide: Champ | null = null
    for (const champ of ORDRE_CHAMPS) {
      touches[champ] = true
      if (!validerChamp(champ) && !premierInvalide) premierInvalide = champ
    }
    if (!premierInvalide) return true

    void placerFocus(premierInvalide)
    return false
  }

  async function soumettre(): Promise<void> {
    if (enCours.value) return
    erreurGenerale.value = null
    if (!validerTousLesChamps()) return

    enCours.value = true
    try {
      await authStore.connecter(champs.email.trim().toLowerCase(), champs.motDePasse)
      const cible = route.query.redirect ?? route.query.redirection
      await router.replace(authStore.profilIncomplet ? '/profil/modifier' : cibleRedirectionSure(cible))
    } catch (erreur) {
      erreurGenerale.value = erreur instanceof Error ? erreur.message : MESSAGES_VALIDATION.erreurInconnue
      champs.motDePasse = ''
    } finally {
      enCours.value = false
    }
  }

  return {
    champs,
    erreurs,
    erreurGenerale,
    enCours,
    modifierChamp,
    validerALaSortie,
    soumettre,
  }
}
