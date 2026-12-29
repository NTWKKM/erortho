# ER Ortho Trauma Atlas

Offline-first orthopedic trauma reference and bedside clinical decision-support Progressive Web App (PWA) for emergency department clinicians. Built as a zero-backend static bundle with **29 OrthoBullets-aligned fracture topics** (19 adult, 10 pediatric), **133 fracture subtypes**, **19 real BodyParts3D 4.0 `.glb` 3D anatomical models** with runtime multi-plane fracture splitting, **198 local WebP radiographs** (`3.37 MB`), radiographic alignment limits, ER red flags, a deterministic operative vs. non-operative decision engine, and a **Gustilo-Anderson Open Fracture & CDC Tetanus Prophylaxis Guide**.

Live deployment target: GitHub Pages (`https://ntwkkm.github.io/erortho/`)

---

## Core Capabilities

- **Consolidated Sticky Top Bar & `⌘K` Topic Picker** — Single-row sticky header combining the active fracture title/picker (`Adult`/`Peds`, full topic name, region, live cross-cohort search across bones, eponyms, and classifications), `Red flags` & `Overview` sticky drawers (with `Escape` dismissal and foreground-modal guard), `Orthobullets` reference link, `Open Fx` guide trigger, and theme toggle.
- **Continuous Single-Page Flow with Sticky Outline Quicklinks** — Scroll-spy outline bar (`Types`, collapsible `Imaging`, `Decision`, `Management`) anchored dynamically to `--header-height` via `ResizeObserver` with `prefers-reduced-motion` support; `Imaging` starts collapsed and auto-expands when selected from the outline.
- **Three.js 3D Living Anatomy & Dual-Mode Comparison (`XrayPanel`)** — Real BodyParts3D 4.0 `.glb` bone and arterial meshes across all 19 bone archetypes with runtime multi-plane mesh splitting (closed-loop 2D end caps with holes), force vectors, joint dislocations, `Bone` / `Cutaway` / `X-ray` modes, `Reduce & Fix` implant preview, viewport-aware `IntersectionObserver` loop pausing, procedural fallback parity, and side-by-side comparison with **198 local WebP radiographs** (plus fullscreen 3D and 1×/2× keyboard-navigable lightbox).
- **Gustilo-Anderson Open Fracture Guide (`OpenFractureModal`)** — Weight-based adult and pediatric antibiotic dosing (Types I–IIIC, allergy/contamination/MRSA/obesity AdjBW caveats, unrounded threshold checks with `roundPediatricMg`), plus CDC tetanus/TIG prophylaxis including HIV/severe immunodeficiency overrides.
- **Deterministic Decision Checker** — Real-time bedside evaluation prioritizing `absolute-op` > `relative-op` > `non-op-favored` clinical and radiographic findings with transparent rationales.
- **Dual Clinical Themes & Offline PWA** — Minimal Swiss monochrome light theme (`#f8f7f4`) and high-contrast **PACS Dark Mode** (`#0b0f14`), backed by a precached app shell (`er-ortho-shell-v5`) and runtime same-origin asset caching via `public/sw.js`.

---

## Anatomical Coverage (29 Topics · 133 Subtypes)

| Cohort | Topics | Anatomical Scope & Primary Classifications |
| :--- | :---: | :--- |
| **Adult Upper Extremity** | 9 | Clavicle (Neer/AO/Allman), Proximal Humerus (Neer 4-part), Humeral Shaft (AO 12 / Holstein-Lewis), Distal Humerus (AO 13 / Milch / Jupiter), Radial Head (Mason), Olecranon (Mayo / Schatzker), Forearm (Monteggia Bado / Galeazzi), Distal Radius (Fernandez / Eponyms), Scaphoid (Herbert / Russe) |
| **Adult Lower / Pelvis / Spine** | 10 | Spine (TLICS / Denis / AO), Pelvic Ring (Young-Burgess / Tile), Acetabulum (Letournel-Judet), Femoral Neck (Garden / Pauwels), Intertrochanteric (AO 31A / Evans), Femoral Shaft (Winquist-Hansen), Tibial Plateau (Schatzker / 3-Column), Tibial Shaft (Gustilo-Anderson / Tscherne / AO 42), Ankle (Danis-Weber / Lauge-Hansen), Calcaneus (Sanders / Essex-Lopresti / Beavis) |
| **Pediatric Trauma** | 10 | Open Physis (Salter-Harris I–V), Clavicle (Allman / Birth), Proximal Humerus (Neer-Horowitz), Supracondylar Humerus (Modified Gartland), Lateral Condyle (Milch / Weiss), Medial Epicondyle, Forearm (Torus / Greenstick / Plastic / Monteggia), Distal Radius, Femoral Shaft (Age & 49 kg algorithm), Tibia & Ankle (Toddler / Cozen / Tillaux / Triplane) |

---

## Quick Start

**Prerequisites:** Node.js `>= 22`, `pnpm` `>= 10` (CI uses Node 22 + `pnpm` 11).

```bash
# Install dependencies
pnpm install

# Start local development server (Vite HMR)
pnpm dev

# Run data-integrity & decision-engine test suites (Vitest)
pnpm test

# Typecheck (tsc --noEmit) and build production static bundle into dist/
pnpm build

# Preview production build locally
pnpm preview
```

---

## Repository Layout

```text
erortho/
├── index.html                        # App entry HTML, theme-color meta, PWA manifest link
├── scripts/
│   └── extract-anatomy-glb.mjs       # BodyParts3D 4.0 .glb extraction & normalization script
├── public/
│   ├── icon.svg                      # App vector icon (maskable PWA icon)
│   ├── manifest.webmanifest          # Standalone PWA manifest (relative ./ scope)
│   ├── sw.js                         # Service Worker (er-ortho-shell-v5 cache)
│   ├── ATTRIBUTION.md                # BodyParts3D 4.0 CC BY 4.0 attribution
│   ├── models/anatomy/               # 19 normalized .glb bone & arterial meshes (2.1 MB)
│   └── xrays/<fracture-id>/          # 198 curated offline .webp radiographs across 29 folders
├── src/
│   ├── main.tsx                      # React 19 root mount + PROD service worker registration
│   ├── App.tsx                       # Top-level state (theme, cohort, selected fracture, Open Fx modal)
│   ├── tokens.css                    # Minimal Swiss monochrome & PACS Dark design tokens
│   ├── base.css                      # Base typography & reset rules
│   ├── index.css                     # Tailwind v4 entry importing tokens.css & base.css
│   ├── types/fracture.ts             # Canonical TypeScript contracts & ALL_FRACTURE_IDS (29)
│   ├── utils/                        # Pure logic & 3D math modules
│   │   ├── decisionEngine.ts         # Deterministic operative vs. non-operative evaluator
│   │   ├── openFractureEngine.ts     # Gustilo-Anderson & CDC tetanus prophylaxis engine
│   │   ├── forceArrowMath.ts         # Deforming force vector geometry math
│   │   ├── fractureDisplacement.ts   # Fragment displacement/rotation helpers
│   │   ├── xrayCameraSync.ts         # 3D camera projection sync with radiograph views
│   │   └── viewMode.ts               # XrayPanel view-mode helpers
│   ├── data/                         # Static clinical datasets (adultUpper, adultLower, pediatric)
│   │   ├── quickActions.ts           # ER splint, NV check, pearl & consult triggers per topic
│   │   └── xrays/                    # Subtype-keyed XrayImage metadata & license attribution
│   ├── components/
│   │   ├── Header.tsx                # Consolidated sticky top bar + Red flags & Overview drawers
│   │   ├── TopicNavBar.tsx           # ⌘K topic picker popover & primary topic title trigger
│   │   ├── DetailPanel.tsx           # Sticky scroll-spy outline + continuous single-page flow
│   │   ├── XrayPanel.tsx             # Compare / 3D / X-ray stage + fullscreen & lightbox modals
│   │   ├── OpenFractureModal.tsx     # Gustilo-Anderson open fracture dosing & tetanus modal
│   │   ├── ERQuickView.tsx           # Rapid bedside ER quick-action summary view
│   │   ├── RedFlagsBanner.tsx        # Compartment risk, urgent consult & NV checklist banner
│   │   ├── ImagingSection.tsx        # Views & radiographic alignment parameters
│   │   ├── DecisionChecker.tsx       # Interactive triage checklist
│   │   ├── ManagementSection.tsx     # Indications & definitive management protocols
│   │   └── anatomy3d/                # Three.js PBR engine, .glb loader, multi-plane splitter, hardware
│   └── __tests__/                    # 10 Vitest suites (59 tests): data, 3D, decision & dosing
├── CONTEXT.md                        # Domain glossary, ubiquitous language & entity invariants
├── ARCHITECTURE.md                   # Module seams, dependency rules & runtime data flows
└── DESIGN.md                         # Architectural Decision Records (ADRs) & constraints
```

---

## Living Contract Diary

Before modifying schemas, adding fracture topics, or refactoring components, consult the root contract diaries:

- **[CONTEXT.md](./CONTEXT.md)** — Canonical orthopedic and codebase vocabulary, bounded contexts, ID conventions, and data invariants.
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** — Layered architecture, directional import rules, SVG/X-ray rendering pipelines, PWA caching strategy, and integrity gates.
- **[DESIGN.md](./DESIGN.md)** — Architectural Decision Records (zero-backend static bundle, dual SVG + WebP visual layer, deterministic triage engine, subpath-agnostic PWA, PACS theming) and technical debt ledger.

---

## Clinical Disclaimer & Attribution

- **Educational & Decision-Support Aid Only:** `ER Ortho Trauma Atlas` does **not** collect, process, or store Protected Health Information (PHI). All content is intended as a rapid reference for trained clinicians; verify every operative or non-operative plan with the attending orthopedic surgeon and institutional trauma protocols.
- **Radiograph Licensing:** Bundled `.webp` radiographs in `public/xrays/` carry per-film source attribution (`OrthoBullets`, `Wikimedia Commons`, `Radiopaedia`), original URLs, and license tags in `src/data/xrays/`, rendered directly beneath every film and inside the fullscreen lightbox.
- **3D Anatomy Licensing:** Real 3D anatomical bone and arterial meshes in `public/models/anatomy/` are adapted from **BodyParts3D 4.0** (© The Database Center for Life Science / DBCLS) via [`ashemag/human-atlas`](https://github.com/ashemag/human-atlas) under **CC BY 4.0** (see [`public/ATTRIBUTION.md`](public/ATTRIBUTION.md)).
