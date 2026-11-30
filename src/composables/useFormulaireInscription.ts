import { computed, nextTick, reactive, ref } from 'vue'
import type { ComputedRef, Ref } from 'vue'
import { useRouter } from 'vue-router'

import { MESSAGES_VALIDATION } from '@/constants/validation'
import { useAuthStore } from '@/stores/auth'
import { calculerForceMotDePasse, type ForceMotDePasse } from '@/utils/forceMotDePasse'
import { normaliserTelephone, validerTelephone } from '@/utils/telephone'
import { validerConditions, validerEmail, validerMotDePasse, validerNom } from '@/utils/validation'

export interface ChampsInscription { nom: string; email: string; telephone: string; motDePasse: string; conditionsAcceptees: boolean }
type ChampInscription = keyof ChampsInscription
type ErreursInscription = Record<ChampInscription, string | null>
export type MethodeContact = 'telephone' | 'email'

const ORDRE_CHAMPS: ChampInscription[] = ['nom', 'email', 'telephone', 'motDePasse', 'conditionsAcceptees']

export function useFormulaireInscription(): {
  champs: ChampsInscription; erreurs: ErreursInscription; erreurGenerale: Ref<string | null>; enCours: Ref<boolean>
  forceMotDePasse: ComputedRef<ForceMotDePasse>; methodeContact: Ref<MethodeContact>; changerMethode: (methode: MethodeContact) => void
  modifierChamp: <C extends ChampInscription>(champ: C, valeur: ChampsInscription[C]) => void
  validerALaSortie: (champ: ChampInscription) => void; soumettre: () => Promise<void>
} {
  const router = useRouter()
  const authStore = useAuthStore()

  const champs = reactive<ChampsInscription>({ nom: '', email: '', telephone: '', motDePasse: '', conditionsAcceptees: true })
  const erreurs = reactive<ErreursInscription>({ nom: null, email: null, telephone: null, motDePasse: null, conditionsAcceptees: null })
  const touches = reactive<Record<ChampInscription, boolean>>({ nom: false, email: false, telephone: false, motDePasse: false, conditionsAcceptees: false })

  const erreurGenerale = ref<string | null>(null)
  const enCours = ref(false)
  const forceMotDePasse = computed(() => calculerForceMotDePasse(champs.motDePasse))
  const methodeContact = ref<MethodeContact>('telephone')

  function messageTelephone(): string | null {
    if (!champs.telephone.trim()) return MESSAGES_VALIDATION.telephoneRequis

    return validerTelephone(normaliserTelephone(champs.telephone))
      ? null
      : MESSAGES_VALIDATION.telephoneInvalide
  }

  function messageErreur(champ: ChampInscription): string | null {
    if (champ === 'nom') return validerNom(champs.nom)
    if (champ === 'email') return validerEmail(champs.email)
    if (champ === 'telephone') return messageTelephone()
    if (champ === 'motDePasse') return validerMotDePasse(champs.motDePasse)

    return validerConditions(champs.conditionsAcceptees)
  }

  function validerChamp(champ: ChampInscription): void {
    erreurs[champ] = messageErreur(champ)
  }

  function modifierChamp<C extends ChampInscription>(champ: C, valeur: ChampsInscription[C]): void {
    champs[champ] = valeur
    erreurGenerale.value = null
    if (touches[champ]) validerChamp(champ)
  }

  function validerALaSortie(champ: ChampInscription): void {
    touches[champ] = true
    validerChamp(champ)
  }

  function changerMethode(methode: MethodeContact): void {
    methodeContact.value = methode
    erreurGenerale.value = null
  }

  function revelerChampCache(): ChampInscription | null {
    if (methodeContact.value === 'telephone' && !champs.email.trim()) return 'email'
    if (methodeContact.value === 'email' && !champs.telephone.trim()) return 'telephone'

    return null
  }

  async function placerFocus(champ: ChampInscription): Promise<void> {
    await nextTick()
    const cible = document.getElementById(champ)
    if (!cible) return

    if ('setFocus' in cible && typeof cible.setFocus === 'function') {
      cible.setFocus()
      return
    }

    cible.focus()
  }

  function validerTousLesChamps(): boolean {
    const champCache = revelerChampCache()
    if (champCache) {
      methodeContact.value = champCache === 'email' ? 'email' : 'telephone'
      touches[champCache] = true
      validerChamp(champCache)
      void placerFocus(champCache)
      return false
    }

    for (const champ of ORDRE_CHAMPS) {
      validerChamp(champ)
      if (!erreurs[champ]) continue

      void placerFocus(champ)
      return false
    }

    return true
  }

  async function soumettre(): Promise<void> {
    if (enCours.value) return

    erreurGenerale.value = null
    if (!validerTousLesChamps()) return

    enCours.value = true
    try {
      await authStore.inscrire({
        nom: champs.nom.trim(),
        email: champs.email.trim(),
        telephone: normaliserTelephone(champs.telephone),
        motDePasse: champs.motDePasse,
      })
      await router.replace(authStore.profilIncomplet ? '/profil/modifier' : '/accueil')
    } catch (erreur) {
      erreurGenerale.value = erreur instanceof Error ? erreur.message : MESSAGES_VALIDATION.erreurInconnue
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
    methodeContact,
    changerMethode,
    modifierChamp,
    validerALaSortie,
    soumettre,
  }
}
