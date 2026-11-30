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

- Inscription et connexion par email ou par Google (GoogleAuthProvider ou signInWithPopup) avec Firebase Authentication
- Liste des annonces et fiche détaillée
- Création d’une annonce avec 3 à 5 photos (caméra ou galerie, compression avant envoi)
- Filtres simples : catégorie, vente ou location, prix minimum/maximum et ville
- Boutons de contact par WhatsApp et téléphone
- Ajout et retrait de favoris
- Profil minimal et section « Mes annonces » : modifier, supprimer, marquer comme louée ou vendue
- Signalement d’une annonce, avec notification.
- Inscription et connexion par google ou email/mdp


## Modèle de données conceptuel

Ce modèle décrit les entités et leurs relations. Il est conceptuel : Firestore est une base NoSQL, donc les collections et documents devront être organisés selon les écrans et requêtes du MVP. Les identifiants de documents Firestore servent d’identifiants. Les règles de sécurité Firestore doivent limiter chaque action au propriétaire concerné et protéger les données personnelles.

Seule categories/{categorieId} est a remplir directement dans Firestore

categories/{categorieId}                     ids : maison, terrain, voiture
  libelle (string)
  icone? (string)                            nom Ionicons

utilisateurs/{uid}                           uid = id Firebase Auth
  nom (string)
  email? (string)                            copie facultative
  telephone (string)                         format +261...
  urlPhoto? (string)

utilisateurs/{uid}/favoris/{annonceId}       uid et annonceId dans le chemin
  titre (string)                             copie
  prix (number)                              copie indicative
  periodicite? (string)                      copie, location seulement
  villeNom (string)                          copie
  creeLe (timestamp)                         miniature déduite de l'annonceId

annonces/{annonceId}                         id auto-généré
  proprietaireId (string)                    uid
  proprietaireNom (string)                   copie pour les cartes
  titre (string)
  description (string)
  categorieId (string)
  typeTransaction (string)                   constante : 'vente' | 'location'
  prix (number)
  periodicite? (string)                      'heure' | 'jour' | 'semaine' | 'mois' ; location seulement
  localisation (map)
    villeId (string)                         filtre
    villeNom (string)                        affichage
  statut (string)                            constante, état COURANT : 'brouillon' | 'publie' | 'loue' | 'vendu' | 'supprime'
  publieLe? (timestamp)                      absent tant que brouillon
  miniature? (string)                        data URL base64 ~320x240, 10-20 Ko ; absente si aucune photo
  creeLe (timestamp)
  modifieLe (timestamp)

annonces/{annonceId}/photos/{photoId}        id auto-généré, annonceId dans le chemin
  donnees (string)                           data URL base64 (~800 px, JPEG qualité 0,6)
  ordre (int64)

annonces/{annonceId}/historiqueStatuts/{historiqueId}    id auto-généré
  statut (string)
  creeLe (timestamp)
  auteurId (string)                          uid

signalements/{annonceId}_{uid}               1 signalement par utilisateur et par annonce
  annonceId (string)
  signaleurId (string)                       uid
  motif (string)
  traite (boolean)                           false à la création
  creeLe (timestamp)

utilisateurs/{uid}/notifications/{notificationId}     id auto-généré
  type (string)                  constante : 'annonce_signalee'
  annonceId (string)
  annonceTitre (string)          copie pour l'affichage
  creeLe (timestamp)

Si on utilise la route signalements/{annonceId}_{uid}  pour afficher la liste de notification de signalement, alors l'utilsateur signalee saura qui l'a signale a cause de signaleurId dans les attributs. Alors il faut creer une nouvelle route: utilisateurs/{uid}/notifications/{notificationId} 

Une annonce en location doit avoir une période ; une annonce en vente ne doit pas en avoir. Seul son propriétaire peut la modifier ou la supprimer. Les changements de statut autorisés sont : brouillon vers publiée ; publiée vers louée/vendue ou supprimée ; une annonce louée ou vendue peut être republiée par son propriétaire après mise à jour. Une annonce supprimée est masquée des listes publiques.

### Photos d’annonce

Les fichiers sont enregistrés dans Firebase Storage, sous un chemin associé à l’annonce. Chaque photo est décrite par un objet dans `annonces/{annonceId}.photos` :

- `storagePath` : chemin du fichier dans Storage
- `url` : URL de téléchargement, si nécessaire à l’affichage
- `order` : position d’affichage, unique dans l’annonce

Une annonce du MVP contient de 3 à 5 photos. La suppression d’une photo ou d’une annonce doit aussi traiter les fichiers correspondants dans Storage.

### Favoris

Collection conceptuelle `favorites` contenant `userId`, `annonceId` et `createdAt`. Le couple `(userId, annonceId)` est unique : un utilisateur ne peut enregistrer qu’une fois la même annonce. En pratique, un identifiant déterministe construit à partir de ces deux identifiants peut garantir cette unicité dans Firestore.

### Signalements

Collection `reports` contenant `annonceId`, `reporterId`, `reason`, `createdAt` et `status` (`pending`, `reviewed`, `dismissed`). Un utilisateur ne peut signaler qu’une annonce publiée ; les signalements sont visibles uniquement par les personnes autorisées à les traiter.

### Historique des statuts (facultatif pour le MVP)

Si un historique est nécessaire, enregistrer chaque changement dans une sous-collection `annonces/{annonceId}/statusHistory` avec `status` et `createdAt`. Le champ `status` du document annonce reste la source de vérité pour son état courant.

## Hors périmètre du MVP

- Publication de recherches (achat ou location) avec critères spécifiques par catégorie
- Notifications liées aux recherches
- Demande et vérification du statut d’agent (ex. contrôle de pièce d’identité)
- Filtres avancés et localisation plus précise

## Contraintes
### Photos:
- Si jamais une annonce n'a pas de photo, on prend src/assets/images/placeholder-annonce.svg comme photo par defaut
- Photo : largeur max 800 px, JPEG qualité 0,6, soit 60 à 100 Ko en binaire, donc 80 à 135 Ko en base64.
- Miniature : 320 × 240 (ratio 4:3), qualité 0,6, soit 10 à 20 Ko.
- Maximum 4 photos par annonce (le nombre se vérifie dans le formulaire Vue, les règles ne peuvent pas compter les documents d'une sous-collection).

### Data:
Pas d'appel API, les data de ville se garde dans src/data/data.json. La structure du json est dans structure.md