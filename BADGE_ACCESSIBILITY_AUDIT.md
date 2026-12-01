# Accessibility Audit: Principle Badges and Operational Status Labels

## 1. Audit Scope

This document records the WCAG 2.1 Level AA conformance properties and boundary conditions of principle badges (`.principle-badge`) and operational status labels (`.operational-status-label`) in the Archangel Laboratories web application, together with the historical defects remediated from earlier iterations.

---

## 2. Principle Badges (`.principle-badge`)

**Implementation Files:**
- Component: `app/components/ProjectPrincipleList.tsx`
- Color computation: `app/utilities/principle_color_computation.ts`
- Stylesheet rules: `app/global_styles.css` (lines 1691–1830) and `app/principles/[principle]/principle_styles.css`

### 2.1 Verified Conformance Properties

1. **Semantic Structure (WCAG 2.1 SC 1.3.1):** `ProjectPrincipleList` renders a `<ul class="principle-list" aria-label="Associated principles">` with each badge wrapped in an `<li>`. Interactive badges render as Next.js `<Link>` (`<a>`) elements navigating to `/principles/[principle]`; non-interactive badges render as `<span>` elements.
2. **Luminance Contrast (WCAG 2.1 SC 1.4.3 — Level AA):**
   - When rendered from a principle name (with or without an explicit hexadecimal color in `app/data/principle_colors.json`), `computePrincipleThemePalette` composites the translucent badge background (`alpha = 0.13` in light scheme; `alpha = 0.20` in dark scheme) against three reference surfaces per color scheme:
     - Light reference surfaces: `#f7f4ec` (`--paper`), `#ffffff` (`--white`), and `#d9cfae` (`--paper-warm`).
     - Dark reference surfaces: `#171817` (`--paper`), `#2b2a25` (`--paper-warm`), and `#2f302f` (card hover).
   - `resolveReadableForegroundColor` iteratively adjusts foreground HSL lightness in `0.015` increments until the minimum contrast ratio across all three composited surfaces reaches at least **`5.2:1`** in the light color scheme and **`5.5:1`** in the dark color scheme, exceeding the WCAG 2.1 Level AA `4.5:1` requirement for normal text.
   - When rendered using discrete organizational `accentTone` attributes (`data-tone="muted" | "ink" | "blue" | "green" | "amber" | "red" | "purple"`), foreground tokens resolve to `--muted`, `--ink`, `--blue-dark`, `--green`, `--amber`, `--red`, and `--purple`, each calibrated for `>= 4.5:1` contrast against light and dark surfaces.
3. **Text Sizing and Casing Readability (WCAG 2.1 SC 1.4.4):**
   - Standard `.principle-badge` elements render in `var(--font-serif)` (`New York`) at `0.88rem` (`14.08px` at a `16px` root font size) with `line-height: 1.1`, `font-weight: 500`, `letter-spacing: 0`, and natural phrase casing (no `text-transform: uppercase`).
   - Compact `.archive-row-principles .principle-badge` elements on `/archive` render at `0.82rem` (`13.12px`). All sizing uses relative `rem` units and scales proportionally under `200%` browser text zoom.
4. **Pointer Target Size and Focus Visibility (WCAG 2.1 SC 2.4.7, SC 2.5.5):**
   - Visual badge height is `min-height: 2.25rem` (`36px`).
   - Interactive `.principle-badge-link` elements attach a `::after` pseudo-element (`inset: -4px 0`), extending the vertical pointer hit target by `8px` (`4px` above and `4px` below) to `>= 44px` without increasing visual row height, while `.principle-list` maintains a `0.55rem` (`8.8px`) gap so adjacent `::after` hit regions do not overlap.
   - Keyboard focus renders `outline: 2px solid var(--blue); outline-offset: 2px` paired with `box-shadow: 0 0 0 1px currentColor`.

### 2.2 Boundary Conditions Under Which Conformance Does Not Hold

1. **Divergence of Custom Surface Tokens:** `computePrincipleThemePalette` evaluates contrast against compile-time constants (`LIGHT_REFERENCE_SURFACES` and `DARK_REFERENCE_SURFACES` in `app/utilities/principle_color_computation.ts`). If an administrator modifies `--paper`, `--paper-warm`, `--white`, or `--card-hover-background` in `app/global_styles.css` to mid-luminance values without updating those reference constants, rendered badge contrast can fall below `4.5:1`.
2. **Narrow Single-Word Badges and Horizontal Target Width:** While vertical hit-target height for `.principle-badge-link` is `>= 44px`, a short 4-letter word (such as `"life"` or `"hope"`) with `0.78rem` horizontal padding has a rendered width of approximately `52–58px` at default `16px` root sizing, which satisfies `44x44px`, whereas a hypothetical 1–2 character label would be narrower than `44px` unless `min-width: 44px` is added. All 28 configured principles in `app/data/principle_colors.json` contain at least 4 characters (`life`, `love`, `hope`).
3. **Non-Interactive Badges:** When `ProjectPrincipleList` is invoked with `interactive={false}`, badges render as `<span>` elements without `.principle-badge-link`, have no `::after` hit-target extension, and do not participate in Sequential Focus Navigation (`Tab`).

---

## 3. Operational Status Labels (`.operational-status-label`)

**Implementation Files:**
- Components: `app/components/ProjectSummaryCard.tsx`, `app/projects/[identifier]/page.tsx`, `app/archive/page.tsx`
- Stylesheet rules: `app/global_styles.css` (line 1631)

### 3.1 Verified Conformance Properties

1. **Non-Reliance on Color Alone (WCAG 2.1 SC 1.4.1):** Every project's `operationalStatus` is communicated explicitly in visible text (`OPERATIONAL`, `IN DEVELOPMENT`, `COMPLETED`, `UNSUPPORTED`, `DEPRECATED`, `PRELIMINARY`) rather than through color-coded dots or hue-only classes.
2. **Luminance Contrast (WCAG 2.1 SC 1.4.3):** `.operational-status-label` uses `color: var(--blue-dark)` (`#003a6b` in light scheme, `#9bc7ed` in dark scheme) at `0.75rem` (`12px`) `SF Mono` weight `600`, providing `> 9:1` contrast against both light and dark card surfaces.

---

## 4. Historical Defects Remediated

Earlier iterations of the repository exhibited two sets of defects that were subsequently removed:

1. **Former `.client-chip` Sizing and Contrast:** Prior to `principle_color_computation.ts` and the `.principle-badge` revision, badges rendered at `0.62rem` (`9.92px`) uppercase monospace text with `min-height: 1.55rem` (`24.8px`) and fixed low-opacity tints (`~2:1` to `3:1` contrast). Those styles were replaced by `0.88rem` `New York` serif casing, `2.25rem` visual height (`>= 44px` interactive hit target), and dynamic `>= 5.2:1` / `>= 5.5:1` contrast enforcement.
2. **Former `.status-chip` Color-Only Encoding:** An earlier revision encoded status distinctions across `.status-live`, `.status-progress`, and `.status-complete` classes at `0.62rem`. Those color-coded chip classes were removed in favor of explicit textual status labels rendered in `--blue-dark` and `--muted`.

---

## 5. Summary Matrix

| Component | WCAG 2.1 SC 1.4.1 (Use of Color) | WCAG 2.1 SC 1.4.3 (Contrast >= 4.5:1) | WCAG 2.1 SC 1.4.4 (Resize Text) | WCAG 2.1 SC 2.4.7 (Focus Visible) | WCAG 2.1 SC 2.5.5 (Target Size >= 44x44px) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `.principle-badge-link` | Conforms (explicit text + destination URL) | Conforms (`>= 5.2:1` light, `>= 5.5:1` dark on standard surfaces) | Conforms (`0.88rem` / `0.82rem` relative units) | Conforms (`2px solid var(--blue)` + `1px` ring) | Conforms (`>= 44px` height via `::after`; width `>= 44px` for `>= 4`-char labels) |
| `.operational-status-label` | Conforms (explicit status text) | Conforms (`--blue-dark`, `> 9:1`) | Conforms (`0.75rem` relative units) | Not applicable (non-interactive text) | Not applicable (non-interactive text) |
