# Répartition des tâches — MVP Dealio

Ce document répartit le développement du MVP entre deux personnes. La répartition suit la conception de [conception.md](conception.md) et sépare les responsabilités principales pour faciliter le travail en parallèle.

## Personne 1 — Firebase, données et compte utilisateur

### Mise en place

- Configurer Firebase Authentication, Firestore et Storage à partir des variables d’environnement.
- Vérifier que les fichiers de configuration ne contiennent pas de secrets committés.
- Définir les types partagés pour les utilisateurs, annonces, photos, favoris et signalements.
- Proposer et documenter la structure des collections Firestore et les index nécessaires.

### Fonctionnalités

- Inscription, connexion et déconnexion par email ou téléphone selon la configuration retenue.
- Création et mise à jour du profil minimal.
- Services d’accès aux annonces : création, lecture, modification, suppression logique et changement de statut.
- Envoi et suppression des photos dans Firebase Storage, avec les métadonnées nécessaires dans Firestore.
- Ajout et retrait des favoris, avec un identifiant déterministe pour éviter les doublons.
- Création des signalements.
- Règles de sécurité Firestore et Storage : accès propriétaire, données publiques nécessaires à la consultation, opérations réservées aux utilisateurs connectés.

### Livrables

- Services Firebase documentés et utilisables par les vues/composables.
- Types de données partagés.
- Règles de sécurité et index Firestore requis.
- Parcours d’authentification utilisable dans l’application.

## Personne 2 — Interface et parcours annonces

### Mise en place

- Définir les routes et la navigation principale Ionic Vue.
- Créer les composants d’interface communs : état de chargement, message d’erreur/vide, carte d’annonce et formulaire de champ.
- Préparer les vues et leur présentation responsive mobile.

### Fonctionnalités

- Liste des annonces et fiche détaillée.
- Formulaire de création et modification d’annonce avec validation des champs.
- Sélection de 3 à 5 photos depuis la caméra ou la galerie, compression avant envoi et aperçu/réorganisation.
- Filtres MVP : catégorie, vente/location, prix min/max et ville.
- Parcours « Mes annonces » : lister, modifier, supprimer et marquer louée/vendue.
- Affichage et interaction des favoris.
- Boutons de contact du vendeur par appel et WhatsApp.
- Formulaire de signalement.
- États d’interface pour les utilisateurs connectés et déconnectés.

### Livrables

- Vues et composants du MVP.
- Formulaires avec validation côté interface.
- Intégration Capacitor Camera/Gallery.
- Parcours utilisateur navigable de bout en bout, connecté aux services fournis par la personne 1.

## Travail commun

Les deux personnes se mettent d’accord avant l’implémentation sur les éléments suivants :

- Noms et types des champs Firestore, valeurs possibles des statuts et conventions de date.
- Signatures des services (arguments, résultats et erreurs) et types TypeScript partagés.
- Routes, paramètres de navigation et règles d’accès aux vues.
- Format de prix et devise affichée.
- Politique de suppression des annonces et de leurs photos.

Chaque personne peut créer des données temporaires ou des mocks pour avancer sans attendre l’autre. Les mocks doivent respecter les types partagés afin de faciliter leur remplacement.

## Ordre de travail et intégration

1. **Démarrage commun** : valider les types, la structure Firestore, les routes et les signatures des services.
2. **Travail en parallèle** : la personne 1 met en place les services et l’authentification ; la personne 2 construit les vues avec des données temporaires.
3. **Intégration** : connecter les vues aux services, puis vérifier ensemble les parcours inscription, publication, consultation, favori, contact et signalement.
4. **Finalisation** : relire les règles de sécurité, traiter les erreurs et états vides, et mettre à jour le README si les étapes de configuration ont changé.

## Conventions de collaboration

- Une branche par fonctionnalité, avec des noms explicites, par exemple `feat/firebase-auth` et `feat/listing-pages`.
- Éviter de modifier simultanément les mêmes fichiers. La personne 1 est responsable de `src/firebase/` et des services de données ; la personne 2 est responsable des vues, composants et styles.
- Les fichiers partagés (types, routes, configuration et styles globaux) sont discutés avant modification.
- Intégrer les changements fréquemment pour révéler tôt les écarts d’interface entre services et vues.

## Hors répartition du MVP

Les recherches publiées, notifications, vérification d’agents et filtres avancés restent hors du périmètre de cette répartition. Ils pourront être répartis après la livraison de la v1.
