# Application de publication d’annonces

Application mobile de petites annonces pour la location et la vente de biens.

## Stack technique

- Ionic Vue pour l’interface mobile
- Firebase Authentication pour l’inscription et la connexion
- Cloud Firestore pour les données de l’application
- Firebase Storage pour les photos (choix retenu pour le MVP, afin de garder les données et fichiers dans le même écosystème)
- Capacitor Camera pour prendre des photos, avec accès à la galerie

Les photos sont compressées avant l’envoi. Firestore conserve leur chemin de stockage et leur ordre d’affichage, pas les fichiers eux-mêmes.

## Fonctionnalités envisagées

- Filtre multicritère
- Consultation et gestion des annonces
- Photos prises avec l’appareil ou sélectionnées dans la galerie
- Favoris
- Profil utilisateur
- Contact du vendeur par téléphone ou WhatsApp
- Recherches publiées par les utilisateurs et notifications selon leurs critères
- Comptes d’agents et demande de vérification d’identité

Les recherches publiées, notifications et comptes d’agents vérifiés sont prévus pour une version ultérieure, après le MVP.

## MVP (v1)

- Inscription et connexion par email ou téléphone avec Firebase Authentication
- Liste des annonces et fiche détaillée
- Création d’une annonce avec 3 à 5 photos (caméra ou galerie, compression avant envoi)
- Filtres simples : catégorie, vente ou location, prix minimum/maximum et ville
- Boutons de contact par WhatsApp et téléphone
- Ajout et retrait de favoris
- Profil minimal et section « Mes annonces » : modifier, supprimer, marquer comme louée ou vendue
- Signalement d’une annonce

## Modèle de données conceptuel

Ce modèle décrit les entités et leurs relations. Il est conceptuel : Firestore est une base NoSQL, donc les collections et documents devront être organisés selon les écrans et requêtes du MVP. Les identifiants de documents Firestore servent d’identifiants. Les règles de sécurité Firestore doivent limiter chaque action au propriétaire concerné et protéger les données personnelles.

### `users/{userId}`

- `name` : nom affiché
- `email` : email, facultatif si l’utilisateur s’inscrit par téléphone
- `phone` : téléphone, facultatif si l’utilisateur s’inscrit par email
- `photoUrl` : URL de la photo de profil, facultative
- `createdAt`, `updatedAt`

L’authentification et les secrets de connexion sont gérés par Firebase Authentication. Aucun mot de passe n’est enregistré dans le profil Firestore.

### `categories/{categoryId}`

- `label` : libellé (par exemple maison, terrain, voiture)
- `active` : catégorie disponible ou non

### `listings/{listingId}`

- `title`, `description`
- `categoryId`, `ownerId`
- `transactionType` : `sale` ou `rent`
- `price` : nombre positif
- `currency` : devise explicite
- `period` : `hour`, `day`, `week` ou `month` pour une location ; absent pour une vente
- `location.city` : ville (obligatoire pour le MVP)
- `location.district` : quartier, facultatif
- `status` : `draft`, `published`, `rented`, `sold` ou `deleted`
- `createdAt`, `updatedAt`, `publishedAt`

Une annonce en location doit avoir une période ; une annonce en vente ne doit pas en avoir. Seul son propriétaire peut la modifier ou la supprimer. Les changements de statut autorisés sont : brouillon vers publiée ; publiée vers louée/vendue ou supprimée ; une annonce louée ou vendue peut être republiée par son propriétaire après mise à jour. Une annonce supprimée est masquée des listes publiques.

### Photos d’annonce

Les fichiers sont enregistrés dans Firebase Storage, sous un chemin associé à l’annonce. Chaque photo est décrite par un objet dans `listings/{listingId}.photos` :

- `storagePath` : chemin du fichier dans Storage
- `url` : URL de téléchargement, si nécessaire à l’affichage
- `order` : position d’affichage, unique dans l’annonce

Une annonce du MVP contient de 3 à 5 photos. La suppression d’une photo ou d’une annonce doit aussi traiter les fichiers correspondants dans Storage.

### Favoris

Collection conceptuelle `favorites` contenant `userId`, `listingId` et `createdAt`. Le couple `(userId, listingId)` est unique : un utilisateur ne peut enregistrer qu’une fois la même annonce. En pratique, un identifiant déterministe construit à partir de ces deux identifiants peut garantir cette unicité dans Firestore.

### Signalements

Collection `reports` contenant `listingId`, `reporterId`, `reason`, `createdAt` et `status` (`pending`, `reviewed`, `dismissed`). Un utilisateur ne peut signaler qu’une annonce publiée ; les signalements sont visibles uniquement par les personnes autorisées à les traiter.

### Historique des statuts (facultatif pour le MVP)

Si un historique est nécessaire, enregistrer chaque changement dans une sous-collection `listings/{listingId}/statusHistory` avec `status` et `createdAt`. Le champ `status` du document annonce reste la source de vérité pour son état courant.

## Hors périmètre du MVP

- Publication de recherches (achat ou location) avec critères spécifiques par catégorie
- Notifications liées aux recherches
- Demande et vérification du statut d’agent (ex. contrôle de pièce d’identité)
- Filtres avancés et localisation plus précise
