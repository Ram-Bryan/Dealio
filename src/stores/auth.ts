import { defineStore } from 'pinia'
import { computed, shallowRef, ref } from 'vue'
import type { ConfirmationResult, User } from 'firebase/auth'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '@/firebase/config'
import {
  connecter as connecterService,
  connecterAvecGoogle as connecterGoogleService,
  connecterAvecTelephone as connecterTelephoneService,
  deconnecter as deconnecterService,
  envoyerResetMotDePasse as envoyerResetService,
  inscrire as inscrireService,
  traduireErreurAuth,
  type DonneesInscription,
} from '@/services/auth'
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
      if (!firebaseUser) {
        profil.value = null
        profilIncomplet.value = false
      }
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

  async function inscrire(donnees: DonneesInscription): Promise<void> {
    chargement.value = true
    try {
      const resultat = await inscrireService(donnees)
      profilIncomplet.value = resultat.profilIncomplet
      definirSession(resultat.utilisateur, resultat.profilIncomplet ? null : {
        nom: donnees.nom,
        email: donnees.email,
        telephone: donnees.telephone,
      })
    } catch (erreur) {
      throw new Error(traduireErreurAuth(erreur))
    } finally {
      chargement.value = false
    }
  }

  async function connecter(email: string, motDePasse: string): Promise<void> {
    chargement.value = true
    try {
      const resultat = await connecterService(email, motDePasse)
      profilIncomplet.value = resultat.profilIncomplet
      definirSession(resultat.utilisateur, resultat.profil)
    } catch (erreur) {
      throw new Error(traduireErreurAuth(erreur))
    } finally {
      chargement.value = false
    }
  }

  async function connecterAvecGoogle(): Promise<void> {
    chargement.value = true
    try {
      const resultat = await connecterGoogleService()
      profilIncomplet.value = resultat.profilIncomplet
      definirSession(resultat.utilisateur, resultat.profil)
    } catch (erreur) {
      throw new Error(traduireErreurAuth(erreur))
    } finally {
      chargement.value = false
    }
  }

  async function connecterAvecTelephone(
    resultat: ConfirmationResult,
    code: string,
  ): Promise<void> {
    chargement.value = true
    try {
      const resultatFinal = await connecterTelephoneService(resultat, code)
      profilIncomplet.value = resultatFinal.profilIncomplet
      definirSession(resultatFinal.utilisateur, resultatFinal.profil)
    } catch (erreur) {
      throw new Error(traduireErreurAuth(erreur))
    } finally {
      chargement.value = false
    }
  }

  async function envoyerResetMotDePasse(email: string): Promise<void> {
    chargement.value = true
    try {
      await envoyerResetService(email.trim().toLowerCase())
    } catch (erreur) {
      throw new Error(traduireErreurAuth(erreur))
    } finally {
      chargement.value = false
    }
  }

  async function deconnecter(): Promise<void> {
    chargement.value = true
    try {
      await deconnecterService()
      definirSession(null, null)
      profilIncomplet.value = false
    } catch (erreur) {
      throw new Error(traduireErreurAuth(erreur))
    } finally {
      chargement.value = false
    }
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
    connecter,
    connecterAvecGoogle,
    connecterAvecTelephone,
    deconnecter,
    envoyerResetMotDePasse,
    inscrire,
  }
})
