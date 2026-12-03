# Accessibility Audit: Principle Badges and Operational Status Indicators

## 1. Audit Scope

This document records the WCAG 2.1 Level AA conformance properties and boundary conditions of principle badges (`.principle-badge`) and operational status indicators (`.status-indicator`) in the Archangel Laboratories web application, together with historical defects remediated from earlier iterations.

---

## 2. Principle Badges (`.principle-badge`)

**Implementation Files:**
- Component: `app/components/ProjectPrincipleList.tsx`
- Color computation: `app/utilities/principle_color_computation.ts`
- Stylesheet rules: `app/global_styles.css` and `app/principles/[principle]/principle_styles.css`

### 2.1 Verified Conformance Properties

1. **Semantic Structure (WCAG 2.1 SC 1.3.1):** `ProjectPrincipleList` renders `<ul class="principle-list" aria-label="...">` with each badge inside an `<li>`. Linked badges render as `<Link>` (`<a>`) elements targeting `/principles/[principle]`; non-linked badges render as `<span>` elements.
2. **Luminance Contrast (WCAG 2.1 SC 1.4.3 — Level AA):**
   - `computePrincipleThemePalette` composites the translucent badge background (`alpha = 0.13` light; `alpha = 0.20` dark) against three reference surfaces per color scheme:
     - Light reference surfaces: `#f6f6f2` (`--paper`), `#ffffff` (`--white`), and `#ebeae3` (`--paper-warm`).
     - Dark reference surfaces: `#08090b` (`--paper`), `#111318` (`--paper-warm`), and `#12151c` (`--card-hover-background`).
   - `resolveReadableForegroundColor` iteratively adjusts foreground HSL lightness in `0.015` increments until the minimum contrast ratio across all three composited surfaces reaches at least **`5.2:1`** in light mode and **`5.5:1`** in dark mode, exceeding WCAG 2.1 Level AA (`4.5:1`).
3. **Text Sizing and Readability (WCAG 2.1 SC 1.4.4):**
   - Standard `.principle-badge` elements render in `var(--font-mono)` (`SF Mono`) at `0.75rem` (`12px` at default `16px` root sizing) with `font-weight: 600`, `line-height: 1.15`, `border-radius: 2px`, and natural title casing (no `text-transform: uppercase`).
   - Directory-row `.catalog-directory-principles .principle-badge` elements render at `0.72rem` (`11.52px`), scaling proportionally under `200%` browser text zoom.
4. **Pointer Target Size and Focus Visibility (WCAG 2.1 SC 2.4.7, SC 2.5.5):**
   - Visual badge height is `min-height: 2.25rem` (`36px`).
   - Interactive `.principle-badge-link` elements attach a `::after` pseudo-element (`inset: -4px 0`), extending vertical pointer hit height to `>= 44px` while `.principle-list` maintains a `0.45rem` (`7.2px`) gap.
   - Keyboard focus renders `outline: 2px solid var(--blue); outline-offset: 2px` paired with `box-shadow: 0 0 0 1px currentColor`.

### 2.2 Boundary Conditions Under Which Conformance Does Not Hold

1. **Divergence of Custom Surface Tokens:** `computePrincipleThemePalette` evaluates contrast against compile-time constants (`LIGHT_REFERENCE_SURFACES` and `DARK_REFERENCE_SURFACES`). Modifying `--paper`, `--paper-warm`, `--white`, or `--card-hover-background` in `app/global_styles.css` to mid-luminance values without synchronizing those constants can cause rendered contrast to drop below `4.5:1`.
2. **Hypothetical Short Labels:** All 28 configured principles in `app/data/principle_colors.json` contain at least 4 characters (`life`, `love`, `hope`), yielding a rendered horizontal width `>= 44px`; a 1–2 character label would require an explicit `min-width: 44px` declaration to satisfy SC 2.5.5 horizontally.
3. **Non-Interactive Badges:** When rendered as `<span>` without `.principle-badge-link`, badges have no `::after` hit-target extension and are excluded from tab order.

---

## 3. Operational Status Indicators (`.status-indicator`)

**Implementation Files:**
- Helpers: `formatOperationalStatus` and `getOperationalStatusTone` in `app/data/project_catalog.ts`
- Rendering: `app/page.tsx`, `app/components/IntroductionSection.tsx`, `app/components/CategoryHorizontalList.tsx`, `app/components/ProjectSearchDialog.tsx`, `app/projects/[identifier]/page.tsx`, `app/principles/[principle]/page.tsx`, `app/archive/page.tsx`
- Stylesheet rules: `app/global_styles.css`

### 3.1 Verified Conformance Properties

1. **Non-Reliance on Color Alone (WCAG 2.1 SC 1.4.1):** Every `.status-indicator` pairs a `0.42rem` geometric indicator square (`::before`) with explicit status text (`Operational`, `In Development`, `Completed`, `Unsupported`, `Deprecated`, `Preliminary`). Status meaning is never conveyed by color alone.
2. **Luminance Contrast (WCAG 2.1 SC 1.4.3):** Indicator foreground tokens (`--green` `#196b42` / `#4fd18b`, `--amber` `#8f5600` / `#e6b355`, `--muted` `#4a5058` / `#949ba8`, `--red` `#b81d38` / `#f26b7f`) achieve `>= 5.7:1` contrast against light (`#f9f9f6` / `#f6f6f2`) and dark (`#0c0e12` / `#08090b`) surfaces.

---

## 4. Historical Defects Remediated

Earlier iterations of the repository exhibited two sets of defects that were subsequently removed:

1. **Former `.client-chip` Sizing and Contrast:** Prior to `principle_color_computation.ts`, badges rendered at `0.62rem` (`9.92px`) uppercase monospace text with `min-height: 1.55rem` (`24.8px`) and fixed low-opacity tints (`~2:1` to `3:1` contrast).
2. **Former `.status-chip` Color-Only Encoding:** An earlier revision used small `0.62rem` color-tinted chips without verified light/dark contrast pairings. Those classes were replaced by `.status-indicator` combining explicit textual labels with high-contrast telemetry tokens.

---

## 5. Summary Matrix

| Component | WCAG 2.1 SC 1.4.1 (Use of Color) | WCAG 2.1 SC 1.4.3 (Contrast >= 4.5:1) | WCAG 2.1 SC 1.4.4 (Resize Text) | WCAG 2.1 SC 2.4.7 (Focus Visible) | WCAG 2.1 SC 2.5.5 (Target Size >= 44x44px) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `.principle-badge-link` | Conforms (explicit text + destination URL) | Conforms (`>= 5.2:1` light, `>= 5.5:1` dark on standard surfaces) | Conforms (`0.75rem` / `0.72rem` relative units) | Conforms (`2px solid var(--blue)` + `1px` ring) | Conforms (`>= 44px` height via `::after`; width `>= 44px` for `>= 4`-char labels) |
| `.status-indicator` | Conforms (square glyph + explicit status text) | Conforms (`>= 5.7:1` across all 4 tones in light and dark schemes) | Conforms (`0.70rem` relative units) | Not applicable (non-interactive telemetry) | Not applicable (non-interactive telemetry) |
