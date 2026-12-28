# ARCHITECTURE.md — Structural Diary & Module Seams

Structural reference for **ER Ortho Trauma Atlas**. Documents module boundaries, directional import rules, runtime data flows, asset resolution, and automated verification seams.

---

## 1. System Overview

`ER Ortho Trauma Atlas` is a **client-only, zero-backend Single-Page Application (SPA) and Progressive Web App (PWA)** built with **React 19**, **TypeScript 5.8 (strict)**, **Tailwind CSS v4 (`@tailwindcss/vite`)**, and **Vite 6**.

All clinical datasets, SVG anatomical skeletons, SVG fracture schematics, decision logic, and 198 `.webp` radiographs ship inside a self-contained static artifact (`dist/`) deployable to any static host or subpath (configured with `base: './'` for GitHub Pages).

```mermaid
flowchart TD
    subgraph StaticHost["Static Host / Service Worker Cache (public/sw.js)"]
        HTML["index.html + manifest.webmanifest"]
        Assets["JS/CSS Bundles + 198 WebP Films (public/xrays/*)"]
    end

    subgraph Core["Domain & Static Knowledge Layer"]
        Types["src/types/fracture.ts<br/>Contracts & ALL_FRACTURE_IDS (29)"]
        Data["src/data/{adultUpper,adultLower,pediatric}.ts<br/>FRACTURE_TOPICS (29 topics, 133 subtypes)"]
        XrayMeta["src/data/xrays/*.ts<br/>SUBTYPE_XRAYS -> /xrays/.../*.webp"]
        Engine["src/utils/decisionEngine.ts<br/>evaluateDecision()"]
    end

    subgraph UI["Presentation Layer (React 19 + CSS Custom Properties)"]
        App["src/App.tsx<br/>Root State: isDark, patientGroup, view, selectedId"]
        Header["Header.tsx<br/>Omnibox Search + Theme Toggle"]
        Skeleton["skeleton/SkeletonViewer.tsx<br/>AdultSkeletonSvg · PediatricSkeletonSvg · RegionalZoomModal"]
        Detail["DetailPanel.tsx<br/>Topic Header + RedFlagsBanner + 4 Section Tabs"]
        XrayPanel["XrayPanel.tsx<br/>SVG / X-ray / Compare + Fullscreen Lightbox"]
        Diagrams["diagrams/FractureDiagramSvg.tsx<br/>Upper · Lower/Pelvis/Spine · Pediatric Renderers"]
        Tabs["ImagingSection · DecisionChecker · ManagementSection"]
    end

    HTML --> App
    Types --> Data
    Types --> XrayMeta
    Types --> Engine
    Data --> App
    App --> Header
    App --> Skeleton
    App --> Detail
    Detail --> XrayMeta
    Detail --> XrayPanel
    Detail --> Tabs
    XrayPanel --> Diagrams
    XrayPanel --> Assets
    Tabs --> Engine
```

---

## 2. Module Responsibilities & Seams

| Layer / Path | Key Exports | Responsibility & Boundary Seam |
| :--- | :--- | :--- |
| **Contracts**<br/>`src/types/fracture.ts` | `FractureId`, `ALL_FRACTURE_IDS`, `FractureTopic`, `FractureSubtype`, `XrayImage`, `DecisionCriterion` | Pure TypeScript types plus the runtime `ALL_FRACTURE_IDS` tuple. Zero runtime imports. Single source of truth for schema shape. |
| **Decision Engine**<br/>`src/utils/decisionEngine.ts` | `evaluateDecision`, `DecisionEvaluation`, `DecisionRecommendation` | Pure, stateless function `(criteria, checkedIds) => DecisionEvaluation`. Zero React or DOM imports; unit-tested in isolation. |
| **Fracture Knowledge Base**<br/>`src/data/index.ts`<br/>`src/data/{adultUpper,adultLower,pediatric}.ts` | `FRACTURE_TOPICS`, `getFractureById` | Concatenates cohort arrays (`9 + 10 + 10 = 29` topics) and provides `O(N)` ID lookup. Read-only data modules importing only `src/types/fracture.ts`. |
| **Radiograph Registry**<br/>`src/data/xrays/index.ts`<br/>`src/data/xrays/{adultUpper,adultLower,pediatric}Xrays.ts` | `SUBTYPE_XRAYS`, `getSubtypeXrays` | Maps `subtype.id` to `XrayImage[]` metadata (relative `/xrays/...` paths, captions, views, licensing). Decoupled from `FractureTopic` objects so clinical text edits and film curation stay modular. |
| **App Shell & State**<br/>`src/main.tsx`, `src/App.tsx`, `src/index.css` | `App` | Mounts React root, registers `sw.js` in `PROD`, syncs `erortho-theme` with `document.documentElement` (`.dark` & `[data-theme="dark"]`), and coordinates `patientGroup`, `view`, and `selectedId` across the 12-column responsive layout (`4` cols sticky skeleton aside / `8` cols detail panel). |
| **Global Search & Theme Header**<br/>`src/components/Header.tsx` | `Header` | Sticky top bar with live client-side substring search (up to 8 matches across topic `name`, `region`, `classificationSystem`, `summary`, and subtype `name`/`shortLabel`/`description`), cohort counters, and Light / PACS Dark switcher. |
| **Anatomical Skeleton Subsystem**<br/>`src/components/skeleton/*` | `SkeletonViewer`, `AdultSkeletonSvg`, `PediatricSkeletonSvg`, `RegionalZoomModal`, `BONE_LABELS`, `createHotspotHandlers` | Interactive coronal skeleton SVGs (`anterior`/`posterior`), non-overlapping hover/selection status strip, pulsing active hotspot rings, teal open-physis bands on pediatric bones, and modal zoom views for dense regions (`hand-wrist`, `foot-ankle`, `spine`). |
| **Topic Workspace & Clinical Sections**<br/>`src/components/{DetailPanel,RedFlagsBanner,ImagingSection,DecisionChecker,ManagementSection}.tsx` | `DetailPanel` | Renders topic summary, epidemiology, OrthoBullets deep link, permanent `RedFlagsBanner`, and four stateful tabs (`types`, `imaging`, `decision`, `management`). Resets `activeTab` and `subtypeIndex` whenever `topic.id` changes. |
| **Visual Comparison & Lightbox**<br/>`src/components/XrayPanel.tsx` | `XrayPanel` | Manages `svg` / `xray` / `compare` mode state, multi-film view pills, subpath-safe asset URL resolution (`resolveAssetUrl`), loading/error states with external source fallback, and a keyboard-accessible (`Escape`, `ArrowLeft`, `ArrowRight`) 1×/2× fullscreen radiology lightbox. |
| **Vector Schematic Subsystem**<br/>`src/components/diagrams/*` | `FractureDiagramSvg`, `diagramPrimitives`, cohort diagram renderers | Renders standardized `280×200` SVG fracture schematics with unique `useId()` marker/pattern prefixes (`idPrefix`), subtle radiographic grid, fracture lines (`FxLine`), displacement vectors, angle arcs, physis lines, view badges, and legend strip. |
| **PWA & Static Assets**<br/>`public/{sw.js,manifest.webmanifest,icon.svg,xrays/**}` | Static HTTP assets | Offline-capable Web App Manifest, Service Worker, and 29 topic folders containing 198 `.webp` radiographs (`3.37 MB` total). |
| **Verification & CI/CD**<br/>`src/__tests__/*`, `.github/workflows/deploy-pages.yml` | Vitest suites & GitHub Actions workflow | Automated validation of decision logic, schema completeness, SVG coverage, and binary WebP asset integrity prior to every GitHub Pages deployment. |

---

## 3. Directional Dependency Rules

Enforce strict one-way dependencies across directories to prevent circular imports and keep domain logic testable without a DOM environment:

```text
src/types/fracture.ts          (Leaf layer: imports nothing)
   ▲
   ├── src/utils/decisionEngine.ts    (Pure logic: imports types/ only)
   ├── src/data/**                    (Static data: imports types/ only)
   └── src/components/**
          ├── diagrams/*              (Pure SVG presenters: import types/ + sibling primitives)
          ├── skeleton/*              (Anatomical presenters: import types/ + lucide-react)
          ├── DetailPanel & sections  (Import types/, data/xrays, utils/decisionEngine, diagrams/, lucide-react)
          └── App.tsx                 (Composition root: imports types/, data/, components/*)
                 ▲
                 └── main.tsx         (Entrypoint: imports App.tsx + index.css)
```

**Hard Boundaries:**
1. `src/types/` and `src/utils/` must **never** import from `react`, `src/data/`, or `src/components/`.
2. `src/data/` must **never** import from `src/components/` or `src/utils/`.
3. `src/components/skeleton/` and `src/components/diagrams/` receive selection/topic context strictly via props—never by reading `src/data/` directly.

---

## 4. Key Runtime Flows

### 4.1 Topic Selection & Cohort Synchronization
Selection originates from four UI entry points—**Skeleton SVG hotspot**, **Regional Zoom Modal**, **Quick-Select pills**, or **Header search dropdown**—and converges in `App.tsx`:
1. `handleSelectFracture(id)` (or `handleSelectFromSearch(id, group)`) updates `selectedId` and automatically switches `patientGroup` if the target topic belongs to the other cohort.
2. `handleChangePatientGroup(nextGroup)` preserves `selectedId` if compatible, or falls back to `adult-distal-radius` (Adult) / `peds-supracondylar` (Pediatric).
3. `DetailPanel` observes `topic.id` via `useEffect`, resetting `subtypeIndex` to `0` and `activeTab` to `'types'`, while `DecisionChecker` resets `checkedIds` to an empty `Set` on `fractureId` change.

### 4.2 Subtype Schematic & Radiograph Pipeline
```mermaid
sequenceDiagram
    participant DP as DetailPanel
    participant XR as src/data/xrays/index.ts
    participant XP as XrayPanel
    participant FD as FractureDiagramSvg
    participant SW as Browser / public/sw.js

    DP->>XR: getSubtypeXrays(activeSubtype.id)
    XR-->>DP: XrayImage[] (1..N films)
    DP->>XP: props (fractureId, subtypeId, subtypeIndex, diagramKey, xrays)
    alt mode === 'svg' or 'compare'
        XP->>FD: render schematic (280x200 viewBox, useId() defs)
        FD-->>XP: Upper ?? LowerPelvisSpine ?? Pediatric ?? Generic fallback SVG
    end
    alt mode === 'xray' or 'compare'
        XP->>XP: resolveAssetUrl(activeXray.src) via import.meta.env.BASE_URL
        XP->>SW: GET <base>/xrays/<fracture-id>/<file>.webp
        SW-->>XP: Cached or network 200 WebP response
    end
```

### 4.3 Deterministic Bedside Decision Evaluation
`evaluateDecision(criteria, checkedIds)` in `src/utils/decisionEngine.ts` partitions checked criteria in a single pass and applies strict short-circuit clinical priority:
1. `counts.absoluteOp > 0` ➔ `'operative'` (*Operative Management Strongly Indicated*)
2. `counts.relativeOp > 0` ➔ `'relative-op'` (*Consider Operative Fixation — Shared Decision*, noting any concurrent `nonOpFavored` factors)
3. `counts.nonOpFavored > 0` ➔ `'non-operative'` (*Non-Operative Management Favored*)
4. None selected (or only unknown IDs) ➔ `'insufficient-data'` (*Select Findings to Evaluate Management*)

### 4.4 Subpath-Safe Routing & Offline Service Worker (`public/sw.js`)
- **Relative Base Path:** `vite.config.ts` sets `base: './'`, `index.html` links `./manifest.webmanifest` and `./icon.svg`, and `XrayPanel.resolveAssetUrl()` joins `import.meta.env.BASE_URL` with `/xrays/...` paths so assets resolve identically at `/` (local dev/preview) and `/erortho/` (GitHub Pages).
- **Service Worker Caching (`er-ortho-shell-v3`):**
  - Registered only when `import.meta.env.PROD` is true (`src/main.tsx`).
  - **Install / Activate:** Precaches `['./', './index.html', './manifest.webmanifest', './icon.svg']`, deletes older cache versions, and claims clients immediately.
  - **Navigation Requests (`request.mode === 'navigate'`):** **Network-first** with cache update of `./index.html` and offline fallback to cached `./index.html`.
  - **Same-Origin Static Assets (JS, CSS, `.webp` films):** **Cache-first** with runtime write-through caching on HTTP `200` `basic` responses.

---

## 5. Extension Seam: Adding or Updating a Fracture Topic

When adding a new `FractureId` or modifying subtypes, update all six seams atomically so `pnpm test` and `pnpm build` stay green:

1. **Contract (`src/types/fracture.ts`):** Add the new ID (`adult-*` or `peds-*`) to both the `FractureId` union and `ALL_FRACTURE_IDS`.
2. **Clinical Data (`src/data/adultUpper.ts` | `adultLower.ts` | `pediatric.ts`):** Author the `FractureTopic` object with `>= 3` globally unique `subtypes`, valid `https://www.orthobullets.com/...` URL, red flags, radiographic parameters, balanced `decisionCriteria`, indications, and management protocols.
3. **Radiographs (`public/xrays/<fracture-id>/` + `src/data/xrays/*Xrays.ts`):** Place valid `.webp` films (`> 2 KB`, `RIFF....WEBP`) in `public/xrays/<fracture-id>/` and register `>= 1` attributed `XrayImage` entry per `subtype.id`.
4. **Skeleton Hotspot (`src/components/skeleton/`):** Add a human label in `BONE_LABELS` (`AdultSkeletonSvg.tsx`) and wire clickable SVG path/hotspot handlers in `AdultSkeletonSvg.tsx` or `PediatricSkeletonSvg.tsx` (and `RegionalZoomModal.tsx` if inside a zoom region).
5. **Vector Diagram (`src/components/diagrams/`):** Implement subtype-aware schematic rendering for the new `FractureId` in `UpperExtremityDiagrams.tsx`, `LowerPelvisSpineDiagrams.tsx`, or `PediatricDiagrams.tsx`.
6. **Integrity Test (`src/__tests__/dataIntegrity.test.ts`):** Update exact topic/cohort/subtype count assertions (`29` topics, `19` adult / `10` pediatric, `133` subtypes) and run `pnpm test && pnpm build`.
