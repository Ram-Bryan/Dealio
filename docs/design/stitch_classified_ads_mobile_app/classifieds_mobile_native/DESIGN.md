---
name: Classifieds Mobile Native
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#444651'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#757682'
  outline-variant: '#c5c5d3'
  surface-tint: '#4059aa'
  primary: '#00236f'
  on-primary: '#ffffff'
  primary-container: '#1e3a8a'
  on-primary-container: '#90a8ff'
  inverse-primary: '#b6c4ff'
  secondary: '#006c49'
  on-secondary: '#ffffff'
  secondary-container: '#6cf8bb'
  on-secondary-container: '#00714d'
  tertiary: '#3e2400'
  on-tertiary: '#ffffff'
  tertiary-container: '#5c3800'
  on-tertiary-container: '#ef9900'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dce1ff'
  primary-fixed-dim: '#b6c4ff'
  on-primary-fixed: '#00164e'
  on-primary-fixed-variant: '#264191'
  secondary-fixed: '#6ffbbe'
  secondary-fixed-dim: '#4edea3'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#ffddb8'
  tertiary-fixed-dim: '#ffb95f'
  on-tertiary-fixed: '#2a1700'
  on-tertiary-fixed-variant: '#653e00'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 34px
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 30px
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 26px
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 17px
    fontWeight: '600'
    lineHeight: 22px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 0.75rem
  margin: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1rem
  space-xl: 1.5rem
---

## Brand & Style
This design system establishes an authentic, trustworthy, and welcoming marketplace experience tailored for mobile platforms (iOS and Android via Ionic Vue). Striking an intentional balance between modern minimalism and inviting warmth (reminiscent of contemporary platforms like Airbnb and modern classifieds), the UI prioritizes transactional clarity, spatial breathing room, and instantaneous contact triggers.

Key characteristics:
- **Tone:** Reliable, transparent, frictionless, and warm.
- **Visual Style:** Clean Modern Native. Layered white cards on light stone backdrops, subtle hairline dividers, tactile feedback, and pill-shaped metadata badges.
- **Target Context:** Dense listings (real estate, vehicles, land plots) on mobile devices (base reference 390px viewport width) demanding high legibility, fast cognitive scanning, and effortless one-tap communication via WhatsApp and direct call.

## Colors
The color architecture relies on high-trust structural tones balanced by crisp, action-oriented accents.

- **Primary (`#1E3A8A` / `#2563EB`):** Deep reassuring indigo anchoring navigation headers, key tabs, primary listing titles, and verification trust indicators.
- **Secondary (`#10B981` / `#059669` / `#25D366`):** Vibrant mint and emerald reserved for instant action points, high-priority conversion triggers (notably WhatsApp contact), confirmed pricing, and verified sellers.
- **Tertiary (`#F59E0B`):** Warm amber deployed for context badges (Vente vs. Location distinctions), spotlight promotions, and urgent inventory tags.
- **Neutral Canvas (`#F8FAFC` base, `#FFFFFF` surface, `#0F172A` text):** Ultra-crisp slate neutrals offering contrast without harsh black borders.

Application rules:
- WhatsApp CTAs strictly utilize `#25D366` with high-contrast white text/icons.
- Background screens reside on `#F8FAFC`, while elevated components and list cards use pure `#FFFFFF` to provide distinct native card elevation.

## Typography
Plus Jakarta Sans is utilized system-wide across headlines, running text, and compact numeric chips. Its rounded terminals and robust x-height preserve legibility on high-DPI displays without crowding UI real estate.

Hierarchy rules:
- **Price Tags:** Styled using `headline-md` or `headline-sm` with `fontWeight: 700` in primary indigo (`#1E3A8A`) or vibrant green (`#059669`) for clear visual parsing while scrolling.
- **Listing Titles:** Styled in `headline-sm` or `body-lg` (semi-bold) truncated to a maximum of 2 lines.
- **Specs & Metadata (mileage, m², bedrooms):** Rendered in `body-sm` or `label-md` with neutral muted slate (`#64748B`).
- **Badges:** `label-sm` with upper/sentence case and tight tracking for compact pill rendering.

## Layout & Spacing
Built for a mobile-first viewport (standard 390px base), the layout adheres to a flexible single-column or compact 2-column masonry grid.

- **Canvas Margins:** 16px (`1rem`) lateral padding standard, ensuring content never collides with native edge gestures or rounded device bezels.
- **Card Gutters:** 12px (`0.75rem`) separation between stacked feed cards and grid cells.
- **Vertical Cadence:** Strict 4px/8px modular rhythm for internal card padding (`space-md` = 12px for compact cards; `space-lg` = 16px for detailed view sections).
- **Safe Area Insets:** Native system bars (notch, dynamic island, bottom home indicator) receive dedicated padding, particularly on fixed bottom action bars and `ion-tab-bar`.

## Elevation & Depth
Depth relies on ambient, diffused light rather than heavy directional drop shadows, reinforcing a lightweight native feel.

- **Level 0 (Base Canvas):** Background color `#F8FAFC`. Flat, zero shadow.
- **Level 1 (Feed Cards, Filters, Segmented Controls):** `#FFFFFF` surface with an ultra-soft ambient shadow: `box-shadow: 0 1px 3px rgba(15, 23, 42, 0.05), 0 4px 12px rgba(15, 23, 42, 0.03)`. A hairline border of `1px solid rgba(226, 232, 240, 0.8)` gives structural separation without visual weight.
- **Level 2 (Modals, Action Sheets, Floating Buttons):** `box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08), 0 2px 6px rgba(15, 23, 42, 0.04)`.
- **Level 3 (Fixed Bottom Action Dock):** Surface white with an inverted top shadow: `box-shadow: 0 -4px 16px rgba(15, 23, 42, 0.04)` and top border `1px solid #F1F5F9`.

## Shapes
The design adopts a modern, friendly geometry balancing structured card framing with organic pill elements.

- **Listing Cards:** `rounded-lg` (16px) matching contemporary iOS/Android sheet curvature. Media thumbnails inside cards carry a matched nested radius (12px top or inset).
- **Status & Category Badges:** Full pill-shaped (`rounded-full` / 9999px) to convey interactive or categorical qualities.
- **Input Fields & Search Bar:** 12px (`rounded-md` to `rounded-lg`) for soft, thumb-friendly interaction targets.
- **Action Buttons:** 12px radius for secondary/primary actions; full pill for quick contextual triggers.

## Components

### Listing Cards (Core Marketplace Pattern)
- **Compact Card (Feed View):** White container (`#FFFFFF`), 12px padding or full-bleed image with rounded container. Aspect ratio 4:3 for thumbnail preview with smooth placeholder fade-in.
- **Badges Overlay:** Positioned top-left over the image: Pill badges with 4px vertical, 8px horizontal padding.
  - *Vente:* Warm amber background (`#FEF3C7`) with text `#B45309`.
  - *Location:* Soft indigo background (`#EEF2FF`) with text `#1E3A8A`.
  - *Favorite Toggle:* Top-right circular button (36x36px) with translucent glass backdrop (`rgba(255,255,255,0.85)`), blur 8px, containing an SVG heart icon.
- **Body Details:** Category indicator (e.g., "Immobilier • Villa"), headline price in `#1E3A8A` or `#059669`, location stamp with pin icon in `#64748B`.

### Action Buttons & CTA Bar
- **WhatsApp Quick Contact:** High-visibility button with `#25D366` fill, `#FFFFFF` text and official icon. Tactile active state scale down (`0.98`).
- **Direct Call Button:** Secondary outline or solid `#1E3A8A` pill button with phone handset icon.
- **Sticky Detail Footer:** Fixed bottom bar housing direct price and side-by-side WhatsApp and Call buttons, elevated over content with safe-area padding.

### Navigation (Ionic Tabs)
- **Ionic Tab Bar (`ion-tab-bar`):** Frosted translucent surface (`rgba(255, 255, 255, 0.92)` with `backdrop-filter: blur(16px)`).
- **Tab Items:** Inactive icons `#94A3B8`; active state `#1E3A8A` accompanied by a micro dot indicator underneath the active tab icon.
- **Publish Fab / Center Tab:** Optional elevated circular accent button in `#10B981` or `#1E3A8A` to quickly post an ad.

### Chips & Filters
- **Filter Chips:** Horizontal scrolling ribbon. Neutral state: `#FFFFFF` background, `#E2E8F0` border, `#334155` text. Selected state: `#1E3A8A` fill with `#FFFFFF` text.

### Inputs & Search
- **Search Header:** Persistent or collapsible search bar with rounded geometry (12px), magnifying glass prefix, clear button suffix, and subtle `#F1F5F9` background expanding to full screen filter modal on tap.
- **Form Inputs (Publish Ad Flow):** Floating labels or concise top labels in `label-md`, 48px minimum touch height, light gray border transitioning to 2px `#2563EB` on focus.