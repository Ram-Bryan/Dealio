# Cahier des Charges & Spécifications MVP - Application Mobile de Petites Annonces

## 1. Contexte & Stack Technique
- **Plateforme cible** : Application mobile (Ionic Vue, Capacitor)
- **Authentification** : Firebase Authentication (Email / Téléphone)
- **Base de données & Fichiers** : Cloud Firestore & Firebase Storage
- **Caméra** : Capacitor Camera (Capture directe & Galerie)
- **Région cible/Format** : Numéros au format Madagascar (+261...), Ariary (MGA) / devises locales.

## 2. Modèle de Données Firestore (MVP)
- `categories/{categorieId}` : maison, terrain, voiture (avec icônes Ionicons).
- `utilisateurs/{uid}` : nom, email, téléphone (+261...), urlPhoto.
- `utilisateurs/{uid}/favoris/{annonceId}` : titre, prix, periodicité, villeNom, creeLe.
- `annonces/{annonceId}` :
  - `proprietaireId`, `proprietaireNom`
  - `titre`, `description`, `categorieId`, `typeTransaction` ('vente' | 'location')
  - `prix`, `periodicite` ('heure' | 'jour' | 'semaine' | 'mois' - location seulement)
  - `localisation` : `{ villeId, villeNom }`
  - `statut` : 'brouillon' | 'publie' | 'loue' | 'vendu' | 'supprime'
  - `publieLe`, `miniature`, `creeLe`, `modifieLe`
- `annonces/{annonceId}/photos/{photoId}` : donnees base64 / storagePath, ordre (1 à 4 photos max).
- `signalements/{annonceId}_{uid}` : 1 par utilisateur, motif, traite.
- `utilisateurs/{uid}/notifications/{notificationId}` : type ('annonce_signalee'), annonceId, titre.

## 3. Périmètre MVP des Écrans UI
1. **Écran d'Accueil & Découverte (`/tabs/explore`)** : Barre de recherche, filtres rapides (Vente / Location, Catégories, Villes, Budget), grille/liste des annonces avec badges de statut et prix.
2. **Détail de l'Annonce (`/annonces/:id`)** : Carrousel 1 à 4 photos, fiche descriptive, détails transaction (périodicité si location), informations vendeur, actions directes (Appel + WhatsApp), mise en favoris et bouton de signalement.
3. **Création d'Annonce (`/annonces/nouvelle`)** : Formulaire par étapes Ionic : sélecteur Vente/Location, catégorie, titre/prix/période, ville, upload 3 à 4 photos (avec prévisualisation, recadrage 4:3 et indicateur de compression).
4. **Mes Annonces & Gestion (`/profil/mes-annonces`)** : Onglets par statut (Publiées, Louées/Vendues, Brouillons), actions de statut (marquer vendue/louée, republier, modifier, supprimer).
5. **Favoris & Profil (`/tabs/favoris` & `/tabs/profil`)** : Liste des favoris sauvegardés et gestion du compte utilisateur (Firebase Auth, coordonnées).