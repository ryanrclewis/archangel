# Archangel Laboratories Web Application

This repository contains the source code, structured catalog data, styling specifications, and deployment configuration for the Archangel Laboratories web application.

---

## 1. System Architecture

The application is implemented with React 19, TypeScript, the Next.js App Router convention, and Vinext (`vinext` on Vite 7) targeting Cloudflare Workers (`worker/index.ts`, `wrangler.jsonc`). A secondary Next.js production build target (`next.config.ts`) is retained for standard Node.js server execution.

### 1.1 Public Routes

| Route | Source File | Responsibility |
| :--- | :--- | :--- |
| `/` | `app/page.tsx` | Primary catalog page displaying the introduction section, sequential headline phrase display, categorized project grids (`custom`, `government`, `industry`, `research`), and curriculum vitae section. |
| `/categories/[category]` | `app/categories/[category]/page.tsx` | Category index displaying all published non-archived projects assigned to one of the four canonical categories inside a horizontal scroll-snap gallery. |
| `/principles/[principle]` | `app/principles/[principle]/page.tsx` | Principle index displaying the primary-source citation (`app/data/principle_citations.ts`), switching controls across active principles, and associated projects. |
| `/projects/[identifier]` | `app/projects/[identifier]/page.tsx` | Project specification page displaying metadata, operational status, capabilities, external references, optional embedded frames, and optional Markdown case studies with client-rendered Mermaid diagrams. |
| `/archive` | `app/archive/page.tsx` | Chronological tabular index of projects marked `archived: true` that are not marked `unpublished: true`. |

### 1.2 Local Administration Module and Endpoints

The `/administration` route (`app/administration/page.tsx`) provides a browser interface for modifying catalog JSON files and CSS palette tokens on disk and committing changes to Git.

| Route | Source File | Operations and Boundary Conditions |
| :--- | :--- | :--- |
| `/api/administration/projects` | `app/api/administration/projects/route.ts` | `GET` returns `app/data/projects.json`; `PUT` validates array structure and writes `app/data/projects.json`. |
| `/api/administration/site_configuration` | `app/api/administration/site_configuration/route.ts` | `GET` and `PUT` read and write `app/data/site_configuration.json` (`activeThemeIdentifier`, `backgroundImagePath`). |
| `/api/administration/themes` | `app/api/administration/themes/route.ts` | `GET` and `PUT` read and write `app/data/themes.json` (`EditorialTheme` definitions). |
| `/api/administration/headline_phrases` | `app/api/administration/headline_phrases/route.ts` | `GET` and `PUT` read and write `app/data/headline_phrases.json`. |
| `/api/administration/principle_colors` | `app/api/administration/principle_colors/route.ts` | `GET` and `PUT` read and write `app/data/principle_colors.json`. |
| `/api/administration/palette_tokens` | `app/api/administration/palette_tokens/route.ts` | `GET` parses `:root` and `:root[data-theme="dark"]` color tokens from `app/global_styles.css`; `PUT` updates both light and dark blocks synchronously. |
| `/api/administration/background_images` | `app/api/administration/background_images/route.ts` | `GET` enumerates raster and vector image files in `public/`. |
| `/api/administration/deploy_content` | `app/api/administration/deploy_content/route.ts` | `GET` inspects working-tree changes across allowed administration paths; `POST` stages, commits, and pushes those paths to `origin`. |

**Boundary Conditions:** All `/api/administration/*` write operations depend on Node.js `node:fs/promises` and `node:child_process` (`git`). These operations succeed only in local Node.js development environments with a writable filesystem and configured Git remote credentials; in read-only or serverless Cloudflare Workers environments without filesystem persistence, write and deployment endpoints return HTTP `500`.

---

## 2. Directory Organization

- `app/components/` — Shared interface components (`PageLayout`, `SiteHeader`, `IntroductionSection`, `SequentialPhraseDisplay`, `ProjectSummaryCard`, `ProjectPrincipleList`, `CategoryHorizontalList`, `CurriculumVitaeSection`, `ProjectSearchDialog`, `ColorSchemeSelector`, `BreadcrumbNavigation`, `CaseStudyMarkdownRenderer`, `MermaidDiagramRenderer`, `InterfaceIcons`).
- `app/administration/` — Local administration page, stylesheets, and configuration panels.
- `app/api/administration/` — Server route handlers backing the administration interface.
- `app/data/` — Structured catalog and configuration files (`projects.json`, `project_catalog.ts`, `curriculum_vitae.ts`, `principle_citations.ts`, `principle_colors.json`, `headline_phrases.json`, `themes.json`, `site_configuration.json`).
- `app/utilities/` — Pure computation modules (`principle_color_computation.ts`, `project_search.ts`, `trademark_casing.ts`).
- `public/` — Self-hosted `.woff2` typeface files (`public/fonts/`), background photographs, site mark (`public/icon.svg`), and project case-study figures (`public/projects/`).
- `worker/` — Cloudflare Worker entry point (`worker/index.ts`) adding image-resizing support over the Vinext server handler.

---

## 3. Command Scripts

All scripts are declared in `package.json`:

```bash
npm run start_development_server         # Starts the Next.js local development server on port 3000
npm run start_worker_development_server  # Starts the Vinext local development server on port 3001
npm run verify_types                     # Runs TypeScript type verification (tsc --noEmit)
npm run analyze_source                   # Runs ESLint static analysis across the repository
npm run build                            # Builds the production Vinext / Cloudflare bundle via Vite
npm run build_next_application           # Builds the standalone Next.js production bundle
npm run start_production_server          # Starts the standalone Next.js production server
npm run build_worker_bundle              # Builds the Vinext worker bundle directly via vinext CLI
npm run preview_worker_bundle            # Starts the built Vinext worker bundle locally
npm run deploy_worker                    # Builds and deploys the worker bundle via vinext deploy
```

---

## 4. Governing Specifications

- `CLAUDE.md` and `AGENTS.md` define the repository nomenclature standard, prose dialect specification, canonical domain glossary, and architectural boundary conditions.
- `DESIGN_SYSTEM_SPECIFICATION.md` defines the color tokens, typographic scale, layout containers, elevation stack, and component invariants.
- `BADGE_ACCESSIBILITY_AUDIT.md` documents the WCAG 2.1 contrast and pointer-target properties of `.principle-badge` elements and historical remediations.
