# Répartition des tâches : MVP Dealio

> Suivi d'avancement du chantier connexion / inscription : [docs/avancement.md](./avancement.md)

Deux personnes, **A** et **B**, travaillent en parallèle sur GitHub. Découpage vertical : chacun possède ses écrans **et** ses services. Chacun travaille sur ses fichiers, sans toucher à ceux de l'autre.

| | Personne A | Personne B |
|---|---|---|
| Domaine | Compte, favoris, signalements, notifications, composants de saisie | Annonces : liste, fiche, publication, mes annonces, filtres |

## Déjà fait (rien à refaire)

- Skeleton du projet et configs (Vite, TypeScript, ESLint, Prettier, Capacitor)
- `src/firebase/config.ts`, connexion testée
- Auth Email/Password activé dans la console Firebase
- Firestore créé, collection `categories` remplie (10 catégories)
- `firestore.rules` écrites (à vérifier : déployées ?)
- Constantes (`src/constants/`), types (`src/types/`)
- Thème `src/theme/variables.css`

## Décisions de conception à respecter

| Sujet | Décision |
|---|---|
| Authentification | Email + mot de passe uniquement. Le téléphone est un champ de profil, non vérifié |
| Photos | Base64 dans Firestore (pas de Firebase Storage, plan Blaze exigé) |
| Miniature | Champ `miniature` dans `annonces/{id}` (data URL, environ 320x240) |
| Grandes photos | Sous-collection `annonces/{id}/photos/{photoId}` (`donnees`, `ordre`) |
| Nombre de photos | 0 à 4, limite vérifiée dans Vue |
| Statuts | `publie`, `conclu`, `supprime` |
| Transitions de statut | Règle métier dans le service `changerStatut`, pas dans les constantes |
| Types de transaction | `vente`, `location` (constantes dans le code) |
| Périodicités | `jour`, `semaine`, `mois` |
| Catégories | Collection Firestore `categories` |
| Villes | JSON local `src/data/villes.json`, chargé par import dynamique |
| Signalement | Texte libre, 5 à 500 caractères. Notification in-app au propriétaire, sans révéler le signaleur |
| Suppression d'annonce | Douce uniquement (`statut = supprime`) |
| Prix | Entier (int64), jamais de décimale |

---

## Étape 0 : socle commun (ensemble, 1 session)

À terminer avant de se séparer, sinon les deux se bloquent.

- **0.1 Contrat des services.** Créer les fichiers de `src/services/` avec les noms et signatures de toutes les fonctions listées plus bas. Elles renvoient des données fictives conformes aux types. Chacun remplace ensuite le corps de ses fonctions, sans changer les signatures. Règle commune : toute erreur est une `Error` avec un **message lisible en français**.
- **0.2 Contrat du store d'auth.** Se mettre d'accord sur ce que `useAuthStore` expose : utilisateur connecté, profil, `estConnecte`, `chargement`, `profilIncomplet`. B s'en sert pour le guard et les écrans, A l'implémente.
- **0.3 Routes et navigation.** Définir toutes les routes et le layout à onglets (Accueil, Favoris, Publier, Mes annonces, Profil). Un seul fichier `router/index.ts`, écrit ensemble.
- **0.4 Composants communs.** État de chargement (skeleton), message d'erreur, état vide, champ de formulaire, bouton principal. Un des deux écrit, l'autre relit.
- **0.5 Villes.** Nettoyer le JSON des 1579 lignes vers `src/data/villes.json` (`id` slug stable, `nom`, `district`, `region`). Gérer les homonymes (l'`id` inclut le district).
- **0.6 Git.** Protéger `main`, modèle de Pull Request, convention de branches (`feat/a-...`, `feat/b-...`).
- **0.7 Vérification.** `typecheck`, `lint` et `dev` passent, les règles sont déployées, `.env.local` rempli chez les deux.

### Routes

| Route | Écran | Accès |
|---|---|---|
| `/connexion` | Connexion | public |
| `/inscription` | Inscription | public |
| `/mot-de-passe-oublie` | Mot de passe oublié | public |
| `/accueil` | Liste des annonces | public |
| `/annonces/:id` | Fiche d'annonce | public |
| `/publier` | Publication | connecté |
| `/annonces/:id/modifier` | Modification | connecté, propriétaire |
| `/mes-annonces` | Mes annonces | connecté |
| `/favoris` | Favoris | connecté |
| `/profil` | Profil | connecté |
| `/profil/modifier` | Modifier le profil | connecté |
| `/notifications` | Notifications | connecté |

---

## Personne A : compte, favoris, signalements, composants de saisie

### A1. Authentification

**Écrans** : Connexion, Inscription, Mot de passe oublié.

**Services (`services/auth.ts`)**

- `inscrire` : crée le compte Auth, puis écrit le profil `utilisateurs/{uid}` (nom, téléphone normalisé +261). Si l'écriture du profil échoue, signale l'état « profil incomplet ».
- `connecter` : se connecte, puis charge le profil.
- `deconnecter` : ferme la session et vide le store.
- `envoyerResetMotDePasse` : envoie l'email de réinitialisation.
- `ecouterSession` : à l'ouverture de l'app, restaure l'utilisateur connecté et son profil.
- `traduireErreurAuth` : transforme les codes d'erreur Firebase (mauvais mot de passe, email déjà utilisé, etc.) en messages français.

**Store** : `useAuthStore`, implémente le contrat de 0.2.

**Utilitaires** : `normaliserTelephone` (accepte `034…`, `+26134…`, espaces, renvoie `+261…`) et `validerTelephone`.

### A2. Profil

**Écrans** : Profil, Modifier le profil.

**Services (`services/utilisateurs.ts`)**

- `lireProfil` : lit un profil par uid. B s'en sert pour le téléphone du vendeur.
- `mettreAJourProfil` : modifie nom, téléphone, photo.
- `supprimerCompte` : exigé par Google Play. Ordre : passe les annonces de l'utilisateur à `supprime` (en appelant `changerStatut` de B), supprime favoris, notifications et profil, puis le compte Auth, avec ré-authentification si la connexion est ancienne.

### A3. Favoris

**Écran** : Favoris.

**Services (`services/favoris.ts`)**

- `ajouterFavori` : écrit `favoris/{annonceId}` avec les copies (titre, prix, périodicité, ville, miniature, date).
- `retirerFavori` : supprime le document.
- `estFavori` : indique si une annonce est en favori.
- `listerFavoris` : liste triée du plus récent au plus ancien, paginée.

**Composant livré à B** : `BoutonFavori` (reçoit l'annonce, gère l'état, redirige vers la connexion si l'utilisateur est déconnecté).

### A4. Signalements et notifications

**Écrans** : fenêtre de signalement, Notifications.

**Services**

- `signalerAnnonce` : contrôle le motif (texte libre, 5 à 500 caractères, `trim`). Écrit dans un seul batch le signalement `{annonceId}_{uid}` et, **seulement si elle n'existe pas déjà**, la notification du propriétaire (sans le signaleur). Refuse de signaler sa propre annonce.
- `listerNotifications` : liste les notifications de l'utilisateur.
- `compterNotifications` : alimente le badge.
- `supprimerNotification` : retire une notification vue.

**Composant livré à B** : `ModalSignalement` (ouvert depuis la fiche d'une annonce).

### A5. Composants de saisie réutilisables (livrés à B)

- **`usePhotoPicker`** : ouvre la caméra ou la galerie, limite à 4 photos, compresse (800 px, qualité 0,6), génère la miniature 320x240, permet de retirer et de réordonner. Renvoie les photos prêtes à enregistrer (data URL + ordre) et la miniature.
  - Fichier `utils/image.ts` associé : `compresserImage`, `creerMiniature`, `tailleDataUrl` (refuse au-delà des limites des règles Firestore).
- **`VilleSelect`** : charge `villes.json` par import dynamique au premier affichage, filtre à la saisie sans accent ni casse, affiche « Nom (District) », renvoie `villeId` et `villeNom`.
- **`CategorieSelect`** : lit `categories` une fois, met en cache en mémoire, trie par libellé avec « Autre » en dernier.

**Services** : `services/villes.ts` (`chargerVilles`, `rechercherVilles`) et `services/categories.ts` (`listerCategories`).

### A6. Sécurité et index

- Vérifier et déployer `firestore.rules`, puis tester chaque règle avec le simulateur de la console.
- Propriétaire de `firestore.indexes.json` : B envoie ses requêtes, A crée les index.

---

## Personne B : annonces

### B1. Liste et filtres

**Écran** : Accueil.

**Service (`services/annonces.ts`)**

- `listerAnnonces` : filtre toujours sur `statut = publie`. Accepte catégorie, type de transaction, ville, prix min/max. Pagination par curseur (12 par page). Tri par `publieLe`, ou par prix si un filtre de prix est actif (Firestore impose de trier d'abord sur le champ filtré par plage).

**Composants**

- `CarteAnnonce` : miniature (ou placeholder SVG si absente, à placer dans `src/assets/images/`), titre, prix avec suffixe de périodicité, ville, badge de statut, `BoutonFavori` de A.
- `ModalFiltres` : catégorie, vente/location, prix min/max, ville (via `VilleSelect` de A).

**Utilitaires** : `formaterPrix` (espaces de milliers, « Ar »), `formaterDateRelative`.

**Interface** : défilement infini, pull-to-refresh, état vide, erreur réseau.

### B2. Fiche d'annonce

**Écran** : Détail de l'annonce.

**Service**

- `lireAnnonce` : lit l'annonce, puis ses photos triées par ordre, puis le profil du propriétaire (via `lireProfil` de A) pour le téléphone.

**Interface**

- Galerie de photos, titre, prix, description, localisation, nom du vendeur.
- Badge « Vendue » ou « Louée » selon le type de transaction (`libelleStatut`).
- `BoutonsContact` :
  - `ouvrirWhatsApp` : lien `wa.me` avec message prérempli contenant le titre, numéro normalisé via A.
  - `appeler` : lien `tel:`.
- Bouton « Partager » (Capacitor Share).
- Lien vers `ModalSignalement` de A.
- Masquer « Signaler » et « Contacter » si l'utilisateur est le propriétaire.

### B3. Publication

**Écran** : Publier.

**Service**

- `creerAnnonce` : valide les champs (titre, description, prix entier > 0, périodicité obligatoire pour une location et absente pour une vente, ville, catégorie). Génère l'id à l'avance, puis écrit dans **un seul batch** : l'annonce (avec miniature), la ligne d'historique (`publie`) et les photos. Renvoie l'id.

**Interface** : formulaire avec `CategorieSelect`, `VilleSelect` et `usePhotoPicker` (tous de A), validation en direct, bouton désactivé pendant l'envoi, message de succès puis redirection vers la fiche.

**Accès** : route protégée, redirige vers la connexion si l'utilisateur est déconnecté.

### B4. Mes annonces

**Écrans** : Mes annonces, Modifier l'annonce.

**Services**

- `listerMesAnnonces` : filtre sur `proprietaireId`, exclut `supprime`.
- `modifierAnnonce` : mêmes validations que la création. Si les photos changent, remplace les documents de la sous-collection et la miniature dans un batch.
- `changerStatut` : contient la règle métier des transitions.
  - `publie` vers `conclu` ou `supprime`
  - `conclu` vers `publie` ou `supprime`
  - `supprime` vers rien
  - Écrit le statut et la ligne d'historique dans un batch. Au passage à `supprime`, supprime aussi les photos pour libérer l'espace.

**Interface** : liste avec actions (modifier, marquer vendue ou louée selon le type, republier, supprimer avec confirmation), badge de statut.

---

## Contrat des dépendances croisées

| Qui utilise | Quoi | Fournit |
|---|---|---|
| B | `BoutonFavori`, `ModalSignalement`, `usePhotoPicker`, `VilleSelect`, `CategorieSelect` | A |
| B | `lireProfil`, `normaliserTelephone`, `useAuthStore` | A |
| A | `changerStatut` (suppression de compte) | B |
| B | requêtes à indexer | A crée les index |

Chaque dépendance est couverte par le contrat du socle (0.1 et 0.2) : l'autre peut avancer avec la version fictive.

---

## Intégration (ensemble, étape finale)

1. Remplacer les données fictives du socle par les vrais services.
2. Tester les parcours de bout en bout :
   - inscription et connexion
   - publication avec 0 puis 4 photos
   - consultation d'une fiche
   - favori
   - contact (appel, WhatsApp)
   - signalement, puis notification reçue par le propriétaire
   - marquer conclue, republier, supprimer
   - suppression de compte
3. Passer en revue les messages d'erreur, les états vides et le bouton retour Android.
4. Mettre à jour le README et lancer `npm run build`.

## Conventions de collaboration

- Une branche par fonctionnalité, nom explicite (`feat/a-auth`, `feat/b-publication`).
- Pull Request vers `main`, relue par l'autre personne. Pas de commit direct sur `main`.
- `git pull` sur `main` avant de commencer une tâche.
- **Fichiers partagés** : `router/index.ts`, `types/`, `constants/`, `firestore.rules`, `firestore.indexes.json`, `package.json`, styles globaux. Prévenir l'autre avant de les modifier.
- A est responsable de `src/firebase/`, `services/` (auth, utilisateurs, favoris, signalements, villes, catégories) et des composants de saisie. B est responsable de `services/annonces.ts`, des vues d'annonces et de leurs composants.
- `package-lock.json` se commite toujours. Ne jamais le supprimer pour résoudre un conflit.
- Android (`npx cap add android`) : à faire après l'intégration, par une seule personne, pour éviter les conflits de fichiers générés.

## Points de vigilance

- **Règles Firestore** : les requêtes doivent toujours inclure `where('statut', '==', 'publie')` (liste publique) ou `where('proprietaireId', '==', uid)` (mes annonces), sinon Firestore refuse la requête.
- **Batch de création** : si la création de l'historique ou des photos est refusée au premier test, vérifier d'abord l'usage de `getAfter` dans les règles.
- **Notifications** : écrire la notification seulement au premier signalement (un second `set` sur le même id est un `update`, refusé).
- **Taille des documents** : photo < 400 000 caractères, miniature < 60 000 caractères (limites des règles).
- **Placeholder** : toute annonce sans photo affiche l'image par défaut, y compris dans les favoris.

## Hors périmètre du MVP

Recherches publiées, notifications push, vérification d'agents, filtres avancés par catégorie, recherche texte, connexion Google ou SMS.