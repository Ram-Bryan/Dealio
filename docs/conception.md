# Application de publication de location

Stack: 
ionic Vue + firebase + capacitor (camera) + cloudflare ou supabase(pour les images)
Fonctionnalites:
- Filtre multicritere 
- CRUD annonces:
  - Lister les annonces
  - Fiche de annonces
  - Creer une annonce: + prendre photo
- Peut mettre en favoris les annonces
- Liste des annonces en favoris
- Liste des recherches des utilisateur(un utilisateur peut publier ce qu'il veut rechercher a acheter ou a louer(criteres: seuil prix minimum + criteres particuliers pour chaque categorie(terrain,maison,voiture)))
- Profil(utilisateur)
- Notification:?(un utilisateur est notifie par rapport a ses criteres de recherche)
- Contacter le vendeur (Whatsapp ou Telephone)
- Un utilisateur peut devenir agent(Peut publier des annonces. Il peut demander a etre verifie(CIN,...))

  # MVP: (v1)
  - Inscription/connexion simple (téléphone ou email)
  - Lister les annonces avec une fiche détaillée
  - Créer une annonce avec 3 à 5 photos (caméra + galerie, avec compression avant envoi)
  - Filtre simple : catégorie, vente, prix min/max, ville
  - Bouton « Contacter » (WhatsApp + appel)
  - Favoris
  - Profil minimal + « mes annonces » (modifier, supprimer, marquer comme loué/vendu)
  - Signaler une annonce

  ### Conception BD:
  - Utilisateur(**id**,nom,email,pwd,telephone,nom_pdp)
  - Categorie(**id**,libelle)
  - Annonce(**id**,description,titre,#id_categorie,date_publication,prix,periodicite(heure,jour,semaine,mois)(nullable pour vente),#id_utilisateur,localisation(ville),#id_type_transaction)
  - Type_transaction(**id**,libelle)
  - statut_annonce(**id**,**#id_annonce**,**#id_statut**,date)
  - Photo(**id**, #id_annonce, nom, ordre)
  - Favoris(**id**, **#id_annonce**, **#id_utilisateur**)
  - Statut(**id**, libelle(brouillon,publie,supprime,loue,vendu))
  - Signalement(id, #id_annonce, #id_utilisateur, motif, date, traite)