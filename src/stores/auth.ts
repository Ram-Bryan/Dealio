import { defineStore } from 'pinia'
import { computed, shallowRef, ref } from 'vue'
import type { User } from 'firebase/auth'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '@/firebase/config'
import type { Utilisateur } from '@/types/utilisateur'

export const useAuthStore = defineStore('auth', () => {
  const utilisateur = shallowRef<User | null>(null)
  const profil = ref<Utilisateur | null>(null)
  const chargement = ref(false)
  const profilIncomplet = ref(false)
  const sessionPrete = ref(false)

  let resoudreSession: (() => void) | undefined
  let promesseSession: Promise<void> | null = null

  const estConnecte = computed(() => utilisateur.value !== null)

  function definirSession(donneesUtilisateur: User | null, donneesProfil: Utilisateur | null = null) {
    utilisateur.value = donneesUtilisateur
    profil.value = donneesProfil
  }

  function ecouterSession() {
    onAuthStateChanged(auth, (firebaseUser) => {
      utilisateur.value = firebaseUser
      sessionPrete.value = true
      resoudreSession?.()
      resoudreSession = undefined
    })
  }

  function attendreSession(): Promise<void> {
    if (sessionPrete.value) return Promise.resolve()

    promesseSession ??= new Promise((resolve) => {
      resoudreSession = resolve
    })

    return promesseSession
  }

  ecouterSession()

  return {
    utilisateur,
    profil,
    estConnecte,
    chargement,
    profilIncomplet,
    sessionPrete,
    definirSession,
    attendreSession,
  }
})
