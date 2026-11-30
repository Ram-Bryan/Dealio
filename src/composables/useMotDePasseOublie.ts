import { reactive, ref } from 'vue'
import type { Ref } from 'vue'

import { MESSAGES_VALIDATION } from '@/constants/validation'
import { useAuthStore } from '@/stores/auth'
import { validerEmail } from '@/utils/validation'
import { useChampsValidables } from './useChampsValidables'

type ChampsReset = { email: string }
type Champ = keyof ChampsReset
type Erreurs = Record<Champ, string | null>

const VALIDATEURS = { email: validerEmail }
const ORDRE_CHAMPS = ['email'] as const

export function useMotDePasseOublie(): {
  champs: ChampsReset
  erreurs: Erreurs
  erreur: Ref<string | null>
  enCours: Ref<boolean>
  envoye: Ref<boolean>
  modifierChamp: (champ: Champ, valeur: string) => void
  validerALaSortie: (champ: Champ) => void
  soumettre: () => Promise<void>
} {
  const authStore = useAuthStore()
  const champs = reactive<ChampsReset>({ email: '' })
  const erreurs = reactive<Erreurs>({ email: null })
  const erreur = ref<string | null>(null)
  const enCours = ref(false)
  const envoye = ref(false)
  const champsValidables = useChampsValidables(champs, erreurs, VALIDATEURS, ORDRE_CHAMPS)

  function modifierChamp(champ: Champ, valeur: string): void {
    champsValidables.modifierChamp(champ, valeur)
    erreur.value = null
  }

  function validerALaSortie(champ: Champ): void {
    champsValidables.validerALaSortie(champ)
  }

  async function soumettre(): Promise<void> {
    if (enCours.value || envoye.value) return
    erreur.value = null
    if (!champsValidables.validerTousLesChamps()) return

    enCours.value = true
    try {
      await authStore.envoyerResetMotDePasse(champs.email.trim().toLowerCase())
      envoye.value = true
    } catch (cause) {
      erreur.value = cause instanceof Error ? cause.message : MESSAGES_VALIDATION.erreurInconnue
    } finally {
      enCours.value = false
    }
  }

  return { champs, erreurs, erreur, enCours, envoye, modifierChamp, validerALaSortie, soumettre }
}
