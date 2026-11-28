# Design System (draft)

**Style:** clean, light, trustworthy. White cards on a soft grey background, one strong primary color, rounded corners, little decoration.

## Colors

| Role | Value | Use |
|---|---|---|
| Primary | `#0F766E` (teal) | buttons, active tab, links |
| Accent | `#F59E0B` (amber) | prices, highlights |
| Success | `#16A34A` | "published" badge |
| Danger | `#DC2626` | delete, report, errors |
| Text | `#111827` / secondary `#6B7280` | titles / details |
| Background | `#F3F4F6` | page |
| Surface | `#FFFFFF` | cards, inputs |
| Border | `#E5E7EB` | dividers |

## Typography

- **Font:** system stack (Roboto on Android). No download, works offline.
- **Sizes:**
  - Title: 20 px bold
  - Card title: 16 px semibold
  - Body: 14 px
  - Caption: 12 px
- **Price:** 18 px bold in accent color, with the period (`/mois`) in 12 px grey.

## Spacing, shape, depth

- **Spacing scale** (4 px base): 4, 8, 12, 16, 24.
- **Radius:** 12 px (cards, inputs, buttons), 999 px (badges).
- **Shadow:** one only — `0 1px 3px rgba(0,0,0,.08)`.
- **Cards:** 4:3 image on top, title, price, city.

## Component rules

- **Primary button:** full width, filled primary, 48 px tall.
- **Inputs:** white, 1 px border, 12 px radius.
- **Status badge:** pill, green for published, grey for concluded (Sold or Rented).
- **Icons:** Ionicons `-outline` style everywhere.
- **Motion:** 200 ms transform and opacity only.