import { ref } from 'vue'
import type { Ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { MESSAGES_VALIDATION } from '@/constants/validation'
import { useAuthStore } from '@/stores/auth'
import { cibleRedirectionSure } from '@/utils/redirection'

export function useConnexionGoogle(): {
  enCours: Ref<boolean>
  erreur: Ref<string | null>
  connecter: () => Promise<void>
} {
  const route = useRoute()
  const router = useRouter()
  const authStore = useAuthStore()
  const enCours = ref(false)
  const erreur = ref<string | null>(null)

  function cibleApresConnexion(): string {
    if (authStore.profilIncomplet) return '/profil/modifier'
    if (route.name === 'inscription') return '/accueil'
    return cibleRedirectionSure(route.query.redirect ?? route.query.redirection)
  }

  async function connecter(): Promise<void> {
    if (enCours.value) return
    enCours.value = true
    erreur.value = null
    try {
      await authStore.connecterAvecGoogle()
      await router.replace(cibleApresConnexion())
    } catch (cause) {
      erreur.value = cause instanceof Error ? cause.message : MESSAGES_VALIDATION.erreurInconnue
    } finally {
      enCours.value = false
    }
  }

  return { enCours, erreur, connecter }
}
