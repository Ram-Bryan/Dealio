import { reactive, ref } from 'vue'
import type { Ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { MESSAGES_VALIDATION } from '@/constants/validation'
import { useAuthStore } from '@/stores/auth'
import { cibleRedirectionSure } from '@/utils/redirection'
import { validerEmail, validerMotDePasseSaisi } from '@/utils/validation'
import { useChampsValidables } from './useChampsValidables'

type ChampsConnexion = { email: string; motDePasse: string }
type Champ = keyof ChampsConnexion
type Erreurs = Record<Champ, string | null>

const VALIDATEURS = {
  email: validerEmail,
  motDePasse: validerMotDePasseSaisi,
}
const ORDRE_CHAMPS = ['email', 'motDePasse'] as const

export function useFormulaireConnexion(): {
  champs: ChampsConnexion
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

  const champs = reactive<ChampsConnexion>({ email: '', motDePasse: '' })
  const erreurs = reactive<Erreurs>({ email: null, motDePasse: null })
  const erreurGenerale = ref<string | null>(null)
  const enCours = ref(false)
  const champsValidables = useChampsValidables(champs, erreurs, VALIDATEURS, ORDRE_CHAMPS)

  function modifierChamp(champ: Champ, valeur: string): void {
    champsValidables.modifierChamp(champ, valeur)
    erreurGenerale.value = null
  }

  function validerALaSortie(champ: Champ): void {
    champsValidables.validerALaSortie(champ)
  }

  async function soumettre(): Promise<void> {
    if (enCours.value) return
    erreurGenerale.value = null
    if (!champsValidables.validerTousLesChamps()) return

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
