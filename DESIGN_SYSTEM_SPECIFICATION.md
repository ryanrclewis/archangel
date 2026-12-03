---
name: "Archangel Laboratories Technical Specification Interface"
version: "3.0.0"
description: "Specification of color tokens, drafting-grid canvas, typographic hierarchy, container geometry, schematic iconography, and interface components for the Archangel Laboratories web application."
colors:
  light:
    paper: "#f6f6f2"
    paperWarm: "#ebeae3"
    surfaceElevated: "#ffffff"
    surfaceElevatedBorder: "#0d0f12"
    ink: "#0d0f12"
    muted: "#4a5058"
    hairline: "#cfd3d9"
    gridLine: "rgba(13, 15, 18, 0.055)"
    gridLineMajor: "rgba(13, 15, 18, 0.1)"
    blue: "#004fb8"
    blueDark: "#003580"
    red: "#b81d38"
    green: "#196b42"
    amber: "#8f5600"
    purple: "#563699"
    white: "#ffffff"
    onAccent: "#ffffff"
    shellBackground: "rgba(246, 246, 242, 0.98)"
    headerBackground: "rgba(246, 246, 242, 0.94)"
    backdropBackground: "rgba(246, 246, 242, 0.68)"
    cardBackground: "#f9f9f6"
    cardHoverBackground: "#ffffff"
  dark:
    paper: "#08090b"
    paperWarm: "#111318"
    surfaceElevated: "#0e1014"
    surfaceElevatedBorder: "#2c313c"
    ink: "#f0f0f4"
    muted: "#949ba8"
    hairline: "#222630"
    gridLine: "rgba(240, 240, 244, 0.04)"
    gridLineMajor: "rgba(240, 240, 244, 0.08)"
    blue: "#66b2ff"
    blueDark: "#99ccff"
    red: "#f26b7f"
    green: "#4fd18b"
    amber: "#e6b355"
    purple: "#b79eff"
    white: "#f8f9fc"
    onAccent: "#08090b"
    shellBackground: "rgba(8, 9, 11, 0.98)"
    headerBackground: "rgba(8, 9, 11, 0.92)"
    backdropBackground: "rgba(4, 5, 7, 0.72)"
    cardBackground: "#0c0e12"
    cardHoverBackground: "#12151c"
typography:
  families:
    serif: 'ui-serif, "New York", "Iowan Old Style", "Palatino", "Palatino Linotype", Georgia, serif'
    sans: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Helvetica Neue", Helvetica, Arial, sans-serif'
    mono: 'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace'
spacing:
  shellMaxWidth: "1440px"
  contentStandard: "72rem"
  contentWide: "78rem"
  proseMeasure: "50rem"
  headerHeight: "3.5rem"
  minorGridStep: "24px"
  majorGridStep: "96px"
geometry:
  structuralRadius: "0px"
  controlRadius: "2px"
---

# Archangel Laboratories — Design System Specification

## 1. System Scope

This specification defines the visual parameters, CSS custom properties, drafting-grid canvas, typographic hierarchy, schematic iconography, container geometry, and component contracts implemented in `app/global_styles.css`, `app/principles/[principle]/principle_styles.css`, and `app/administration/administration_styles.css`.

### 1.1 Architectural Characteristics

- **Orthographic Drafting Canvas:** `body::before` renders a fixed `24px` minor / `96px` major engineering coordinate grid (`--grid-line` / `--grid-line-major`) over `--paper`. The centered `.site-shell` (`width: min(100%, 1440px)`) is bounded by `1px solid var(--hairline)` vertical structural rails.
- **Framed Editorial Specimen (`FIG. 00`):** Editorial theme photographs (`app/data/site_configuration.json` and `app/data/themes.json`) render exclusively inside the framed `.editorial-specimen-plate` within `IntroductionSection`, processed with high-contrast monochrome grayscale, a subtle blueprint/telemetry overlay (`--specimen-overlay`), a `32px` reticle grid, and a 2×2 tabular catalog metrics readout.
- **Zero-Radius Structural Geometry:** Grid shells, specification dossiers, directory tables, code blocks, callouts, embedded frames, and Mermaid containers use `border-radius: 0px` joined by `1px solid var(--hairline)` or `1px solid var(--ink)` shared borders. Interactive buttons, badges, inputs, and controls use `border-radius: 2px`.
- **Technical Iconography and Serial Codes:** `public/icon.svg` and `ArchangelMarkIcon` (`app/components/InterfaceIcons.tsx`) render a mitered geometric wing emblem on an orthographic grid. Category icons (`CategorySchematicIcon`) replace emoji characters with monoline schematic vectors, and `getProjectCatalogCode` (`app/data/project_catalog.ts`) assigns each published record a deterministic category-prefixed serial code (`CUS-01`, `GOV-01`, `IND-01`, `RES-01`, `ARC-01`).
- **Orthogonal Theme Axes:**
  - **Color Scheme (`light` | `dark`):** Defaults to operating-system `prefers-color-scheme`, or explicit `:root[data-theme="light"]` / `:root[data-theme="dark"]` persisted in `localStorage` under key `archangel-color-scheme` by `ColorSchemeSelector`.
  - **Editorial Theme (`EditorialTheme`):** Selects the specimen plate photograph (`--background-image-url`) and enabled headline phrase subset (`app/data/headline_phrases.json`).

---

## 2. Color Specification

### 2.1 Core Palette Tokens (`app/global_styles.css`)

| CSS Custom Property | Role | Light Scheme (Drafting Paper) | Dark Scheme (Aerospace Obsidian) | Contrast and Boundary Conditions |
| :--- | :--- | :--- | :--- | :--- |
| `--paper` | Primary canvas | `#f6f6f2` | `#08090b` | Base background for `body` and nested controls. |
| `--paper-warm` | Secondary plate / table header | `#ebeae3` | `#111318` | Directory headers, code blocks, specimen chrome, and footer colophon. |
| `--surface-elevated` | Sheet and modal surface | `#ffffff` | `#0e1014` | Navigation panels, mobile drawer, search dialog, and hardware selector. |
| `--surface-elevated-border` | Sheet perimeter rule | `#0d0f12` | `#2c313c` | Bottom/side border on elevated sheets. |
| `--ink` | Primary ink and structural rules | `#0d0f12` | `#f0f0f4` | `17.9:1` contrast on light `--paper`; `17.4:1` on dark `--paper`. |
| `--muted` | Secondary prose and labels | `#4a5058` | `#949ba8` | `7.5:1` contrast on light `--paper`; `7.0:1` on dark `--paper`. |
| `--hairline` | Structural 1px dividers | `#cfd3d9` | `#222630` | Non-text grid framing only; does not satisfy 4.5:1 text contrast. |
| `--blue` | Primary interactive accent | `#004fb8` | `#66b2ff` | Links, active section indicators, focus rings, and blueprint accents. |
| `--blue-dark` | Deep interactive accent | `#003580` | `#99ccff` | Link hover state and high-contrast blueprint ink. |
| `--red` | Warning and inactive status | `#b81d38` | `#f26b7f` | Warning/caution notices, inactive status indicators, destructive actions. |
| `--green` | Operational telemetry accent | `#196b42` | `#4fd18b` | `OPERATIONAL` status indicator square and confirmation notices. |
| `--amber` | Development telemetry accent | `#8f5600` | `#e6b355` | `IN DEVELOPMENT` status indicator square and unsaved indicators. |
| `--purple` | Institutional tone accent | `#563699` | `#b79eff` | Tone-mapped organizational badges. |
| `--white` | Pure highlight surface | `#ffffff` | `#f8f9fc` | Must not be paired as text foreground over dark-scheme pastel fills. |
| `--on-accent` | Foreground on solid accent fills | `#ffffff` | `#08090b` | Provides `>= 4.5:1` contrast on solid `--blue`, `--red`, `--green`, and `--amber` fills in both schemes. |

### 2.2 Principle Color Computation (`app/utilities/principle_color_computation.ts`)

Base hexadecimal colors in `app/data/principle_colors.json` are normalized through `computePrincipleThemePalette(text, explicitHexadecimalColor)`:

- **Contrast Floors:** `MINIMUM_LIGHT_CONTRAST_RATIO = 5.2` evaluated against `#f6f6f2`, `#ffffff`, and `#ebeae3`; `MINIMUM_DARK_CONTRAST_RATIO = 5.5` evaluated against `#08090b`, `#111318`, and `#12151c`.
- **Badge Alpha Recipes:** Light badges use `0.13` background alpha and `0.40` border alpha; dark badges use `0.20` background alpha and `0.46` border alpha.
- **Boundary Condition:** Modifying `--paper`, `--paper-warm`, `--white`, or `--card-hover-background` in `app/global_styles.css` via `/api/administration/palette_tokens` without updating `LIGHT_REFERENCE_SURFACES` and `DARK_REFERENCE_SURFACES` in `app/utilities/principle_color_computation.ts` invalidates the computed contrast guarantee.

---

## 3. Typography

Apple operating systems resolve installed system typefaces; other operating systems load self-hosted `.woff2` files from `public/fonts/`:

| CSS Custom Property | Typeface | Declared `@font-face` Weights | Role |
| :--- | :--- | :--- | :--- |
| `--font-serif` | `New York` | `400`, `500` | Display `h1`, section `h2`, dossier `h3`, directory titles, case study `h2`. |
| `--font-sans` | `SF Pro Display` / `SF Pro Text` | `400`, `600` | Introductory statements, directory summaries, and case study body prose. |
| `--font-mono` | `SF Mono` | `400`, `600` | Navigation cells, serial codes, status telemetry, buttons, principle badges, table headers, and code blocks (`font-variant-numeric: tabular-nums`). |

**Boundary Condition:** Weight `700` is not provided in `public/fonts/`; `500` (`--font-serif`) and `600` (`--font-sans`, `--font-mono`) are the maximum declared weights.

---

## 4. Hybrid Layout Architecture

1. **Compact Ruled Header (`SiteHeader`):** `3.5rem` (`56px`) height across desktop and mobile with vertical `1px solid var(--hairline)` dividers separating the brand block, numbered category cells (`01 CUSTOM`, `02 GOVERNMENT`, `03 INDUSTRY`, `04 RESEARCH`), `ARCHIVE`, and `SEARCH [⌘K]`.
2. **Cover Specification and Specimen Plate (`IntroductionSection`):** Two-column grid (`1.38fr / 0.72fr`, collapsing to `1fr` at `<= 1080px`) pairing the document bar, sequential headline display, and action buttons with the `FIG. 00` specimen plate and 2×2 catalog telemetry table.
3. **Primary Engineering Dossiers (`SEC. 00`):** Two-column shared-hairline grid (`.project-grid`) presenting featured specifications or, when no explicit `featured` flags are set, all active projects with complete technical case studies.
4. **Ruled Category Directories (`SEC. 01`–`SEC. 04` and `/archive`):** Five-column ruled directory tables (`.catalog-directory`) exposing serial code, title + summary, classification + release date, principles, and operational status indicator (`■ OPERATIONAL` / `■ IN DEVELOPMENT` / `■ COMPLETED`). At `<= 1080px`, the inline principle column hides to preserve horizontal rhythm; at `<= 768px`, each row stacks into a single-column specification block with principles restored.
5. **Project Specification Route (`/projects/[identifier]`):** Displays an auto-fit key-value telemetry strip (`CATALOG ID`, `SYSTEM TYPE`, `STATUS`, `RELEASE`, optional `PROGRAM`), numbered `Capabilities` (`01`, `02`, ... via CSS counters), `External References`, and long-form Markdown case studies with linear-routed Mermaid diagrams on a `20px` drafting grid.
6. **Hardware Color Scheme Selector (`ColorSchemeSelector`):** Fixed bottom-right rectangular control (`border-radius: 2px`) displaying the active mode icon alongside a 3-character monospace readout (`SYS`, `LGT`, `DRK`).
