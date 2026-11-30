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
  completerProfil as completerProfilService,
  inscrire as inscrireService,
  traduireErreurAuth,
  type DonneesProfilACompleter,
  type DonneesInscription,
} from '@/services/auth'
import type { Utilisateur } from '@/types/utilisateur'
import { lireProfil } from '@/services/utilisateurs'

export const useAuthStore = defineStore('auth', () => {
  const utilisateur = shallowRef<User | null>(null)
  const profil = ref<Utilisateur | null>(null)
  const chargement = ref(false)
  const profilIncomplet = ref(false)
  const sessionPrete = ref(false)

  let resoudreSession: (() => void) | undefined
  let promesseSession: Promise<void> | null = null

  const estConnecte = computed(() => utilisateur.value !== null)

  function definirSession(
    donneesUtilisateur: User | null,
    donneesProfil: Utilisateur | null = null,
  ) {
    utilisateur.value = donneesUtilisateur
    profil.value = donneesProfil
  }

  function ecouterSession() {
    onAuthStateChanged(auth, async (firebaseUser) => {
      utilisateur.value = firebaseUser
      if (!firebaseUser) {
        profil.value = null
        profilIncomplet.value = false
      } else if (
        firebaseUser.providerData.some((fournisseur) => fournisseur.providerId === 'google.com')
      ) {
        try {
          const profilGoogle = await lireProfil(firebaseUser.uid)
          profil.value = profilGoogle
          profilIncomplet.value =
            !profilGoogle ||
            !profilGoogle.nom.trim() ||
            !profilGoogle.telephone ||
            !profilGoogle.typeCompte ||
            !profilGoogle.ville ||
            !profilGoogle.conditionsAcceptees
        } catch (erreur) {
          if (import.meta.env.DEV) console.error('Impossible de charger le profil Google :', erreur)
          profil.value = null
          profilIncomplet.value = true
        }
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
      definirSession(
        resultat.utilisateur,
        resultat.profilIncomplet
          ? null
          : {
              nom: donnees.nom,
              email: donnees.email,
              telephone: donnees.telephone,
              typeCompte: donnees.typeCompte,
              ville: donnees.ville,
              alertesWhatsApp: donnees.alertesWhatsApp,
              conditionsAcceptees: donnees.conditionsAcceptees,
            },
      )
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
      if (import.meta.env.DEV) {
        console.error('Échec de la connexion Google :', erreur)
      }
      throw new Error(traduireErreurAuth(erreur))
    } finally {
      chargement.value = false
    }
  }

  async function completerProfil(donnees: DonneesProfilACompleter): Promise<void> {
    const utilisateurConnecte = utilisateur.value
    if (!utilisateurConnecte) throw new Error('Connectez-vous pour compléter votre profil.')

    chargement.value = true
    try {
      profil.value = await completerProfilService(utilisateurConnecte.uid, donnees)
      profilIncomplet.value = false
    } catch (erreur) {
      throw new Error(traduireErreurAuth(erreur))
    } finally {
      chargement.value = false
    }
  }

  async function connecterAvecTelephone(resultat: ConfirmationResult, code: string): Promise<void> {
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
    completerProfil,
    inscrire,
  }
})
