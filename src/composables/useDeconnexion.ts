import { ref } from 'vue'
import type { Ref } from 'vue'
import { useRouter } from 'vue-router'

import { MESSAGES_VALIDATION } from '@/constants/validation'
import { useAuthStore } from '@/stores/auth'

export function useDeconnexion(): {
  enCours: Ref<boolean>
  erreur: Ref<string | null>
  deconnecter: () => Promise<void>
} {
  const router = useRouter()
  const authStore = useAuthStore()
  const enCours = ref(false)
  const erreur = ref<string | null>(null)

  async function deconnecter(): Promise<void> {
    if (enCours.value) return

    enCours.value = true
    erreur.value = null
    try {
      await authStore.deconnecter()
      await router.replace('/connexion')
    } catch (cause) {
      erreur.value = cause instanceof Error ? cause.message : MESSAGES_VALIDATION.erreurInconnue
    } finally {
      enCours.value = false
    }
  }

  return { enCours, erreur, deconnecter }
}
