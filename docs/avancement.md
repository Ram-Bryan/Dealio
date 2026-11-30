# Avancement du chantier connexion / inscription

Branche : `feat/a-auth-profil`

Dernier commit : `5a9e722`

Date : 30 novembre 2026

État de travail : modifications d’authentification et de profil en cours, non commitées.

Légende : `[x]` fait, `[~]` partiel ou non vérifié, `[ ]` à faire.

> Ce chantier override deux décisions de `todo.md` : la connexion par **SMS** et la connexion **Google** sont désormais demandées explicitement, alors qu’elles étaient classées hors périmètre.

---

## Socle et commun

- [x] Skeleton Vite, TypeScript, ESLint, Prettier, Capacitor
- [x] `src/firebase/config.ts` et connexion Firebase
- [x] Auth Email/Password activée dans la console Firebase
- [x] Constantes, types et thème (`src/theme/variables.css`)
- [x] Guide de design (`docs/design_system.md`) aligné sur les tokens du thème actuel
- [x] Routes définies dans `src/router/index.ts` et `IonRouterOutlet`
- [x] Store `useAuthStore` : utilisateur, profil, `estConnecte`, `chargement`, `profilIncomplet`
- [x] Composants communs de saisie : `ChampSaisie`, `MotDePasseMaquette`, `BoutonPrincipal`, `ErrorMessage`
- [x] Utilitaires `normaliserTelephone` et `validerTelephone`
- [x] `lireProfil` dans `src/services/utilisateurs.ts`
- [x] Déconnexion depuis le profil
- [~] Règles Firestore écrites, déploiement non vérifié
- [~] `usePhotoPicker` présent dans le code, non vérifié ici
- [x] `envoyerResetMotDePasse`
- [x] Mise à jour du profil avec `mettreAJourProfil` et complétion après connexion Google
- [ ] Suppression de compte (`supprimerCompte`)
- [ ] `VilleSelect` / `CategorieSelect` dédiés (un `ChampVille` existe)
- [ ] Services favoris, signalements et notifications

---

## A1. Authentification

### Email / mot de passe

- [x] Écran de connexion branché sur la route `/connexion`
- [x] Validation email et mot de passe à la saisie et à la soumission
- [x] Erreur générique unique pour identifiants incorrects
- [x] Redirection sûre via `cibleRedirectionSure`
- [x] Garde anti-double-soumission
- [x] Lien « Mot de passe oublié ? » dans l’en-tête du champ

### Reset du mot de passe — ajout demandé

- [x] Service `sendPasswordResetEmail` avec confirmation identique pour un compte inexistant
- [x] Action `envoyerResetMotDePasse` dans le store, avec `chargement` et erreurs traduites
- [x] Page `/mot-de-passe-oublie` : champ email, validation et message de confirmation
- [x] Loading, garde anti-double-envoi et messages français
- [x] 8 tests dédiés : service et composable
- [ ] Test réel avec une boîte mail et un projet Firebase configuré

### Téléphone — ajout demandé

- [x] Onglet Téléphone par défaut
- [x] Formatage automatique `0341234567` → `34 12 345 67`
- [x] `RecaptchaVerifier` invisible
- [x] `signInWithPhoneNumber` puis `confirmationResult.confirm(code)`
- [x] Erreurs Firebase traduites en français
- [x] Redirection vers `/profil/modifier` si le profil est incomplet
- [ ] Test avec un vrai numéro et un domaine reCAPTCHA autorisé

### Google — ajout demandé

- [x] Bouton Google fonctionnel sur `/connexion` et `/inscription`
- [x] `GoogleAuthProvider` + `signInWithPopup` avec `browserPopupRedirectResolver`
- [x] Création du profil au premier login Google
- [x] Profil incomplet → formulaire `/profil/modifier` obligatoire, y compris après rechargement
- [x] Complétion du profil : nom, téléphone, type de compte, ville et consentement
- [x] Sauvegarde des préférences d’alertes WhatsApp/SMS (désactivées par défaut)
- [x] Profil existant → `/accueil` ou redirection demandée
- [x] Loading, erreurs françaises et garde anti-double-clic
- [x] Erreurs Firestore traduites et erreurs d’écriture remontées à l’utilisateur
- [x] Fournisseur Google activé dans Firebase et domaine `localhost` autorisé
- [x] Connexion Google réelle vérifiée dans le navigateur
- [~] Domaine OAuth de production à vérifier (le flux web sur `localhost` fonctionne)
- [ ] Ajouter l’empreinte SHA-1 pour Android/Capacitor
- [ ] Basculer en `signInWithRedirect` si la popup est bloquée sur mobile natif
- [~] Parcours de complétion Google avec écriture Firestore à retester de bout en bout

---

## Écran `/connexion`

- [x] Reproduction complète de la maquette fournie
- [x] Onglets Téléphone / Adresse Email avec badge « Top Mada »
- [x] Pastille « Antananarivo & Provinces » et « Passer en invité → »
- [x] Carte « Espace Sécurisé » / « Bienvenue sur Dealio »
- [x] Dégradé bleu corrigé : `primary-tint → primary`
- [x] Préfixe Madagascar, opérateurs et aide SMS « via Firebase Phone Auth »
- [x] Note reCAPTCHA invisible et indicateurs de confiance
- [x] Séparateur « ou continuer avec » et bouton Google
- [x] « Personnel ou Pro » dans le panneau email
- [x] « 45 000 acheteurs & annonceurs », bloc Firebase Auth et support WhatsApp
- [x] Champs alignés sur le style de l’écran d’inscription
- [x] `ConnexionPage.vue` à 28 lignes

---

## Écran `/inscription`

- [x] Champs utilisant le même `ChampSaisie` que la connexion
- [x] Icônes Notifications et Profil retirées de l’en-tête
- [x] Bouton Retour fonctionnel vers `/connexion`
- [x] Transition native Ionic sur le retour
- [x] Marque centrée dans l’en-tête
- [x] Bouton Google branché
- [x] Type de compte choisi relié au formulaire et enregistré dans le profil
- [x] Ville principale enregistrée dans le profil
- [x] Consentement et choix d’alertes explicites, décochés par défaut
- [~] Les textes et URL des CGU et de la politique de confidentialité restent à fournir

---

## Profil et complétion

- [x] Page `/profil/modifier` avec formulaire de complétion après connexion Google
- [x] Champs nom, téléphone malgache, type de compte et ville
- [x] Consentement requis, alertes facultatives et désactivées par défaut
- [x] Enregistrement du profil et des préférences dans Firestore
- [x] Affichage du téléphone, de la ville, du type de compte et des alertes dans `/profil`
- [~] Vérification réelle de l’écriture Firestore et déploiement des règles à faire
- [ ] Suppression du compte

---

## Vérifications

- [x] `npm run lint`
- [x] `npm run typecheck`
- [x] `npm test -- --run` : 80 tests passés
- [x] `npm run build` : OK
- [x] Contrôle navigateur refait après les changements du formulaire de complétion
- [x] Connexion Google testée avec un compte réel dans le navigateur
- [ ] Inscription complète et écriture du profil vérifiées de bout en bout avec Firestore
- [ ] Parcours reset par e-mail et connexion SMS vérifiés avec de vrais comptes/numéros

---

## Reste à faire sur le projet

- [ ] Fournir et publier les textes/URL des CGU et de la politique de confidentialité
- [ ] Tester la sauvegarde du profil complété Google et déployer/vérifier `firestore.rules`
- [ ] Suppression de compte
- [ ] Vérifier l’inscription par e-mail avec type, ville et consentements dans Firestore
- [ ] Tester le reset par e-mail et la connexion SMS avec Firebase réel
- [ ] Configurer Google natif Android (empreinte SHA-1 et flux adapté)
- [ ] Favoris, signalements et notifications
- [ ] Sélecteurs villes / catégories réutilisables
- [ ] Écrans annonces de la personne B : liste, fiche, publication, mes annonces
- [ ] Intégration bout en bout et mise à jour du README
- [ ] Ajout Android via `npx cap add android`

---

## Commit clés

- `42580c7` : assemblage de l’écran de connexion et branchement de la route
- `d821c74` : mutualisation de la validation des champs
- `319e636` : déconnexion depuis le profil
- `9d0dd5e` : reproduction complète de la maquette et connexion téléphone
- `5b9b75a` : correction du dégradé de la carte Bienvenue
- `f9dcbaa` : champs alignés sur l’inscription
- `c62cc62` : retrait des actions inutiles et retour actif
- `891092e` : transition native Ionic sur le retour
- `76cd222` : connexion Google sur connexion et inscription
- `b9992d2` : service et store du reset de mot de passe
- `5a9e722` : page de demande de reset
