# Avancement du chantier connexion / inscription

Branche : `feat/a-connexion`

Dernier commit : `5a9e722`

Date : 30 novembre 2026

Légende : `[x]` fait, `[~]` partiel ou non vérifié, `[ ]` à faire.

> Ce chantier override deux décisions de `todo.md` : la connexion par **SMS** et la connexion **Google** sont désormais demandées explicitement, alors qu’elles étaient classées hors périmètre.

---

## Socle et commun

- [x] Skeleton Vite, TypeScript, ESLint, Prettier, Capacitor
- [x] `src/firebase/config.ts` et connexion Firebase
- [x] Auth Email/Password activée dans la console Firebase
- [x] Constantes, types et thème (`src/theme/variables.css`)
- [x] Routes définies dans `src/router/index.ts` et `IonRouterOutlet`
- [x] Store `useAuthStore` : utilisateur, profil, `estConnecte`, `chargement`, `profilIncomplet`
- [x] Composants communs de saisie : `ChampSaisie`, `MotDePasseMaquette`, `BoutonPrincipal`, `ErrorMessage`
- [x] Utilitaires `normaliserTelephone` et `validerTelephone`
- [x] `lireProfil` dans `src/services/utilisateurs.ts`
- [x] Déconnexion depuis le profil
- [~] Règles Firestore écrites, déploiement non vérifié dans ce chantier
- [~] `usePhotoPicker` présent dans le code, non vérifié ici
- [x] `envoyerResetMotDePasse`
- [ ] `mettreAJourProfil` et `supprimerCompte`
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
- [x] `GoogleAuthProvider` + `signInWithPopup`
- [x] Création du profil au premier login Google
- [x] Profil incomplet → `/profil/modifier`
- [x] Profil existant → `/accueil` ou redirection demandée
- [x] Loading, erreurs françaises et garde anti-double-clic
- [ ] Activer le fournisseur Google dans la console Firebase
- [ ] Configurer l’écran de consentement OAuth et les domaines autorisés
- [ ] Ajouter l’empreinte SHA-1 pour Android/Capacitor
- [ ] Basculer en `signInWithRedirect` si la popup est bloquée sur mobile natif
- [ ] Test avec un vrai compte Google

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

---

## Vérifications

- [x] `npm run lint`
- [x] `npm run typecheck`
- [x] `npm test -- --run` : 77 tests passés
- [x] `npm run build`
- [x] Contrôle navigateur : onglets, formatage, validation, focus, liens, styles, animation, reset
- [x] Aucune erreur console lors des contrôles
- [ ] Parcours bout en bout avec vrais comptes Firebase

---

## Reste à faire sur le projet

- [ ] Compléter le profil : mise à jour et suppression de compte
- [ ] Favoris, signalements et notifications
- [ ] Sélecteurs villes / catégories réutilisables
- [ ] Écrans annonces de la personne B : liste, fiche, publication, mes annonces
- [ ] Vérifier et déployer `firestore.rules` et les index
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
