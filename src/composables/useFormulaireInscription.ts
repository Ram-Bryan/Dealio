import { computed, reactive, ref } from 'vue'
import type { ComputedRef, Ref } from 'vue'
import { useRouter } from 'vue-router'

import { MESSAGES_VALIDATION } from '@/constants/validation'
import type { TypeCompte } from '@/types/utilisateur'
import { useAuthStore } from '@/stores/auth'
import { calculerForceMotDePasse, type ForceMotDePasse } from '@/utils/forceMotDePasse'
import { normaliserTelephone, validerTelephone } from '@/utils/telephone'
import { validerConditions, validerEmail, validerMotDePasse, validerNom } from '@/utils/validation'
import { useChampsValidables } from './useChampsValidables'

export interface ChampsInscription {
  nom: string
  email: string
  telephone: string
  motDePasse: string
  conditionsAcceptees: boolean
}
export interface SupplementInscription {
  typeCompte: TypeCompte
  ville: string
  alertesWhatsApp: boolean
}
type Champ = keyof ChampsInscription
type Erreurs = Record<Champ, string | null>

function messageTelephone(valeur: string): string | null {
  if (!valeur.trim()) return MESSAGES_VALIDATION.telephoneRequis

  return validerTelephone(normaliserTelephone(valeur))
    ? null
    : MESSAGES_VALIDATION.telephoneInvalide
}

const VALIDATEURS = {
  nom: (valeur: string) => validerNom(valeur),
  email: validerEmail,
  telephone: messageTelephone,
  motDePasse: validerMotDePasse,
  conditionsAcceptees: validerConditions,
}
const ORDRE_CHAMPS = ['nom', 'telephone', 'email', 'motDePasse', 'conditionsAcceptees'] as const

export function useFormulaireInscription(): {
  champs: ChampsInscription
  erreurs: Erreurs
  erreurGenerale: Ref<string | null>
  enCours: Ref<boolean>
  forceMotDePasse: ComputedRef<ForceMotDePasse>
  modifierChamp: <C extends Champ>(champ: C, valeur: ChampsInscription[C]) => void
  validerALaSortie: (champ: Champ) => void
  soumettre: (supplement: SupplementInscription) => Promise<void>
} {
  const router = useRouter()
  const authStore = useAuthStore()

  const champs = reactive<ChampsInscription>({
    nom: '',
    email: '',
    telephone: '',
    motDePasse: '',
    conditionsAcceptees: false,
  })
  const erreurs = reactive<Erreurs>({
    nom: null,
    email: null,
    telephone: null,
    motDePasse: null,
    conditionsAcceptees: null,
  })
  const erreurGenerale = ref<string | null>(null)
  const enCours = ref(false)
  const forceMotDePasse = computed(() => calculerForceMotDePasse(champs.motDePasse))
  const champsValidables = useChampsValidables(champs, erreurs, VALIDATEURS, ORDRE_CHAMPS)

  function modifierChamp<C extends Champ>(champ: C, valeur: ChampsInscription[C]): void {
    champsValidables.modifierChamp(champ, valeur)
    erreurGenerale.value = null
  }

  function validerALaSortie(champ: Champ): void {
    champsValidables.validerALaSortie(champ)
  }

  async function soumettre(supplement: SupplementInscription): Promise<void> {
    if (enCours.value) return
    erreurGenerale.value = null
    if (!champsValidables.validerTousLesChamps()) return

    enCours.value = true
    try {
      await authStore.inscrire({
        nom: champs.nom.trim(),
        email: champs.email.trim(),
        telephone: normaliserTelephone(champs.telephone),
        motDePasse: champs.motDePasse,
        ...supplement,
        conditionsAcceptees: champs.conditionsAcceptees,
      })
      await router.replace(authStore.profilIncomplet ? '/profil/modifier' : '/accueil')
    } catch (erreur) {
      erreurGenerale.value =
        erreur instanceof Error ? erreur.message : MESSAGES_VALIDATION.erreurInconnue
    } finally {
      enCours.value = false
    }
  }

  return {
    champs,
    erreurs,
    erreurGenerale,
    enCours,
    forceMotDePasse,
    modifierChamp,
    validerALaSortie,
    soumettre,
  }
}
