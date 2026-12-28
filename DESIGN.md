# DESIGN.md — Architectural Decision Records & Constraints

Chronological and thematic record of architectural decisions, trade-offs, rejected alternatives, and tracked technical debt for **ER Ortho Trauma Atlas**.

---

## ADR-001: Zero-Backend Static Bundle with Compile-Time Typed Datasets

- **Context:** Emergency department clinicians frequently work in hospital zones (radiology alcoves, trauma bays, plaster rooms, rural community hospitals) with spotty Wi-Fi or strict firewall rules, and require sub-100 ms lookup latency without login friction or PHI exposure.
- **Decision:** Author all 29 fracture topics, 133 subtypes, and radiograph metadata as strongly typed TypeScript modules (`src/data/*.ts`, `src/data/xrays/*.ts`) compiled directly into a static Vite bundle with zero backend APIs, databases, or runtime network dependencies.
- **Rationale:**
  - Eliminates server maintenance, authentication overhead, cold-start latency, and HIPAA/PDPA compliance risk (zero patient data transmitted or stored).
  - Enables `tsc --noEmit` and Vitest (`dataIntegrity.test.ts`) to validate every clinical field and asset link at build time before deployment.
- **Trade-offs & Consequences:**
  - Initial JS bundle carries the full clinical text corpus (~8.2k lines of TypeScript data), which compresses efficiently over Brotli/Gzip and stays well within mobile memory budgets, but clinical content updates require a git commit and static redeploy (`deploy-pages.yml`).
- **Rejected Alternatives:**
  - *Headless CMS / Firestore / REST API:* Adds network failure modes, credential/config management, and async loading states without meaningful benefit for a curated 29-topic trauma reference.
  - *Runtime JSON/Markdown fetching:* Weakens compile-time TypeScript checking and introduces waterfall requests during offline transitions.

---

## ADR-002: Dual-Modality Visual Layer (Programmatic SVG Schematics + Local WebP Radiographs)

- **Context:** Plain radiographs show authentic cortical patterns and subtle radiographic signs (e.g., fat pad sign, Terry-Thomas gap, cortical step-off) that schematic drawings oversimplify; conversely, schematics isolate fracture lines, displacement vectors, ligament tears, and open physes far more clearly than low-contrast plain films. Hotlinking external medical images fails offline and risks link rot or CORS/referrer blocks.
- **Decision:** Pair every `FractureSubtype` (`133` total) with **both**:
  1. A programmatic vector schematic (`FractureDiagramSvg` + `diagramPrimitives.tsx`) rendered inline at `280×200` with unique `useId()` SVG `<defs>` prefixes so multiple diagrams can coexist without marker/pattern ID collisions.
  2. At least one locally bundled `.webp` radiograph (`198` films, `3.37 MB` total under `public/xrays/<fracture-id>/`) carrying explicit `source`, `sourceUrl`, and `license` metadata, presented through a unified 3-mode `XrayPanel` (`SVG` · `X-ray` · `Compare`) plus a fullscreen 1×/2× lightbox.
- **Rationale:**
  - **Compare Mode** bridges textbook classification mechanics and real-world film interpretation side-by-side.
  - WebP encoding keeps all 198 radiographs at **`3.37 MB` total** (~17 KB average per film), allowing full git repository inclusion and fast mobile caching without Git LFS.
  - `dataIntegrity.test.ts` inspects raw `RIFF....WEBP` magic bytes and minimum file size (`> 2,048` bytes) on disk, catching truncated downloads or HTML error pages masquerading as `.webp` files.
- **Trade-offs & Consequences:**
  - Maintaining bespoke SVG geometry (`~2,400` LOC across `src/components/diagrams/`) requires coordinate tuning when adding new fracture patterns, mitigated by reusable primitives (`FxLine`, `DisplacementArrow`, `AngleArc`, `PhysisLine`, `LegendStrip`) and a safe generic fallback schematic.
- **Rejected Alternatives:**
  - *External image URLs (hotlinking OrthoBullets / Wikimedia / Radiopaedia):* Breaks offline PWA guarantee and suffers from upstream URL changes.
  - *PNG/JPEG radiograph assets:* 3×–6× larger repository and cache footprint compared with optimized WebP.

---

## ADR-003: Deterministic Priority-Tiered Decision Engine Over Weighted Scoring

- **Context:** Bedside operative vs. non-operative triage in orthopedic trauma is governed by asymmetric clinical rules: a single limb-threatening or unstable finding (e.g., open fracture, vascular injury, compartment syndrome, posterior facet dislocation) mandates surgical consultation regardless of how many benign alignment features are also checked.
- **Decision:** Model `DecisionCriterion` using three discrete clinical tiers (`'absolute-op'`, `'relative-op'`, `'non-op-favored'`) evaluated by a pure, deterministic short-circuit function `evaluateDecision()` in `src/utils/decisionEngine.ts` (`absolute-op` > `relative-op` > `non-op-favored` > `insufficient-data`).
- **Rationale:**
  - Prevents dangerous false-reassurance bugs where summing positive/negative numeric weights could allow multiple "stable" checkboxes to mask a single absolute surgical indication.
  - Keeps clinical reasoning transparent: every criterion displays its prose `rationale`, and the live status banner reports exact counts across all three tiers alongside a shared-decision caveat when both `relative-op` and `non-op-favored` criteria are checked.
- **Trade-offs & Consequences:**
  - Does not compute probabilistic percentages or continuous multi-variable risk scores (e.g., MESS or formal TLICS point arithmetic); topics requiring numeric scoring encode threshold cutoffs (such as `TLICS >= 5` or `TLICS = 4`) directly as discrete `DecisionCriterion` items.
- **Rejected Alternatives:**
  - *Additive numeric point calculator:* Unsafe across heterogeneous fracture sites without validated per-fracture regression weights.
  - *LLM / generative clinical advice:* Non-deterministic, requires network connectivity, and unsafe for unverified bedside trauma triage.

---

## ADR-004: Subpath-Agnostic Relative Base (`./`) & Lightweight Vanilla Service Worker

- **Context:** The application is deployed to GitHub Pages under a repository subpath (`/erortho/`) while also needing to run identically at root (`/`) during local `vite` / `vite preview` sessions or if mirrored to an intranet folder or custom domain.
- **Decision:**
  1. Set `base: './'` in `vite.config.ts` and resolve all dynamic `/xrays/...` paths through `resolveAssetUrl()` using `import.meta.env.BASE_URL`.
  2. Implement a zero-dependency vanilla Service Worker (`public/sw.js`, cache `er-ortho-shell-v3`) using **network-first** for HTML navigations and **cache-first with runtime write-through** for same-origin static assets (`JS`, `CSS`, `.webp`).
- **Rationale:**
  - Relative asset paths avoid hardcoding `/erortho/` in source files or needing separate build configurations per environment.
  - Runtime cache-first on `.webp` films avoids downloading all 198 radiographs (`3.37 MB`) upfront on first visit while permanently caching every viewed film for subsequent offline use.
- **Trade-offs & Consequences:**
  - Because `sw.js` caches viewed `.webp` films lazily on demand rather than precaching all 198 files on `install`, a user going offline immediately after initial page load will have all 29 topics, text protocols, and **all 133 SVG schematics** offline, plus whichever X-ray films were already viewed.
  - Bumping `CACHE_NAME` in `public/sw.js` (currently `er-ortho-shell-v3`) is manual when app-shell caching semantics change.
- **Rejected Alternatives:**
  - *`vite-plugin-pwa` / Workbox precaching all 200+ assets:* Adds build-plugin complexity and forces an immediate multi-megabyte install burst on cellular ED connections.

---

## ADR-005: Dual Clinical Editorial & PACS Dark Theme via Tailwind v4 CSS Tokens

- **Context:** Clinicians consult the atlas in two starkly different lighting environments: bright daytime treatment bays / outpatient fracture clinics (where high-luminance warm paper reduces glare and aids long-form reading) and darkened PACS radiology workstations / night shifts (where bright white screens ruin scotopic adaptation for reading subtle cortical lines).
- **Decision:** Define a semantic CSS variable contract in `src/index.css` (`--bg-canvas`, `--bg-surface`, `--text-*`, `--border-*`, `--accent-*`, `--bone-*`, `--status-*`) under `:root` (**Light-First Clinical Editorial**) and `.dark, [data-theme="dark"]` (**PACS Dark Mode**), integrated with Tailwind CSS v4 `@custom-variant dark` and persisted to `localStorage['erortho-theme']`. Meanwhile, keep the radiograph film viewport in `XrayPanel` permanently framed on a true PACS black bezel (`#05080c`) across both themes.
- **Rationale:**
  - Preserves optimal radiograph dynamic range against a dark bezel even when surrounding text cards are in Light Editorial mode.
  - Semantic `--status-*` pairs (`nonop` green, `relative` amber, `op` crimson, `alert` red) automatically adjust contrast ratios across light and dark surfaces without duplicating Tailwind `dark:` classes on every badge.
- **Trade-offs & Consequences:**
  - Components mix Tailwind utility classes referencing `var(--token)` and inline `style={{ ... }}` objects (notably in `SkeletonViewer` and `RegionalZoomModal`); both consume the same root CSS variables.

---

## Known Constraints & Technical Debt Ledger

1. **Lazy Offline X-ray Caching (`public/sw.js`):** Unvisited `.webp` radiographs are not precached on initial Service Worker install. If strict "100% of films available offline immediately after first load" becomes a requirement, add an optional *"Download All Offline Films (`3.4 MB`)"* background cache warmer button in `Header` rather than blocking initial install.
2. **Manual Service Worker Cache Version (`CACHE_NAME`):** `public/sw.js` uses a static string (`er-ortho-shell-v3`). Vite's content-hashed `assets/index-*.js` and `index-*.css` update naturally via network-first `index.html` navigations, but changes to unhashed `public/` files (`icon.svg`, `manifest.webmanifest`, or replaced `.webp` filenames) require bumping `CACHE_NAME` or renaming the asset.
3. **URL Deep-Linking / History State:** `App.tsx` stores `selectedId`, `patientGroup`, and `view` purely in React `useState` without syncing to URL hash/query parameters (e.g., `#topic=adult-distal-radius`). Adding lightweight hash synchronization would allow clinicians to bookmark or share direct links to specific fracture topics or subtypes while preserving static GitHub Pages compatibility.
4. **`@types/node` Omission in `tsconfig.json`:** `tsconfig.json` targets browser DOM types exclusively (`"types": ["vite/client"]`), so `src/__tests__/dataIntegrity.test.ts` uses three `// @ts-expect-error` annotations on `node:fs`, `node:path`, and `node:url` imports so `tsc --noEmit` succeeds without polluting browser globals with Node types. Splitting a `tsconfig.test.json` (or adding `@types/node` scoped solely to test configs) would remove those suppressions cleanly.
5. **Global Subtype ID Namespace:** `SUBTYPE_XRAYS` merges all three cohort maps into a single `Record<string, XrayImage[]>`. While pediatric subtypes are prefixed (`peds-clav-*`, `peds-dr-*`), several adult subtypes use shorter classification slugs (`compression`, `burst`, `mason-1`). Adding a uniqueness assertion on `subtype.id` across all topics in `dataIntegrity.test.ts` will guard against accidental key collisions as new topics are added.
