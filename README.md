# ER Ortho Trauma Atlas

Offline-first orthopedic trauma reference and bedside clinical decision-support Progressive Web App (PWA) for emergency department clinicians. Built as a zero-backend static bundle with **29 OrthoBullets-aligned fracture topics** (19 adult, 10 pediatric), **133 fracture subtypes**, bespoke SVG schematics paired with **198 local WebP radiographs** (`3.37 MB`), radiographic alignment limits, ER red flags, and a deterministic operative vs. non-operative decision engine.

Live deployment target: GitHub Pages (`https://ntwkkm.github.io/erortho/`)

---

## Core Capabilities

- **Interactive Anatomical Navigation** — Full-body Anterior/Posterior SVG skeletons for **Adult** and **Pediatric** (highlighting open physes), plus high-detail regional zoom modals (`hand-wrist`, `foot-ankle`, `spine`) and instant keyword search across bones, eponyms, and classification systems.
- **ER Red Flags & Neurovascular Triage** — Immediate visibility into urgent orthopedic consultation triggers, compartment syndrome risk tier (`low` / `moderate` / `high`), targeted neurovascular exam checklists, and open-fracture protocols.
- **Dual-Mode Visual Comparison (`XrayPanel`)** — Switch seamlessly between programmatic **SVG** schematics, local **X-ray** films (with multi-view pills, source attribution, and a 1×/2× keyboard-navigable radiology lightbox), and side-by-side **Compare** mode.
- **Radiographic Alignment Tables** — Standard views, special projections, CT/MRI indications, normal parameter values, and acceptable post-reduction / non-operative limits.
- **Deterministic Decision Checker** — Real-time bedside evaluation prioritizing `absolute-op` > `relative-op` > `non-op-favored` clinical and radiographic findings with transparent rationales.
- **Dual Clinical Themes & Offline PWA** — Light-first Clinical Editorial palette (`#f8f7f4`) and high-contrast **PACS Dark Mode** (`#0b0f14`), backed by a precached app shell and runtime same-origin asset caching via `public/sw.js`.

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
├── index.html                  # App entry HTML, theme-color meta, PWA manifest link
├── public/
│   ├── icon.svg                # App vector icon (maskable PWA icon)
│   ├── manifest.webmanifest    # Standalone PWA manifest (relative ./ scope)
│   ├── sw.js                   # Service Worker (er-ortho-shell-v3 cache)
│   └── xrays/<fracture-id>/    # 198 curated offline .webp radiographs across 29 folders
├── src/
│   ├── main.tsx                # React 19 root mount + PROD service worker registration
│   ├── App.tsx                 # Top-level state (theme, cohort, body view, selected fracture)
│   ├── index.css               # Tailwind v4 entry + Clinical Light / PACS Dark CSS tokens
│   ├── types/fracture.ts       # Canonical TypeScript contracts & ALL_FRACTURE_IDS (29)
│   ├── utils/decisionEngine.ts # Pure operative vs. non-operative evaluation engine
│   ├── data/                   # Static clinical datasets (adultUpper, adultLower, pediatric)
│   │   └── xrays/              # Subtype-keyed XrayImage metadata & license attribution
│   ├── components/             # Header, DetailPanel, XrayPanel, RedFlags, Imaging, Decision, Management
│   │   ├── skeleton/           # AdultSkeletonSvg, PediatricSkeletonSvg, RegionalZoomModal
│   │   └── diagrams/           # Programmatic fracture SVG primitives & cohort renderers
│   └── __tests__/              # Vitest unit & cross-layer data/asset integrity suites
├── CONTEXT.md                  # Domain glossary, ubiquitous language & entity invariants
├── ARCHITECTURE.md             # Module seams, dependency rules & runtime data flows
└── DESIGN.md                   # Architectural Decision Records (ADRs) & constraints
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
