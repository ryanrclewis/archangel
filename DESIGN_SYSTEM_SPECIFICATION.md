---
name: "Archangel Laboratories Design System"
version: "2.0.0"
description: "Specification of color tokens, typographic hierarchy, spatial containers, elevation layers, and interface components for the Archangel Laboratories web application."
colors:
  light:
    paper: "#f7f4ec"
    paperWarm: "#d9cfae"
    surfaceElevated: "#f7f4ec"
    surfaceElevatedBorder: "#101010"
    ink: "#101010"
    muted: "#4a3a2c"
    hairline: "#c2b49a"
    blue: "#005ea8"
    blueDark: "#003a6b"
    red: "#b31942"
    green: "#2e7044"
    amber: "#8f5f00"
    purple: "#5c399b"
    white: "#ffffff"
    onAccent: "#ffffff"
    shellBackground: "rgba(247, 244, 236, 0.94)"
    headerBackground: "rgba(247, 244, 236, 0.96)"
    backdropBackground: "rgba(247, 244, 236, 0.18)"
    cardBackground: "rgba(255, 255, 255, 0.42)"
    cardHoverBackground: "#ffffff"
  dark:
    paper: "#171817"
    paperWarm: "#2b2a25"
    surfaceElevated: "#242523"
    surfaceElevatedBorder: "rgba(244, 240, 230, 0.16)"
    ink: "#f4f0e6"
    muted: "#b8b0a2"
    hairline: "#5d594f"
    blue: "#78b4e5"
    blueDark: "#9bc7ed"
    red: "#e0647e"
    green: "#83c29a"
    amber: "#d7ad58"
    purple: "#b39ddb"
    white: "#fffdf5"
    onAccent: "#171817"
    shellBackground: "rgba(23, 24, 23, 0.96)"
    headerBackground: "rgba(23, 24, 23, 0.9)"
    backdropBackground: "rgba(12, 13, 12, 0.52)"
    cardBackground: "#1f201e"
    cardHoverBackground: "#282926"
  categoryArtwork:
    light:
      default: "linear-gradient(135deg, #d9d9df, #ffffff)"
      blue: "linear-gradient(135deg, #8cb8e0, #e6f0fa)"
      green: "linear-gradient(135deg, #9fc8ad, #edf5ef)"
      amber: "linear-gradient(135deg, #e3c17b, #fff4d8)"
      red: "linear-gradient(135deg, #df9aaa, #fcecef)"
      purple: "linear-gradient(135deg, #bba8da, #f0ebf8)"
    dark:
      default: "linear-gradient(135deg, #34363a, #555860)"
      blue: "linear-gradient(135deg, #315674, #527d9f)"
      green: "linear-gradient(135deg, #365f48, #5b896b)"
      amber: "linear-gradient(135deg, #70582e, #a27c3f)"
      red: "linear-gradient(135deg, #713846, #a85567)"
      purple: "linear-gradient(135deg, #554a70, #7a68a0)"
  principles:
    faith: "#6338A8"
    reason: "#3E5163"
    theHumanHeart: "#B81D3A"
    dignity: "#8A2474"
    love: "#8C1D40"
    magnificentHumanity: "#7A421D"
    capital: "#7D6210"
    prosperity: "#1B7A4B"
    light: "#946308"
    truth: "#3D4043"
    hope: "#146C94"
    fraternity: "#2B613E"
    labor: "#A64121"
    subsidiarity: "#2E4799"
    ourCommonHome: "#4F6D2A"
    unity: "#1C4E80"
    life: "#B02230"
    evangelization: "#9C5700"
    charity: "#99265C"
    ourPosterity: "#0F6E6E"
    peaceOnEarth: "#0B63A3"
    liberty: "#1E56A0"
    thePursuitOfHappiness: "#8F5B00"
    theCommonDefense: "#2B3E78"
    justice: "#A61C34"
    domesticTranquility: "#1E6B63"
    theGeneralWelfare: "#246652"
    theUnitedStatesOfAmerica: "#343B82"
typography:
  families:
    serif: 'ui-serif, "New York", "Iowan Old Style", "Palatino", "Palatino Linotype", Georgia, serif'
    sans: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Helvetica Neue", Helvetica, Arial, sans-serif'
    mono: 'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace'
spacing:
  shellMaxWidth: "1440px"
  contentNarrow: "62rem"
  contentStandard: "72rem"
  contentWide: "78rem"
  proseMeasure: "48rem"
  headerHeightDesktop: "4.5rem"
  headerHeightMobile: "3.5rem"
---

# Archangel Laboratories — Design System Specification

## 1. System Scope

This specification defines the visual parameters, CSS custom properties, typographic scale, container geometry, elevation layers, and component contracts implemented in `app/global_styles.css`, `app/principles/[principle]/principle_styles.css`, and `app/administration/administration_styles.css`.

### 1.1 Architectural Characteristics

- **Surface Composition:** A translucent primary container (`.site-shell`, `--shell-background`) bounded by `1px solid var(--hairline)` vertical rules overlays a fixed viewport background image rendered on `body::before` (`/background.jpeg` under the `default` editorial theme or `/background.webp` under the `america-250` editorial theme).
- **Pigment Provenance:** Light-mode neutral surfaces derive from Sherwin-Williams Historic Heritage (1820–1920) values — Colonial Revival Ivory (`#d9cfae`), Renwick Beige (`#c2b49a`), and Rookwood Dark Brown (`#4a3a2c`) — paired with `#101010` primary ink and semantic accent hues (`--blue`, `--red`, `--green`, `--amber`, `--purple`).
- **Typeface Pairing:** `New York` (`--font-serif`, weights `400` and `500`) renders display headings and principle badges; `SF Pro Display` / `SF Pro Text` (`--font-sans`, weights `400` and `600`) renders prose and controls; `SF Mono` (`--font-mono`, weights `400` and `600`) renders metadata headers, keyboard hints, and code blocks.
- **Orthogonal Theme Axes:**
  - **Color Scheme (`light` | `dark`):** Controlled automatically via `@media (prefers-color-scheme: dark)` when `:root` has no `data-theme` attribute, or explicitly via `:root[data-theme="light"]` and `:root[data-theme="dark"]` persisted in `localStorage` under key `archangel-color-scheme` by `ColorSchemeSelector`.
  - **Editorial Theme (`EditorialTheme`):** Configured in `app/data/site_configuration.json` and `app/data/themes.json`, selecting the active viewport background image (`--background-image-url`) and active headline phrase sequence (`app/data/headline_phrases.json`).

---

## 2. Color Specification

### 2.1 Core Palette Tokens (`app/global_styles.css`)

| CSS Custom Property | Role | Light Scheme | Dark Scheme | Contrast and Boundary Conditions |
| :--- | :--- | :--- | :--- | :--- |
| `--paper` | Primary opaque surface | `#f7f4ec` | `#171817` | Base background for `body`, solid cells, and light-mode modals. |
| `--paper-warm` | Emphasized secondary surface | `#d9cfae` | `#2b2a25` | Featured project cards, code blocks, and Markdown table headers. |
| `--surface-elevated` | Sheet and modal surface | `#f7f4ec` | `#242523` | Navigation panels, mobile drawer, and search dialog. |
| `--surface-elevated-border` | Sheet perimeter rule | `#101010` | `rgba(244, 240, 230, 0.16)` | Bottom/side border on elevated sheets. |
| `--ink` | Primary text and structural rules | `#101010` | `#f4f0e6` | `17.3:1` contrast on light `--paper`; `15.6:1` on dark `--paper`. |
| `--muted` | Secondary prose and labels | `#4a3a2c` | `#b8b0a2` | `9.9:1` contrast on light `--paper`; `8.3:1` on dark `--paper`. |
| `--hairline` | Non-text dividers and input borders | `#c2b49a` | `#5d594f` | Decorative and structural separation only; does not satisfy 4.5:1 text contrast. |
| `--blue` | Primary interactive accent | `#005ea8` | `#78b4e5` | Links, `:focus-visible` outlines, and informational callouts. |
| `--blue-dark` | Deep interactive accent | `#003a6b` | `#9bc7ed` | Link hover state and operational status text on cards. |
| `--red` | Destructive and warning accent | `#b31942` | `#e0647e` | Warning/caution callouts and destructive administration actions. |
| `--green` | Confirmation accent | `#2e7044` | `#83c29a` | Positive state indicators and tone-mapped badges. |
| `--amber` | Attention and unsaved-state accent | `#8f5f00` | `#d7ad58` | Important callouts and unsaved-modification indicators. |
| `--purple` | Institutional accent | `#5c399b` | `#b39ddb` | Tone-mapped badges and archive row hover states. |
| `--white` | Highlight surface | `#ffffff` | `#fffdf5` | Card hover surface in light scheme. Must not be used as text foreground over dark-scheme pastel fills. |
| `--on-accent` | Foreground on solid accent fills | `#ffffff` | `#171817` | Provides `>= 4.5:1` contrast over solid `--blue`, `--red`, `--green`, and `--amber` fills in both color schemes. |

### 2.2 Translucent Surface Tokens

| CSS Custom Property | Light Scheme | Dark Scheme | Application |
| :--- | :--- | :--- | :--- |
| `--shell-background` | `rgba(247, 244, 236, 0.94)` | `rgba(23, 24, 23, 0.96)` | `.site-shell` primary container |
| `--header-background` | `rgba(247, 244, 236, 0.96)` | `rgba(23, 24, 23, 0.9)` | `.site-header` sticky bar with `backdrop-filter: blur(10px)` |
| `--backdrop-background` | `rgba(247, 244, 236, 0.18)` | `rgba(12, 13, 12, 0.52)` | Scrim behind `.site-navigation-panel` and `.search-dialog` |
| `--card-background` | `rgba(255, 255, 255, 0.42)` | `#1f201e` | Resting `.project-card` and `.category-project-card` surface |
| `--card-hover-background` | `var(--white)` | `#282926` | Hovered `.project-card` and `.category-project-card` surface |

### 2.3 Principle Color Computation (`app/utilities/principle_color_computation.ts`)

Base hexadecimal colors for principles are stored in `app/data/principle_colors.json`. When a principle has no entry in `principle_colors.json` or when the configured color has saturation `< 0.06` and lightness `> 0.85`, `resolveBaseHslColor` derives a deterministic hue from `computeTextHash(text)`.

`computePrincipleThemePalette(text, explicitHexadecimalColor)` computes light-scheme and dark-scheme foreground, background, and border colors:

- **Contrast Floors:** `MINIMUM_LIGHT_CONTRAST_RATIO = 5.2` against `#f7f4ec`, `#ffffff`, and `#d9cfae`; `MINIMUM_DARK_CONTRAST_RATIO = 5.5` against `#171817`, `#2b2a25`, and `#2f302f`.
- **Light Badge Values:** Background alpha `0.13`, border alpha `0.40`, foreground lightness iteratively darkened in `0.015` steps (up to 80 iterations) until composite contrast across all three light reference surfaces is `>= 5.2:1`.
- **Dark Badge Values:** Background alpha `0.20`, border alpha `0.46`, foreground lightness iteratively lightened in `0.015` steps (up to 80 iterations) until composite contrast across all three dark reference surfaces is `>= 5.5:1`.
- **Emitted Custom Properties:**
  - `computePrincipleBadgeVariables`: `--badge-foreground-{light,dark}`, `--badge-background-{light,dark}`, `--badge-border-{light,dark}`.
  - `computePhraseAccentVariables`: `--phrase-foreground-{light,dark}`.
  - `computePrincipleHoverVariables`: `--principle-hover-color-{light,dark}`, `--principle-hover-contrast-{light,dark}`.
- **Boundary Condition:** If `--paper`, `--paper-warm`, `--white`, or `--card-hover-background` in `app/global_styles.css` are modified via `/api/administration/palette_tokens` without updating `LIGHT_REFERENCE_SURFACES` and `DARK_REFERENCE_SURFACES` in `app/utilities/principle_color_computation.ts`, rendered contrast ratios are no longer guaranteed to match the `5.2:1` and `5.5:1` floors.

### 2.4 Dark-Scheme Solid Accent Foreground Invariant

In the dark color scheme, `--blue` (`#78b4e5`), `--red` (`#e0647e`), `--green` (`#83c29a`), and `--amber` (`#d7ad58`) are high-luminance pastels calibrated for text and borders over dark surfaces. When any of those tokens is applied as a solid background fill on a button or control, the foreground text must be `var(--on-accent)` (`#171817` in dark scheme, `#ffffff` in light scheme). Pairing `var(--white)` (`#fffdf5`) over those pastel fills in dark mode reduces contrast below `4.5:1`.

---

## 3. Typography

### 3.1 Font Stacks and Declared Weights

Apple operating systems resolve installed system fonts first; non-Apple operating systems load self-hosted `.woff2` files from `public/fonts/`:

| CSS Custom Property | Primary Typeface | Declared `@font-face` Weights | Fallback Stack |
| :--- | :--- | :--- | :--- |
| `--font-serif` | `New York` | `400`, `500` | `ui-serif, "New York", "Iowan Old Style", "Palatino", "Palatino Linotype", Georgia, serif` |
| `--font-sans` | `SF Pro Display` / `SF Pro Text` | `400`, `600` | `-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Helvetica Neue", Helvetica, Arial, sans-serif` |
| `--font-mono` | `SF Mono` | `400`, `600` | `ui-monospace, "SF Mono", SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace` |

**Boundary Condition:** Weight `700` has no `@font-face` file in `public/fonts/`. Specifying `font-weight: 700` on non-Apple operating systems causes synthetic browser emboldening; weight `500` is the maximum declared weight for `--font-serif`, and `600` is the maximum declared weight for `--font-sans` and `--font-mono`.

### 3.2 Typographic Scale

| Element / Role | Font Token | Size | Weight | Line Height | Additional Properties |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Primary Display `h1` | `--font-serif` | `clamp(3rem, 6.5vw, 6rem)` | `500` | `0.99` | `max-width: 14ch` in `.introduction-section` |
| Subpage `h1` | `--font-serif` | `clamp(2.4rem, 5vw, 4.25rem)` | `500` | `1.0–1.02` | Category, Principle, Archive, and Administration headers |
| Catalog Section `h2` | `--font-serif` | `clamp(2rem, 4.5vw, 4.5rem)` | `500` | `0.98` | Category headings on `/` |
| Card Heading `h3` | `--font-serif` | `clamp(1.65rem, 3vw, 3rem)` | `500` | `1.06` | Project summary cards |
| Case Study `h2` | `--font-serif` | `clamp(1.5rem, 2.5vw, 2rem)` | `500` | `1.2` | Bottom `1px solid var(--hairline)` rule |
| Case Study `h3` | `--font-sans` | `1.2rem` | `600` | `1.3` | Subsection headings |
| Introduction Summary (`.introduction-summary`) | `--font-sans` | `clamp(1.05rem, 2vw, 1.35rem)` | `400` | `1.5` | `color: var(--muted)`, `max-width: 48rem` |
| Case Study Prose | `--font-sans` | `1.02rem` | `400` | `1.72` | `color: var(--ink)` |
| Card Description | `--font-sans` | `0.95–1rem` | `400` | `1.55` | 4-line clamp on cards, `color: var(--muted)` |
| Principle Badge (`.principle-badge`) | `--font-serif` | `0.88rem` (`0.82rem` in archive rows) | `500` | `1.1` | Preserves phrase casing (`letter-spacing: 0`) |
| Navigation & Metadata | `--font-sans` / `--font-mono` | `0.72–0.76rem` | `600` | `1.0` | `letter-spacing: 0.04–0.08em` |
| Code Block | `--font-mono` | `0.82rem` | `400` | `1.55` | Fenced code blocks in case studies |

---

## 4. Layout Containers and Responsive Breakpoints

### 4.1 Width Tiers

| Tier | Maximum Width | Application |
| :--- | :--- | :--- |
| **Shell (`.site-shell`)** | `1440px` (`90rem`) | Outer framed sheet across all routes |
| **Wide** | `78rem` (`1248px`) | Project detail header and embedded frame container |
| **Standard** | `72rem` (`1152px`) | Category pages, Principle pages, Archive table, and Administration interface |
| **Narrow** | `62rem` (`992px`) | `.site-navigation-panel-content` and `.search-dialog-content` |
| **Prose Measure** | `48rem` (`768px`) | `.introduction-summary` and long-form reading columns |

### 4.2 Responsive Breakpoints

- `> 768px`: `.site-header` height is `4.5rem` (`72px`) with horizontal category navigation and mega-panel dropdown; `.project-grid` renders two equal columns (`repeat(2, minmax(0, 1fr))`), with `.project-card--featured` spanning both columns.
- `<= 960px`: Administration 4-column summary metrics collapse to 2 columns, and the project editor list stacks above the editor form.
- `<= 768px`: `.site-header` height shifts to `3.5rem` (`56px`); inline category navigation is replaced by `.navigation-menu-button` opening `.mobile-navigation-drawer` (`width: min(85vw, 340px)`); `.project-grid` and `.project-specifications-grid` collapse to `1fr`; `.site-shell` vertical side borders are removed.
- `<= 430px`: Primary and secondary action buttons expand to `width: 100%`.

---

## 5. Elevation Layers

Depth is established through surface opacity, `1px` borders, and bounded sheet shadows:

1. **Layer 0 (`z-index: -1`):** `body::before` fixed viewport background image (darkened in dark scheme with `linear-gradient(rgba(12, 14, 15, 0.78), rgba(12, 14, 15, 0.78))`).
2. **Layer 1:** `.site-shell` (`--shell-background`).
3. **Layer 2:** Content cards (`--card-background`), featured surfaces (`--paper-warm`), and specification cells (`--paper`).
4. **Layer 3 (`z-index: 98–100`):** `.site-navigation-backdrop` / `.search-dialog-backdrop` (`backdrop-filter: blur(12px) saturate(0.82)`) and top-anchored sheets (`.site-navigation-panel`, `.search-dialog`, `--shadow-sheet`).
5. **Layer 4 (`z-index: 101`):** `.site-header` sticky navigation bar.
6. **Layer 5 (`z-index: 110–140`):** Floating `ColorSchemeSelector` (`z-index: 110`), `.mobile-navigation-drawer` (`z-index: 120–125`), and administration status notifications (`z-index: 140`).

---

## 6. Component Specifications

1. **`PageLayout` (`app/components/PageLayout.tsx`):** Wraps public and administration views inside `.site-shell` with a `.skip-navigation-link`, `SiteHeader`, `<main id="main-content">`, `.site-footer`, and `ColorSchemeSelector`.
2. **`SiteHeader` (`app/components/SiteHeader.tsx`):** Renders `.site-brand-link` (`public/icon.svg` + `Archangel Laboratories`), four category links (`Custom`, `Government`, `Industry`, `Research`) with hover/focus project panels (1 column for `<= 5` projects, 2 columns for `> 5` projects, `180ms` close delay), the `ProjectSearchDialog` trigger (`⌘K` / `Ctrl+K`), and the mobile drawer for viewports `<= 768px`.
3. **`IntroductionSection` and `SequentialPhraseDisplay` (`app/components/IntroductionSection.tsx`, `SequentialPhraseDisplay.tsx`):** Displays the primary heading with sequential character typing (`80ms` insertion, `1400ms` dwell, `40ms` deletion) linked to `/principles/[principle]`. When `prefers-reduced-motion: reduce` is active, character animation is disabled and phrases advance statically.
4. **`ProjectSummaryCard` (`app/components/ProjectSummaryCard.tsx`):** Renders `.project-card` (and `.project-card--featured`) with system type, optional `FEATURED` label, symbol, `New York` `h3` title, summary/description, optional `.curation-note`, `ProjectPrincipleList`, and `.project-card-action` (`View specification`), overlaid by `.card-overlay-link` (`z-index: 1`) while `.principle-list` sits at `z-index: 2` for independent principle navigation.
5. **`ProjectPrincipleList` (`app/components/ProjectPrincipleList.tsx`):** Renders `<ul class="principle-list">` containing `.principle-badge` pills (`<a>` links to `/principles/[principle]` when `interactive` is true, or `<span>` elements when `interactive` is false).
6. **`CategoryHorizontalList` (`app/components/CategoryHorizontalList.tsx`):** Horizontal scroll-snap flex container (`scroll-snap-type: x mandatory`) with previous/next circular controls disabled at scroll boundaries.
7. **`ProjectSearchDialog` (`app/components/ProjectSearchDialog.tsx`):** Modal dialog (`role="dialog"`, `aria-modal="true"`) supporting query scoring via `scoreProjectMatch` (`app/utilities/project_search.ts`), principle filter links when the query is empty, arrow-key selection (`ArrowUp`, `ArrowDown`, `Enter`, `Escape`), and focus restoration upon dismissal.
8. **`CaseStudyMarkdownRenderer` and `MermaidDiagramRenderer` (`app/components/CaseStudyMarkdownRenderer.tsx`, `MermaidDiagramRenderer.tsx`):** Renders GitHub-Flavored Markdown (`remark-gfm`), GitHub alert blockquotes (`[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, `[!CAUTION]`), captioned figures, external links (`target="_blank" rel="noopener noreferrer"`), and Mermaid SVG diagrams re-rendered automatically when the active color scheme changes.
9. **`ColorSchemeSelector` (`app/components/ColorSchemeSelector.tsx`):** Fixed circular button (`bottom: 1.25rem; right: 1.25rem`) toggling `:root[data-theme]` between `"light"` and `"dark"` using `--paper` surface, `--ink` icon, and `1px solid var(--hairline)` border.
