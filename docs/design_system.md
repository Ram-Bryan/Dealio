# Design System Dealio

Référence des composants actuellement utilisés dans l’interface Ionic Vue.

**Style :** clair, rassurant et mobile-first. Fond bleu très pâle, surfaces blanches, bleu nuit pour les actions principales et vert pour les états positifs.

## Couleurs

| Rôle             | Valeur    | Usage                                   |
| ---------------- | --------- | --------------------------------------- |
| Primaire         | `#00236F` | Boutons, liens et éléments sélectionnés |
| Secondaire       | `#006C49` | Indicateurs positifs et opt-in          |
| Alerte           | `#EF9900` | Avertissements et mises en avant        |
| Erreur           | `#BA1A1A` | Erreurs et actions destructives         |
| Texte            | `#0B1C30` | Titres et contenu principal             |
| Texte secondaire | `#444651` | Descriptions et aides                   |
| Fond             | `#F8F9FF` | Fond des pages                          |
| Surface          | `#FFFFFF` | Cartes et champs                        |
| Conteneur        | `#E5EEFF` | Surfaces secondaires et sélections      |
| Bordure          | `#C5C5D3` | Séparateurs et contours                 |

Les valeurs de référence sont définies dans `src/theme/variables.css`.

## Typographie

- **Police :** Plus Jakarta Sans, avec une pile système de secours.
- **Titres de page :** 22 à 25 px, gras.
- **Titres de carte :** 16 à 17 px, semi-gras.
- **Texte courant :** 14 px.
- **Aide et légendes :** 10 à 12 px.

## Espacement et composants

- **Espacements usuels :** multiples de 4 px, principalement 8, 12, 16, 20 et 24 px.
- **Rayon :** 12 px pour les cartes, champs et boutons ; 999 px pour les badges.
- **Ombres :** `--app-shadow` pour les surfaces, `--app-shadow-md` pour les éléments mis en avant.
- **Bouton principal :** pleine largeur, primaire, hauteur minimale de 48 px.
- **Champs :** surface blanche, contour visible au focus, rayon de 12 px.
- **Badges :** forme pilule, couleur adaptée à leur état.
- **Icônes :** Ionicons en variante `outline` lorsque disponible.
- **Transitions :** 160 ms sur transformation, opacité ou ombre ; éviter les animations décoratives.
