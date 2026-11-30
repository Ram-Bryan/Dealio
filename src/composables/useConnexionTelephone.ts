import { onBeforeUnmount, onMounted, ref } from 'vue'
import type { Ref } from 'vue'
import type { ConfirmationResult, RecaptchaVerifier } from 'firebase/auth'
import { useRoute, useRouter } from 'vue-router'

import { MESSAGES_VALIDATION } from '@/constants/validation'
import {
  creerVerificateurRecaptcha,
  envoyerCodeTelephone,
  traduireErreurAuth,
} from '@/services/auth'
import { useAuthStore } from '@/stores/auth'
import { cibleRedirectionSure } from '@/utils/redirection'
import { formaterTelephoneMobile, normaliserTelephone, validerTelephone } from '@/utils/telephone'

export const CONTENEUR_RECAPTCHA = 'recaptcha-connexion'
const REGEX_CODE = /^\d{6}$/

export function useConnexionTelephone(): {
  telephone: Ref<string>
  code: Ref<string>
  erreur: Ref<string | null>
  enCours: Ref<boolean>
  codeEnvoye: Ref<boolean>
  mettreAJourTelephone: (valeur: string) => void
  mettreAJourCode: (valeur: string) => void
  envoyerCode: () => Promise<void>
  verifierCode: () => Promise<void>
} {
  const route = useRoute()
  const router = useRouter()
  const authStore = useAuthStore()
  const telephone = ref('')
  const code = ref('')
  const erreur = ref<string | null>(null)
  const enCours = ref(false)
  const codeEnvoye = ref(false)
  let confirmation: ConfirmationResult | null = null
  let verificateur: RecaptchaVerifier | null = null

  function messageErreur(cause: unknown): string {
    if (!(cause instanceof Error)) return MESSAGES_VALIDATION.erreurInconnue
    return 'code' in cause ? traduireErreurAuth(cause) : cause.message
  }

  function initialiserRecaptcha(): void {
    const conteneur = document.getElementById(CONTENEUR_RECAPTCHA)
    if (!conteneur) return

    try {
      verificateur = creerVerificateurRecaptcha(conteneur)
    } catch {
      erreur.value = 'La vérification de sécurité est indisponible. Réessayez.'
    }
  }

  onMounted(initialiserRecaptcha)
  onBeforeUnmount(() => {
    verificateur?.clear()
    verificateur = null
  })

  function mettreAJourTelephone(valeur: string): void {
    telephone.value = formaterTelephoneMobile(valeur)
    erreur.value = null
  }

  function mettreAJourCode(valeur: string): void {
    code.value = valeur.replace(/\D/g, '').slice(0, 6)
    erreur.value = null
  }

  function verificateurPourEnvoi(): RecaptchaVerifier | null {
    if (!validerTelephone(normaliserTelephone(telephone.value))) {
      erreur.value = MESSAGES_VALIDATION.telephoneInvalide
      document.getElementById('telephone')?.focus()
      return null
    }
    if (!verificateur) {
      erreur.value = 'La vérification de sécurité est indisponible. Réessayez.'
      return null
    }

    return verificateur
  }

  async function envoyerCode(): Promise<void> {
    if (enCours.value) return
    erreur.value = null

    const verificateurActif = verificateurPourEnvoi()
    if (!verificateurActif) return

    enCours.value = true
    try {
      confirmation = await envoyerCodeTelephone(
        normaliserTelephone(telephone.value),
        verificateurActif,
      )
      codeEnvoye.value = true
    } catch (cause) {
      erreur.value = messageErreur(cause)
    } finally {
      enCours.value = false
    }
  }

  async function rediriger(): Promise<void> {
    const cible = route.query.redirect ?? route.query.redirection
    await router.replace(authStore.profilIncomplet ? '/profil/modifier' : cibleRedirectionSure(cible))
  }

  async function verifierCode(): Promise<void> {
    if (enCours.value || !confirmation) return
    erreur.value = null

    if (!REGEX_CODE.test(code.value)) {
      erreur.value = 'Saisissez le code à 6 chiffres reçu par SMS.'
      document.getElementById('codeSms')?.focus()
      return
    }

    enCours.value = true
    try {
      await authStore.connecterAvecTelephone(confirmation, code.value)
      await rediriger()
    } catch (cause) {
      erreur.value = messageErreur(cause)
    } finally {
      enCours.value = false
    }
  }

  return {
    telephone,
    code,
    erreur,
    enCours,
    codeEnvoye,
    mettreAJourTelephone,
    mettreAJourCode,
    envoyerCode,
    verifierCode,
  }
}
