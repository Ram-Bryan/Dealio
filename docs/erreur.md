# 🐛 Inventaire complet des erreurs — Dealio

## 🔴 Critique — casse ou fait planter

| # | Fichier(s) | Erreur |
|---|-----------|--------|
| 1 | `ProfilView.vue` | Fichier tronqué : import `useNotificationsStore` non fermé, `<script setup>` non terminé. Variables `theme`, `lienSupport`, `deconnecter`, `demanderSuppression`, `nomAffiche`, `initiale`, `photoProfil`, `telephoneProfil`, `emailProfil`, `photoErreur` utilisées dans le template mais jamais définies. |
| 2 | `favoris.ts` | Pagination cassée : `orderBy('creeLe', 'desc')` absent de la query, tri fait en mémoire après `limit()`. Le curseur `snapshot.docs.at(-1)` pointe sur un doc qui n'est pas le dernier trié → page suivante renvoie doublons ou saute des favoris. |
| 3 | `signalements.ts` | Toutes les erreurs métier sont écrasées : un `catch` unique masque "Cette annonce n'existe plus", "Vous ne pouvez pas signaler votre propre annonce". |
| 4 | `utilisateurs.ts` | `supprimerCompte` supprime Firestore AVANT Firebase Auth. Si `deleteUser` échoue, profil/favoris/notifs/annonces déjà supprimés → utilisateur orphelin, non reconnectable. |
| 5 | `DetailView.vue` | Zoom photo cassé : `.hero-image` n'a aucun `@click="ouvrirZoom(photoHero)"`. La fonction existe mais jamais câblée. |
| 6 | `MesAnnoncesView.vue` | Erreur silencieuse : `charger()` a `catch { annonces.value = [] }` → échec réseau affiche "Aucune annonce" au lieu d'`ErrorMessage`. |
| 7 | `AuthView.vue` | Open redirect : `router.replace(String(route.query.redirection \|\| '/accueil'))` ne valide pas que c'est un path interne. |
| 8 | `AuthView.vue` + `auth.ts` | Double écriture non atomique : `inscrire()` crée Firebase Auth puis `setDoc`. Si `setDoc` échoue, utilisateur Auth sans profil, aucun chemin de reprise. |
| 9 | `annonces.ts` | `listerMesAnnonces` charge TOUT puis filtre côté client (`.filter(statut !== 'supprime')`). Coûteux et retourne moins d'items que `pageSize` sans indication. |
| 10 | `AccueilView.vue` | Recherche purement client : filtre uniquement la page courante (12 annonces). "villa" ne voit que les villas des 12 premières. |
| 11 | `ModalSignalement.vue` | Pas de focus trap : `<Teleport to="body">` custom sans piège à focus → Tab sort de la modale. WCAG 2.4.3 + 2.1.2. |

## 🟠 Majeur — bug visible / UX dégradée

| # | Fichier(s) | Erreur |
|---|-----------|--------|
| 12 | `annonces.ts` | `changerStatut` ne valide pas `de` contre la valeur réelle en base. Race possible → transition invalide acceptée. |
| 13 | `annonces.ts` | `changerStatut` reset `publieLe` au republish, comportement non documenté. |
| 14 | `annonces.ts` | `listerAnnonces` filtre mort : query `where('statut','==','publie')` + `.filter(statut !== 'supprime')` ne matche jamais. |
| 15 | `annonces.ts` | `modifierAnnonce` ne préserve pas `proprietaireNom` / `publieLe` en base. Cache et DB divergent. |
| 16 | `annonces.ts` | `supprimerMesAnnonces` ne supprime pas la sous-collection `photos`. |
| 17 | `AuthView.vue` | `agirGoogle` ne valide pas nom/email en mode inscription avant l'appel Firebase. |
| 18 | `auth.ts` | `inscrire()` ne valide ni `nom` ni format `email`. Incohérent avec `utilisateurs.mettreAJourProfil`. |
| 19 | `notifications.ts` + `NotificationsView.vue` | Filtre "Annonces" ne filtre rien : retourne la même liste que "toutes". |
| 20 | `NotificationsView.vue` | `toutMarquerLu` fire-and-forget : pas d'await → échec Firestore silencieux, state local désynchronisé. |
| 21 | `BoutonFavori.vue` | Pas de retour après login : `router.push('/connexion')` sans `?redirection=`. |
| 22 | `BoutonFavori.vue` | Pas de loading / debounce sur `basculer` : double-tap → deux appels concurrents. |
| 23 | `VilleSelect.vue` | Pas de debounce + pas de watch sur `modelValue`. Frappe = `getDocs` complet à chaque caractère. |
| 24 | `VilleSelect.vue` | Dropdown ne se ferme pas au blur. |
| 25 | `ModalFiltres.vue` | `--height: 92%` casse sur mobile avec barre URL (iOS Safari). Utiliser `92dvh`. |
| 26 | `categories.ts` | Cache mutable : `cache.sort()` mute la référence stockée. |
| 27 | `signalements.ts` | `setDoc` au lieu de `create` : 2ᵉ tentative écrase le signalement original. |
| 28 | `FavorisView.vue` | Aucune pagination : utilisateur avec 20 favoris en voit 12. |
| 29 | `ModalSignalement.vue` | Pas de scroll lock : contenu derrière scrollable. |
| 30 | `ModalSignalement.vue` | CSS `Transition` mort : `.sheet-enter-*` / `.sheet-leave-*` déclarés mais aucun `<Transition>` dans le template. |
| 31 | `variables.css` | Dark mode n'override pas `--ion-color-*`. Composants Ionic natifs restent en bleu clair sur fond sombre. |
| 32 | `global.css` | `.chip`, `.app-btn`, `.icon-button` sans `:focus-visible`. WCAG 2.4.7. |
| 33 | `CarteAnnonce.vue`, `FavorisView.vue`, `MesAnnoncesView.vue`, `NotificationsView.vue`, `AccueilView.vue` | Cards `role="button"` sans `@keydown.space.prevent` : barre espace ne déclenche pas l'action. |
| 34 | `AuthSignupView.vue` | `hide-icon` passé à `TelephoneInput` mais prop non déclarée. Attribut HTML inerte. |
| 35 | `DetailView.vue` | `photoContactErreur` jamais réinitialisé : une fois `true`, l'avatar reste en initiale pour toute la vie du composant. |
| 36 | `EditProfilView.vue` | `mettreAJourProfil` renvoie la photo inchangée même sans modif → DataUrl 400 Ko poussée à chaque save. |

## 🟡 Moyen — robustesse / cohérence

| # | Fichier(s) | Erreur |
|---|-----------|--------|
| 37 | `SkeletonLoading.vue` | `aspect-ratio` incohérent avec `CarteAnnonce`. `.skeleton-media` fixe `height: 190px`, la vraie carte utilise `aspect-ratio: 4/3`. Layout shift. |
| 38 | `CarteAnnonce.vue` | Prix sans `overflow: hidden` : `white-space: nowrap` sur prix long déborde au lieu d'être tronqué. |
| 39 | `CarteAnnonce.vue` | Pas de `:hover` desktop (seulement `:active` + `:focus-visible`). |
| 40 | `TelephoneInput.vue` | Code mort : `callOutline` importé, `.phone-icon` / `.country-name` en CSS, jamais utilisés. |
| 41 | `FormField.vue` | `$event.target.value` au lieu de `$event.detail.value` (contrat Ionic pour `ion-input`). |
| 42 | `FormField.vue` | `type="number"` autorise `-` / `e`, pas de `step` ni `inputmode` forcé. |
| 43 | `annonces.ts` | `FiltresAnnonces` accepte `villeNom` mais ne l'utilise jamais dans la query. |
| 44 | `DetailView.vue` | `changerStatut(id, undefined, ...)` possible si `annonce.statut` legacy manquant. |
| 45 | `annonces.ts` | Pas de validation taille / format `photos[].donnees`. Image > 10 Mo possible dans Firestore. |
| 46 | `favoris.ts` | Import `auth` dupliqué (deux lignes `from '@/firebase/config'`). |
| 47 | `signalements.ts` | ID de notif `${annonceId}_signalee` : plusieurs signalements = même doc, écrasement. |
| 48 | `auth.ts` | `connecter` ne valide pas le format email avant l'appel Firebase. |
| 49 | `usePhotoPicker.ts` | `<input type="file">` créé à la volée, jamais `remove()`. |
| 50 | `usePhotoPicker.ts` | `compresserImage(dataUrl)` sans width, incohérent avec `EditProfilView.vue` qui passe `640`. |
| 51 | `notifications.ts` | `includeMetadataChanges: true` génère des re-renders inutiles sur mobile. |
| 52 | `notificationsSysteme.ts` | `window.Notification.requestPermission()` sans feature check défensif dans `demanderPermissionSysteme`. |
| 53 | `BoutonFavori.vue` | `void synchroniser()` : erreurs avalées silencieusement, pas de feedback Firestore. |
| 54 | `ModalSignalement.vue` | `aria-describedby` manquant sur `report-textarea` (a `aria-invalid` mais pas de lien vers le message). |
| 55 | `CategorieSelect.vue` | Pas de bouton "Réessayer" en cas d'erreur de chargement. |
| 56 | `categories.ts` | Pas de `charger(force)` : impossible de rafraîchir sans reload complet. |
| 57 | `MotDePasseOublieView.vue` | `pret` démarre à `false`, mis à `true` dans `onIonViewWillEnter`. Si monté déjà visible, rien ne s'affiche. |
| 58 | `MesAnnoncesView.vue` | Changement d'onglet forcé après conclure : déplace l'utilisateur sans qu'il l'ait demandé. |
| 59 | `PlaceholderView.vue` | Texte "à implémenter" visible en prod si la route est montée. |
| 60 | `VilleSelect.vue` | Pas de `<label for>` : label visible mais non relié à l'input. |

## ⚪ Mineur — cosmétique / code smell

| # | Fichier(s) | Erreur |
|---|-----------|--------|
| 61 | `FavorisView.vue` | Couleurs de badges hardcodées (`#fef0c7`, `#b45309`) au lieu des tokens `--app-amber-soft` / `--app-amber`. |
| 62 | `DetailView.vue` | `.hero-pagination .counter` : `background: rgba(15,23,42,0.62)` en dur. |
| 63 | `DetailView.vue` | `.owner-check` utilise `--app-accent` (contraste faible en dark) au lieu de `--app-accent-strong`. |
| 64 | `CarteAnnonce.vue` | `TYPES_TRANSACTION[annonce.typeTransaction].libelle` sans garde `?.`. Crash si donnée legacy invalide. |
| 65 | `TelephoneInput.vue` | `aria-expanded` manquant sur `.country-trigger`. |
| 66 | `AuthView.vue` | `mode` computed basé sur `route.name` : si `undefined` (transition), affiche brièvement login pendant navigation inscription → connexion. |
| 67 | `AccueilView.vue` | `curseur` en `let` module-level au lieu de `ref`. |
| 68 | `villes.ts` | `rechercherVilles` filtre linéaire sur 1500+ communes à chaque frappe. |
| 69 | `notificationsSysteme.ts` | `identifiantLocal` par hash simple : collision possible entre deux event keys. |
| 70 | `notificationsSysteme.ts` | Clé `v2` sans migration depuis `v1`, utilisateurs existants revoient la popup une fois. |
| 71 | `annonces.ts` | `vers === 'conclu' && de === 'conclu'` redondant après vérification `autorise`. |
| 72 | `annonces.ts` | Cache `Map` module-level non borné, pas d'éviction LRU. |
| 73 | `annonces.ts` | `cachePhotos` non vidé au `supprime`. |
| 74 | `signalements.ts` | Message `permission-denied` = "déjà signalé" : la règle Firestore peut aussi rejeter pour d'autres raisons. |
| 75 | `BoutonFavori.vue` | `void router.push('/connexion')` avale les erreurs de navigation. |
| 76 | `CarteAnnonce.vue` | `role="button"` sans `@keydown.enter.prevent` sur `<article>` : double déclenchement possible selon navigateur. |

## 📊 Bilan

| Sévérité | Nombre | Effort estimé |
|----------|--------|---------------|
| 🔴 Critique | 11 | ~6–8 h |
| 🟠 Majeur | 25 | ~10–14 h |
| 🟡 Moyen | 24 | ~4–6 h |
| ⚪ Mineur | 16 | ~1–2 h |
| **Total** | **76** | **~20–30 h** |

## 🎯 Ordre d'attaque suggéré

1. `ProfilView.vue` (#1) — bloque tout
2. `utilisateurs.ts` (#4) + `auth.ts` (#8) — perte de données
3. `favoris.ts` (#2) + `annonces.ts` (#9) + `AccueilView.vue` (#10) — pagination et recherche cassées
4. `signalements.ts` (#3) + `DetailView.vue` (#5) + `MesAnnoncesView.vue` (#6) — erreurs UX visibles
5. `AuthView.vue` (#7) + `ModalSignalement.vue` (#11) — sécurité et a11y
6. Le reste par batch cohérent