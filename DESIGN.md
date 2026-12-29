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

## ADR-002: Dual-Modality Visual Layer (Three.js 3D Living Anatomy + Local WebP Radiographs)

- **Context:** Plain radiographs show authentic cortical patterns and subtle radiographic signs (e.g., fat pad sign, Terry-Thomas gap, cortical step-off) that static 2D drawings oversimplify; conversely, interactive 3D anatomy isolates fracture planes, deforming muscle forces, neurovascular structures at risk, open physes, and fixation hardware far more intuitively than flat diagrams or plain films alone. Hotlinking external medical images or 3D `.glb` assets fails offline and risks link rot.
- **Decision:** Pair every `FractureSubtype` (`133` total) with **both**:
  1. A procedural Three.js PBR 3D Living Anatomy model (`Fracture3DViewer` + `Fracture3DScene` + 19 `BoneArchetype` assemblies under `src/components/anatomy3d/`) featuring living idle motion, oscillating deforming-force vectors, `Bone / Cutaway / X-ray` render modes, `3D / AP / Lat / Obl` camera presets, projected neurovascular callouts, and `Reduce & Fix` implant preview.
  2. At least one locally bundled `.webp` radiograph (`198` films, `3.37 MB` total under `public/xrays/<fracture-id>/`) carrying explicit `source`, `sourceUrl`, and `license` metadata, presented through a unified 3-mode `XrayPanel` (`Compare` default · `3D` · `X-ray`) plus fullscreen modals for both 3D and X-ray.
- **Rationale:**
  - **Compare Mode** (default in the full-width layout) bridges 3D fracture biomechanics and real-world film interpretation side-by-side.
  - Procedural geometry + 256×256 `CanvasTexture` PBR maps keep the entire 3D system 100% offline with zero external `.glb` downloads.
  - WebP encoding keeps all 198 radiographs at **`3.37 MB` total** (~17 KB average per film), allowing full git repository inclusion and fast mobile caching without Git LFS.
  - `dataIntegrity.test.ts` verifies both explicit `FRACTURE_3D_CONFIGS` coverage for all 29 topics / 133 subtypes and raw `RIFF....WEBP` magic bytes on disk.
- **Trade-offs & Consequences:**
  - Adding `three` increases the main JS bundle (`~1.29 MB` / gzip `~341 KB`), currently emitted as a single chunk; lazy-loading or `manualChunks` splitting is tracked in the technical debt ledger below.
  - WebGL-less environments fall back gracefully to a notice directing clinicians to the X-ray film tab.
- **Rejected Alternatives:**
  - *Keeping the clickable 2D SVG skeleton & static SVG diagrams:* Took permanent horizontal screen space (`4/12` columns) while offering less spatial clarity than Top Bar pills + full-width 3D/X-ray Compare mode.
  - *External `.glb` asset packs or hotlinked images:* Breaks offline PWA guarantees and complicates per-subtype fragment displacement/fixation animation.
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
  2. Implement a zero-dependency vanilla Service Worker (`public/sw.js`, cache `er-ortho-shell-v4`) using **network-first** for HTML navigations and **cache-first with runtime write-through** for same-origin static assets (`JS`, `CSS`, `.webp`, `.glb`).
- **Rationale:**
  - Relative asset paths avoid hardcoding `/erortho/` in source files or needing separate build configurations per environment.
  - Runtime cache-first on `.webp` films avoids downloading all 198 radiographs (`3.37 MB`) upfront on first visit while permanently caching every viewed film for subsequent offline use.
- **Trade-offs & Consequences:**
  - Because `sw.js` caches viewed `.webp` films lazily on demand rather than precaching all 198 files on `install`, a user going offline immediately after initial page load will have all 29 topics, text protocols, and **all 133 procedural 3D models** offline, plus whichever X-ray films were already viewed.
  - Bumping `CACHE_NAME` in `public/sw.js` (currently `er-ortho-shell-v3`) is manual when app-shell caching semantics change.
- **Rejected Alternatives:**
  - *`vite-plugin-pwa` / Workbox precaching all 200+ assets:* Adds build-plugin complexity and forces an immediate multi-megabyte install burst on cellular ED connections.

---

## ADR-005: Dual Clinical Editorial & PACS Dark Theme via Tailwind v4 CSS Tokens

- **Context:** Clinicians consult the atlas in two starkly different lighting environments: bright daytime treatment bays / outpatient fracture clinics (where high-luminance warm paper reduces glare and aids long-form reading) and darkened PACS radiology workstations / night shifts (where bright white screens ruin scotopic adaptation for reading subtle cortical lines).
- **Decision:** Define a semantic CSS variable contract across `src/tokens.css`, `src/base.css`, and `src/index.css` (`--bg-canvas`, `--bg-surface`, `--text-*`, `--border-*`, `--accent-*`, `--bone-*`, `--status-*`) under `:root` (**Minimal Swiss Monochrome Light**) and `.dark, [data-theme="dark"]` (**PACS Dark Mode**), integrated with Tailwind CSS v4 `@custom-variant dark` and persisted to `localStorage['erortho-theme']`. Meanwhile, keep the radiograph film viewport in `XrayPanel` permanently framed on a true PACS black bezel (`#05080c`) across both themes.
- **Rationale:**
  - Preserves optimal radiograph dynamic range against a dark bezel even when surrounding text cards are in Light Editorial mode.
  - Semantic `--status-*` pairs (`nonop` green, `relative` amber, `op` crimson, `alert` red) automatically adjust contrast ratios across light and dark surfaces without duplicating Tailwind `dark:` classes on every badge.
- **Trade-offs & Consequences:**
  - Components primarily use Tailwind utility classes referencing `var(--token)` CSS variables, while `Fracture3DScene` mirrors Light / PACS Dark mode via `setTheme(isDark)` updating lighting exposure and material colors.

---

## ADR-006: Hybrid Real-Anatomy `.glb` (BodyParts3D 4.0) + Runtime Mesh Plane-Splitting

- **Context:** Procedural cylinder/ellipsoid bones communicate biomechanics well, but authentic cortical contours (e.g., radial styloid, femoral neck/calcar, ankle mortise, humeral trochlea/capitellum, scaphoid waist) and local arterial anatomy significantly improve rapid bedside spatial recognition—without sacrificing offline PWA guarantees, sub-second load times, or dynamic 133-subtype fracture animations.
- **Decision:** Extract region-cropped, normalized glTF 2.0 (`.glb`) assemblies (primary bone, articulating companion bones, and local arterial meshes) from `ashemag/human-atlas` (BodyParts3D 4.0, CC BY 4.0) via `scripts/extract-anatomy-glb.mjs` into `public/models/anatomy/<archetype>.glb`, loaded on-demand via Three.js's built-in `GLTFLoader` (`anatomicalMeshLoader.ts`) and split at runtime along each subtype's `fracturePlaneY` / `fractureAngleZ` via `splitGeometryByPlane()` (`meshSplitter.ts`). All **19/19 `BoneArchetype`s** (`2.1 MB` total across 29 topics / 133 subtypes) ship real BodyParts3D `.glb` assets with instant procedural rendering on initial frame and automatic fallback on load failure.
- **Rationale:**
  - Keeps **zero new runtime npm dependencies** (`GLTFLoader` is already bundled inside `three`) and adds only `~2.1 MB` of lazy-loaded static assets cached offline by `public/sw.js`.
  - CPU triangle-plane splitting on decimated BodyParts3D meshes (`0.8k–9.6k` tris) runs in `< 5 ms`, producing genuine separate `proximalGroup` and `distalGroup` `BufferGeometry` instances that work natively with `Cutaway`, `X-ray` Fresnel shaders, and `Reduce & Fix` without WebGL clipping-plane shader conflicts.
  - Preserves BodyParts3D CC BY 4.0 attribution in `public/ATTRIBUTION.md`, `README.md`, and the quiet `DetailPanel` footer row (alongside the `Orthobullets` external link).
- **Trade-offs & Consequences:**
  - BodyParts3D 4.0 provides skeletal and arterial meshes but not peripheral limb nerves (median/ulnar/radial/peroneal), so `Fracture3DScene` pairs real BodyParts3D arteries with procedural peripheral nerve paths and procedural pediatric physes/fixation implants.

---

## ADR-007: Ultra-Minimal 44px Header, Unified Stage Strip & 4-Button 3D HUD

- **Context:** Even after consolidating the masthead into a single sticky header, the sticky Outline Quicklink bar, outer `XrayPanel` card wrapper, and 13 exposed 3D toolbar buttons still crowded the viewport and created visual noise over the 3D/radiograph stage.
- **Decision:** Shrink `Header` to a single sticky `44px` (`h-11`) bar keeping only `TopicNavBar` on the left and 3 controls on the right (`Red flags` drawer toggle, `Open Fx`, Light / PACS Dark toggle). Remove the sticky Outline bar and scroll-spy from `DetailPanel`, moving subtype pills into a unified single-row `XrayPanel` top strip (`headerLeft` left, `Compare | 3D | X-ray` right) with no outer card wrapper and a translucent film view switcher inside the PACS bezel. Prune `Fracture3DViewer` to 4 floating controls (`Controls` popover toggle, `Reset`, `Fullscreen`, bottom-left `Reduce & fix`), housing camera presets, render modes, overlay toggles (`Forces`, `Labels`, `Sync X-ray`), `Displace`/`Gap` sliders, and color legend inside the accessible `Controls` popover. Place expanded `Decision` and `Management` directly below the inline `Key points` disclosure row, followed by collapsed-by-default borderless hairline `Imaging` and `Overview` rows and a quiet footer carrying `BodyParts3D (CC BY 4.0)` attribution and the `Orthobullets` link.
- **Rationale:**
  - Maximizes unobstructed viewport space for the 3D + radiograph comparison stage with zero card-in-card nesting and Linear/Swiss hairline density.
  - Preserves keyboard accessibility (`Escape` focus restore, `⌘K` topic picker, `aria-expanded`/`aria-pressed` states) while eliminating redundant chrome and middle-dot metadata noise.
  - Keeps `Red flags` one click away at any scroll depth, while surfacing `Decision` and `Management` immediately below the stage.
- **Trade-offs & Consequences:**
  - Secondary 3D controls (camera presets, render mode, displacement/gap sliders, overlay toggles) require one extra click into the `Controls` popover in exchange for a clean unobstructed canvas.
  - Keeping `XrayPanel` mounted while scrolling down relies on `IntersectionObserver` viewport pausing (`Fracture3DScene.setPaused`) so off-screen WebGL scenes stop scheduling `requestAnimationFrame`.
  - **Rejected Alternatives:** Separate 2-row masthead or persistent Outline bar (redundant vertical chrome); always-visible 13-button 3D HUD (occludes bone anatomy); isolated 4-tab view (hides `Decision`/`Management` context).

---

## ADR-008: Deterministic Gustilo-Anderson Open Fracture & CDC Tetanus Prophylaxis Engine

- **Context:** Open fractures in the ED require rapid, error-resistant weight-based antimicrobial selection (accounting for Gustilo grade, pediatric vs. adult dosing, severe beta-lactam allergy, MRSA risk, water/soil contamination, and obesity) alongside CDC tetanus/TIG prophylaxis.
- **Decision:** Implement `src/utils/openFractureEngine.ts` as a pure, stateless engine surfaced via `src/components/OpenFractureModal.tsx`, decoupled from fracture-topic schemas and validated with unit tests (`src/__tests__/openFractureEngine.test.ts`). Compare clinical thresholds (`>= 120 kg`, `> 100 kg` Gentamicin AdjBW caveat) against unrounded `clampRawWeightKg`, preserve fractional input weights to `0.1 kg`, round small pediatric doses via `roundPediatricMg`, enforce EAST Type III stop rules (`48–72 h post-injury OR 24 h post-soft-tissue coverage, whichever occurs first`), add HIV/severe immunodeficiency TIG overrides, and gate actionable dosing rows when weight input is cleared or invalid.
- **Rationale:** Prevents silent underdosing/overdosing edge cases (e.g., 4 kg infant rounding, 90 kg adolescent capping, 119.96 kg rounding across the 120 kg Cefazolin threshold, and duplicate Metronidazole with Clindamycin) while keeping zero backend or network dependencies.
- **Trade-offs & Consequences:** Height and sex are not collected in the modal, so exact Ideal/Adjusted Body Weight (IBW/AdjBW) cannot be computed; the engine instead surfaces an explicit AdjBW dosing caveat for adult Gentamicin when `weight > 100 kg`.

---

## Known Constraints & Technical Debt Ledger

1. **Lazy Offline X-ray Caching (`public/sw.js`):** Unvisited `.webp` radiographs are not precached on initial Service Worker install. If strict "100% of films available offline immediately after first load" becomes a requirement, add an optional *"Download All Offline Films (`3.4 MB`)"* background cache warmer button in `Header` rather than blocking initial install.
2. **Manual Service Worker Cache Version (`CACHE_NAME`):** `public/sw.js` uses a static string (`er-ortho-shell-v5`). Vite's content-hashed `assets/index-*.js` and `index-*.css` update naturally via network-first `index.html` navigations, but changes to unhashed `public/` files (`icon.svg`, `manifest.webmanifest`, or replaced `.webp` filenames) require bumping `CACHE_NAME` or renaming the asset.
3. **URL Deep-Linking / History State:** `App.tsx` stores `selectedId` and `patientGroup` purely in React `useState` without syncing to URL hash/query parameters (e.g., `#topic=adult-distal-radius`). Adding lightweight hash synchronization would allow clinicians to bookmark or share direct links to specific fracture topics or subtypes while preserving static GitHub Pages compatibility.
4. **`@types/node` Omission in `tsconfig.json`:** `tsconfig.json` targets browser DOM types exclusively (`"types": ["vite/client"]`), so `src/__tests__/dataIntegrity.test.ts` uses three `// @ts-expect-error` annotations on `node:fs`, `node:path`, and `node:url` imports so `tsc --noEmit` succeeds without polluting browser globals with Node types. Splitting a `tsconfig.test.json` (or adding `@types/node` scoped solely to test configs) would remove those suppressions cleanly.
5. **Global Subtype ID Namespace:** `SUBTYPE_XRAYS` merges all three cohort maps into a single `Record<string, XrayImage[]>`. While pediatric subtypes are prefixed (`peds-clav-*`, `peds-dr-*`), several adult subtypes use shorter classification slugs (`compression`, `burst`, `mason-1`). Adding a uniqueness assertion on `subtype.id` across all topics in `dataIntegrity.test.ts` will guard against accidental key collisions as new topics are added.
6. **Three.js Bundle Chunk Splitting:** The production build currently emits one `~1.54 MB` JS bundle (`gzip ~409 KB`) containing React, clinical datasets, and `three`. Configuring Rollup `manualChunks` (or lazy `import()`) for `three` will improve initial parse/cache efficiency on mobile devices.
