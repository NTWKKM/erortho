# ARCHITECTURE.md — Structural Diary & Module Seams

Structural reference for **ER Ortho Trauma Atlas**. Documents module boundaries, directional import rules, runtime data flows, asset resolution, and automated verification seams.

---

## 1. System Overview

`ER Ortho Trauma Atlas` is a **client-only, zero-backend Single-Page Application (SPA) and Progressive Web App (PWA)** built with **React 19**, **TypeScript 5.8 (strict)**, **Tailwind CSS v4 (`@tailwindcss/vite`)**, and **Vite 6**.

All clinical datasets, procedural Three.js 3D living-anatomy models, decision logic, and 198 `.webp` radiographs ship inside a self-contained static artifact (`dist/`) deployable to any static host or subpath (configured with `base: './'` for GitHub Pages).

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

    subgraph UI["Presentation Layer (React 19 + Three.js + CSS Custom Properties)"]
        App["src/App.tsx<br/>Root State: isDark, patientGroup, selectedId"]
        Header["Header.tsx<br/>Omnibox Search + Theme Toggle"]
        TopNav["TopicNavBar.tsx<br/>Adult/Pediatric Toggle + Region Filters + Topic Pills"]
        Detail["DetailPanel.tsx<br/>Topic Header + RedFlagsBanner + 4 Section Tabs"]
        XrayPanel["XrayPanel.tsx<br/>Compare (default) / 3D / X-ray + Fullscreen Modals"]
        Anatomy3D["anatomy3d/Fracture3DViewer.tsx<br/>Three.js PBR Scene · Bone / Cutaway / X-ray · Fixation"]
        Tabs["ImagingSection · DecisionChecker · ManagementSection"]
    end

    HTML --> App
    Types --> Data
    Types --> XrayMeta
    Types --> Engine
    Data --> App
    App --> Header
    App --> TopNav
    App --> Detail
    Detail --> XrayMeta
    Detail --> XrayPanel
    Detail --> Tabs
    XrayPanel --> Anatomy3D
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
| **App Shell & State**<br/>`src/main.tsx`, `src/App.tsx`, `src/index.css` | `App` | Mounts React root, registers `sw.js` in `PROD`, syncs `erortho-theme` with `document.documentElement` (`.dark` & `[data-theme="dark"]`), and coordinates `patientGroup` and `selectedId` in a full-width single-column workspace (`max-w-[1440px]`). |
| **Global Search & Theme Header**<br/>`src/components/Header.tsx` | `Header` | Sticky top bar with live client-side substring search (up to 8 matches across topic `name`, `region`, `classificationSystem`, `summary`, and subtype `name`/`shortLabel`/`description`), cohort counters, and Light / PACS Dark switcher. |
| **Top Topic Navigation Bar**<br/>`src/components/TopicNavBar.tsx` | `TopicNavBar` | Replaces the legacy clickable skeleton sidebar. Provides `Adult (19)` / `Pediatric (10)` segmented toggle, region filter pills (`All`, `Upper Extremity`, `Spine & Pelvis`, `Lower Extremity` / `Physis`), and horizontal topic selection pills. |
| **Topic Workspace & Clinical Sections**<br/>`src/components/{DetailPanel,RedFlagsBanner,ImagingSection,DecisionChecker,ManagementSection}.tsx` | `DetailPanel` | Renders topic summary, epidemiology, OrthoBullets deep link, permanent `RedFlagsBanner`, and four stateful tabs (`types` — labeled `Types, 3D & X-ray`, `imaging`, `decision`, `management`). Allocates `xl:col-span-8` to `XrayPanel` for wide side-by-side comparison. |
| **Visual Comparison & Lightbox**<br/>`src/components/XrayPanel.tsx` | `XrayPanel` | Manages `compare` (default when `xrays.length > 0`) / `3d` / `xray` mode state, multi-film view pills, subpath-safe asset URL resolution (`resolveAssetUrl`), loading/error states with external source fallback, a fullscreen 3D modal, and a keyboard-accessible (`Escape`, `ArrowLeft`, `ArrowRight`) 1×/2× fullscreen radiology lightbox. |
| **Three.js Living Anatomy Subsystem**<br/>`src/components/anatomy3d/*` | `Fracture3DViewer`, `Fracture3DScene`, `FRACTURE_3D_CONFIGS`, `getFracture3DConfig`, `buildBoneAssembly`, `loadAnatomicalArchetype`, `buildRealBoneAssembly`, `splitGeometryByPlane`, `buildFixationHardware`, `createAnatomyMaterials` | Pure Three.js PBR engine (`three` + `@types/three`) rendering real **BodyParts3D 4.0** `.glb` bone & arterial meshes (`public/models/anatomy/*.glb` across all 19 `BoneArchetype` assemblies, sliced at runtime via `meshSplitter.ts`) with instant procedural fallback across all 29 topics / 133 subtypes offline. Supports Living Motion (idle sway, arterial pulse, oscillating deforming-force vectors), Camera Presets (`3D`, `AP`, `Lat`, `Obl`), Render Modes (`Bone`, `Cutaway`, `X-ray` Fresnel shader), Neurovascular 3D callouts, and `Reduce & Fix` implant preview. |
| **PWA & Static Assets**<br/>`public/{sw.js,manifest.webmanifest,icon.svg,ATTRIBUTION.md,xrays/**,models/anatomy/**}` | Static HTTP assets | Offline-capable Web App Manifest, Service Worker (`er-ortho-shell-v4`), 29 topic folders containing 198 `.webp` radiographs (`3.37 MB`), and all 19 real-anatomy `.glb` models (`2.1 MB` total, CC BY 4.0). |
| **Verification & CI/CD**<br/>`src/__tests__/*`, `.github/workflows/deploy-pages.yml` | Vitest suites & GitHub Actions workflow | Automated validation of decision logic, schema completeness, explicit 3D config coverage (29 topics / 133 subtypes), and binary WebP asset integrity prior to every GitHub Pages deployment. |

---

## 3. Directional Dependency Rules

Enforce strict one-way dependencies across directories to prevent circular imports and keep domain logic testable without a DOM environment:

```text
src/types/fracture.ts          (Leaf layer: imports nothing)
   ▲
   ├── src/utils/decisionEngine.ts    (Pure logic: imports types/ only)
   ├── src/data/**                    (Static data: imports types/ only)
   └── src/components/**
          ├── anatomy3d/*             (Pure Three.js presenters & configs: import types/ + three + lucide-react)
          ├── TopicNavBar.tsx         (Top cohort/region/topic bar: import types/ only)
          ├── DetailPanel & sections  (Import types/, data/xrays, utils/decisionEngine, anatomy3d/, lucide-react)
          └── App.tsx                 (Composition root: imports types/, data/, components/*)
                 ▲
                 └── main.tsx         (Entrypoint: imports App.tsx + index.css)
```

**Hard Boundaries:**
1. `src/types/` and `src/utils/` must **never** import from `react`, `src/data/`, or `src/components/`.
2. `src/data/` must **never** import from `src/components/` or `src/utils/`.
3. `src/components/anatomy3d/` receives selection/topic context strictly via props—never by reading `src/data/` directly.

---

## 4. Key Runtime Flows

### 4.1 Topic Selection & Cohort Synchronization
Selection originates from two UI entry points—**`TopicNavBar` pills** (with cohort & region filtering) or **Header search dropdown**—and converges in `App.tsx`:
1. `handleSelectFracture(id)` (or `handleSelectFromSearch(id, group)`) updates `selectedId` and automatically switches `patientGroup` if the target topic belongs to the other cohort.
2. `handleChangePatientGroup(nextGroup)` preserves `selectedId` if compatible, or falls back to `adult-distal-radius` (Adult) / `peds-supracondylar` (Pediatric).
3. `DetailPanel` observes `topic.id` via `useEffect`, resetting `subtypeIndex` to `0` and `activeTab` to `'types'`, while `DecisionChecker` resets `checkedIds` to an empty `Set` on `fractureId` change.

### 4.2 Subtype 3D Living Anatomy & Radiograph Pipeline
```mermaid
sequenceDiagram
    participant DP as DetailPanel
    participant XR as src/data/xrays/index.ts
    participant XP as XrayPanel
    participant FV as Fracture3DViewer
    participant SW as Browser / public/sw.js

    DP->>XR: getSubtypeXrays(activeSubtype.id)
    XR-->>DP: XrayImage[] (1..N films)
    DP->>XP: props (fractureId, subtypeId, diagramKey, isDark, xrays)
    alt mode === '3d' or 'compare'
        XP->>FV: mount/update Three.js Fracture3DScene
        FV-->>XP: Bone / Cutaway / X-ray WebGL + projected 3D labels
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
- **Service Worker Caching (`er-ortho-shell-v4`):**
  - Registered only when `import.meta.env.PROD` is true (`src/main.tsx`).
  - **Install / Activate:** Precaches `['./', './index.html', './manifest.webmanifest', './icon.svg']`, deletes older cache versions, and claims clients immediately.
  - **Navigation Requests (`request.mode === 'navigate'`):** **Network-first** with cache update of `./index.html` and offline fallback to cached `./index.html`.
  - **Same-Origin Static Assets (JS, CSS, `.webp` films):** **Cache-first** with runtime write-through caching on HTTP `200` `basic` responses.

---

## 5. Extension Seam: Adding or Updating a Fracture Topic

When adding a new `FractureId` or modifying subtypes, update all five seams atomically so `pnpm test` and `pnpm build` stay green:

1. **Contract (`src/types/fracture.ts`):** Add the new ID (`adult-*` or `peds-*`) to both the `FractureId` union and `ALL_FRACTURE_IDS`.
2. **Clinical Data (`src/data/adultUpper.ts` | `adultLower.ts` | `pediatric.ts`):** Author the `FractureTopic` object with `>= 3` globally unique `subtypes`, valid `https://www.orthobullets.com/...` URL, red flags, radiographic parameters, balanced `decisionCriteria`, indications, and management protocols.
3. **Radiographs (`public/xrays/<fracture-id>/` + `src/data/xrays/*Xrays.ts`):** Place valid `.webp` films (`> 2 KB`, `RIFF....WEBP`) in `public/xrays/<fracture-id>/` and register `>= 1` attributed `XrayImage` entry per `subtype.id`.
4. **Three.js 3D Config (`src/components/anatomy3d/fractureConfigs.ts`):** Register the topic's `BoneArchetype`, neurovascular structures, default deforming forces, label anchors, and an explicit `Subtype3DProfile` entry for every `subtype.id`.
5. **Integrity Test (`src/__tests__/dataIntegrity.test.ts`):** Update exact topic/cohort/subtype count assertions (`29` topics, `19` adult / `10` pediatric, `133` subtypes) and run `pnpm test && pnpm build`.
