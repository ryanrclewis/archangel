# Repository Specification: Nomenclature and Prose Standards

This document defines the nomenclature rules, prose dialect, and canonical domain terminology governing all source files, scripts, directories, routes, data records, stylesheets, documentation, branches, and commits in this repository. It mirrors [CLAUDE.md](./CLAUDE.md) so that all automated coding agents operate under identical constraints.

---

## 1. Nomenclature Standard

Every identifier chosen for files, scripts, directories, routes, functions, parameters, variables, types, classes, CSS selectors, CSS custom properties, JSON keys, branches, and commits uses formal engineering vocabulary comparable to a 1972 IBM system specification.

### 1.1 Conditions Under Which the Standard Holds

1. **Full Lexical Forms:** Words are written in full. Casual abbreviations (`admin`, `cfg`, `config`, `cv`, `desc`, `dev`, `err`, `fg`, `bg`, `idx`, `img`, `nav`, `opt`, `prev`, `proj`, `req`, `res`, `src`, `util`, `utils`, `val`) are not used in repository-defined identifiers.
2. **Literal Operational Verbs and Nouns:** Identifiers state the exact operation or entity. A routine or endpoint that deploys content is named `deploy_content`, not `git-push` or `push_content`. A routine that analyzes source code is named `analyze_source`, not `lint`.
3. **Exclusion of Slang and Metaphor:** Journalism jargon (`hero`, `lede`, `kicker`, `eyebrow`, `topline`, `slug`), consumer-interface slang (`chip`, `pill`, `toast`, `bento`, `carousel`, `dirty`), advertising terminology (`tagline`, `cta`), tailoring affectation (`bespoke`), and conversational expressions are excluded.

### 1.2 Conditions Under Which the Standard Does Not Hold

1. **Framework-Mandated Filenames and Exports:** Filenames, directory names, and symbol names required verbatim by Next.js, React, Vite, Vinext, PostCSS, ESLint, TypeScript, Node.js, or Cloudflare Workers (`app/`, `public/`, `page.tsx`, `layout.tsx`, `route.ts`, `next.config.ts`, `vite.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `tsconfig.json`, `package.json`, `wrangler.jsonc`, `GET`, `POST`, `metadata`, `viewport`, `generateStaticParams`, `generateMetadata`) retain the exact identifiers required by their respective specifications.
2. **Standard Web Platform and Protocol Identifiers:** HTML element names, HTML attributes (`href`, `src`, `alt`, `aria-*`, `role`, `tabIndex`), HTTP headers, W3C CSS property names, and browser DOM API methods retain their standard specifications.
3. **External Proper Nouns and Trademarks:** Proper names of organizations, software products, historical pigments, academic degrees, and cited primary texts retain their established orthography. External URLs and third-party repository paths cited in project records retain the exact paths at which those external resources reside.

---

## 2. Prose Dialect Specification

All natural-language text in the repository — including public interface copy, project descriptions, technical case studies, curriculum vitae records, principle descriptions, administration interface labels, code comments, and Markdown documentation — conforms to the following rules.

1. **Terminological Invariance:** Each domain concept is assigned one term in Section 3 and is referred to by that term without synonymic variation.
2. **Factual Sufficiency and Boundary Conditions:** A statement is made only when it is verifiable. Conditions under which a property, guarantee, or measurement does not hold are stated with the same precision as the conditions under which it holds. Unmeasured quantities are stated as unmeasured rather than estimated.
3. **Syntactic Economy:** A clause is as long as its fact requires and no longer.
4. **Absence of Praise and Persuasion:** Nothing is praised and nothing is sold. Evaluative adjectives, promotional claims, and rhetorical appeals are omitted; the facts are stated, and the reader draws the conclusion that the facts require.
5. **Grammatical Person:** All prose is written in the third person. First-person pronouns (`I`, `me`, `my`, `we`, `us`, `our`) and second-person pronouns (`you`, `your`) are not used outside verbatim quotations of primary historical documents or literal titles of external works (such as *Listening to Our Users*).
6. **Grammatical Tense:** The present tense is the default. The past tense is used only for completed historical events or superseded system states. The future tense is used only for scheduled or unimplemented work.

---

## 3. Canonical Domain Glossary

Each term below is defined once for this repository and used without variation across data schemas, TypeScript modules, URL routes, CSS selectors, user interfaces, and documentation.

| Canonical Term | Definition | Excluded Synonyms |
| --- | --- | --- |
| **Project** | A software system, public portal, industrial engagement, or academic research study cataloged in `app/data/projects.json`. | piece, work item, entry (when referring to a project) |
| **Identifier** | A lowercase ASCII hyphen-delimited string uniquely addressing a project, category, principle, or editorial theme in URLs and data records. | slug, id, key (when referring to a record identifier) |
| **Category** | One of the four primary classifications partitioning active projects: `custom`, `government`, `industry`, and `research`, routed at `/categories/[category]`. | section, band, division, bespoke |
| **Principle** | A civic or philosophical concept associated with a project or rotating headline phrase, routed at `/principles/[principle]`, colored via `app/data/principle_colors.json`, and cited in `app/data/principle_citations.ts`. | tag, value, client (when referring to a principle), chip |
| **Principle Badge** | The bordered inline element displaying a principle name with computed light-mode and dark-mode contrast variables. | chip, pill, client-chip, tag-chip |
| **Headline Phrase** | A text entry in `app/data/headline_phrases.json` rendered sequentially in the homepage introduction heading. | typewriter phrase, rotating slogan |
| **Editorial Theme** | A named configuration in `app/data/themes.json` pairing a background image filename with an enabled subset of headline phrases. | seasonal look, skin |
| **Color Scheme** | The light, dark, or system-derived surface luminance mode controlled by `ColorSchemeSelector` and reflected on `document.documentElement.dataset.theme`. | mode, orb, dark theme (when contrasted with Editorial Theme) |
| **Summary** | A single-sentence factual statement of a project's function displayed on project summary cards. | tagline, pitch, blurb |
| **Case Study** | Long-form structured Markdown documentation of a project's requirements, architecture, measurements, and limitations stored in `project.caseStudy`. | write-up, story, showcase |
| **Curriculum Vitae Record** | A structured chronological record in `app/data/curriculum_vitae.ts` documenting custom systems, government service, industrial employment, or academic degrees. | resume item, bio |
| **Administration Interface** | The local content-management application served at `/administration` and backed by filesystem API handlers under `/api/administration/*`. | studio admin, CMS dashboard |

---

## 4. Build, Analysis, and Deployment Commands

| Script Name | Command | Function |
| --- | --- | --- |
| `start_development_server` | `next dev` | Starts the Next.js local development server on port 3000, enabling filesystem administration API routes. |
| `start_worker_development_server` | `vite dev --port 3001` | Starts the Vite/Vinext Cloudflare Worker development server on port 3001. |
| `build` | `npm run build_worker_bundle` | Builds the production Vinext server and client bundles in `dist/`. |
| `build_worker_bundle` | `vite build` | Compiles React Server Components, server-side rendering bundles, and client assets via Vite. |
| `build_next_application` | `next build` | Compiles the application with the standard Next.js production toolchain. |
| `start_production_server` | `next start` | Serves the compiled Next.js production output. |
| `preview_worker_bundle` | `vite preview --port 3001` | Serves the compiled Vite/Vinext bundle locally on port 3001. |
| `analyze_source` | `eslint` | Runs static analysis across TypeScript and React modules. |
| `verify_types` | `tsc --noEmit` | Runs the TypeScript compiler type checker without emitting build artifacts. |
| `deploy_worker` | `vinext deploy` | Deploys the compiled application and static assets to Cloudflare Workers. |
