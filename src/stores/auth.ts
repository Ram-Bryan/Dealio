import { defineStore } from 'pinia'
import { computed, shallowRef, ref } from 'vue'
import type { User } from 'firebase/auth'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '@/firebase/config'
import type { Utilisateur } from '@/types/utilisateur'
import { lireProfilUtilisateur } from '@/services/auth'

export const useAuthStore = defineStore('auth', () => {
  const utilisateur = shallowRef<User | null>(null)
  const profil = ref<Utilisateur | null>(null)
  const chargement = ref(false)
  const profilIncomplet = ref(false)
  const sessionPrete = ref(false)
  const emailVerifie = ref(false)

  let resoudreSession: (() => void) | undefined
  let promesseSession: Promise<void> | null = null

  const estConnecte = computed(() => utilisateur.value !== null)
  const estEmailVerifie = computed(() => emailVerifie.value)

  function definirSession(donneesUtilisateur: User | null, donneesProfil: Utilisateur | null = null) {
    utilisateur.value = donneesUtilisateur
    profil.value = donneesProfil
    emailVerifie.value = donneesUtilisateur?.emailVerified === true
  }

  function rafraichirEtatUtilisateur(donneesUtilisateur: User): void {
    utilisateur.value = donneesUtilisateur
    emailVerifie.value = donneesUtilisateur.emailVerified === true
  }

  function ecouterSession() {
    onAuthStateChanged(auth, async (firebaseUser) => {
      utilisateur.value = firebaseUser
      emailVerifie.value = firebaseUser?.emailVerified === true
      profil.value = firebaseUser ? await lireProfilUtilisateur(firebaseUser.uid) : null
      profilIncomplet.value = Boolean(firebaseUser && !profil.value)
      chargement.value = false
      sessionPrete.value = true
      resoudreSession?.()
      resoudreSession = undefined
    })
  }

  function attendreSession(): Promise<void> {
    if (sessionPrete.value) return Promise.resolve()

    if (!navigator.onLine) {
      sessionPrete.value = true
      return Promise.resolve()
    }

    promesseSession ??= new Promise((resolve) => {
      resoudreSession = resolve
      window.setTimeout(() => {
        if (!sessionPrete.value) {
          sessionPrete.value = true
          resoudreSession?.()
          resoudreSession = undefined
        }
      }, 2500)
    })

    return promesseSession
  }

  ecouterSession()

  return {
    utilisateur,
    profil,
    estConnecte,
    estEmailVerifie,
    chargement,
    profilIncomplet,
    sessionPrete,
    definirSession,
    rafraichirEtatUtilisateur,
    attendreSession,
  }
})
