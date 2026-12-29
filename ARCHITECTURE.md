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
        Quick["src/data/quickActions.ts<br/>ER Quick Actions"]
        XrayMeta["src/data/xrays/*.ts<br/>SUBTYPE_XRAYS -> /xrays/.../*.webp"]
        Engine["src/utils/decisionEngine.ts<br/>evaluateDecision()"]
        OpenFxEngine["src/utils/openFractureEngine.ts<br/>evaluateOpenFracturePlan()"]
    end

    subgraph UI["Presentation Layer (React 19 + Three.js + CSS Custom Properties)"]
        App["src/App.tsx<br/>Root State: isDark, patientGroup, selectedId, openFxModal"]
        Header["Header.tsx<br/>Sticky 44px Bar + --header-height + Red flags Drawer"]
        TopNav["TopicNavBar.tsx<br/>Primary Topic Title & ⌘K Popover Picker"]
        Detail["DetailPanel.tsx<br/>Continuous Flow + Key Points + Collapsed Imaging/Overview + Footer"]
        XrayPanel["XrayPanel.tsx<br/>Unified Subtype/Mode Strip · Compare / 3D / X-ray · Lightbox"]
        Anatomy3D["anatomy3d/Fracture3DViewer.tsx<br/>4-Button HUD + Controls Popover · Three.js PBR · rAF Pause"]
        Sections["DecisionChecker · ManagementSection · Collapsible Imaging"]
        OpenFxModal["OpenFractureModal.tsx<br/>Gustilo-Anderson I–IIIC & CDC Tetanus Guide"]
    end

    HTML --> App
    Types --> Data
    Types --> Quick
    Types --> XrayMeta
    Types --> Engine
    Data --> App
    Quick --> Data
    App --> Header
    App --> Detail
    App --> OpenFxModal
    Header --> TopNav
    Detail --> XrayMeta
    Detail --> XrayPanel
    Detail --> Sections
    XrayPanel --> Anatomy3D
    XrayPanel --> Assets
    Sections --> Engine
    OpenFxModal --> OpenFxEngine
```

---

## 2. Module Responsibilities & Seams

| Layer / Path | Key Exports | Responsibility & Boundary Seam |
| :--- | :--- | :--- |
| **Contracts**<br/>`src/types/fracture.ts` | `FractureId`, `ALL_FRACTURE_IDS`, `FractureTopic`, `FractureSubtype`, `XrayImage`, `DecisionCriterion` | Pure TypeScript types plus the runtime `ALL_FRACTURE_IDS` tuple. Zero runtime imports. Single source of truth for schema shape. |
| **Decision & Dosing Engines**<br/>`src/utils/{decisionEngine,openFractureEngine}.ts` | `evaluateDecision`, `evaluateOpenFracturePlan`, `clampWeightKg` | Pure, stateless clinical engines. Zero React or DOM imports; unit-tested in isolation (`clampRawWeightKg` drives threshold comparisons while `roundPediatricMg` rounds small pediatric doses). |
| **3D Math & Sync Utils**<br/>`src/utils/{forceArrowMath,fractureDisplacement,xrayCameraSync,viewMode}.ts` | Vector math, displacement, camera sync & view-mode helpers | Pure utilities decoupling 3D geometry math and camera alignment from React components. |
| **Fracture Knowledge Base**<br/>`src/data/index.ts`<br/>`src/data/{adultUpper,adultLower,pediatric,quickActions}.ts` | `FRACTURE_TOPICS`, `getFractureById`, `QUICK_ACTIONS` | Concatenates cohort arrays (`9 + 10 + 10 = 29` topics) with ER quick actions and provides `O(N)` ID lookup. Read-only data modules importing only `src/types/fracture.ts`. |
| **Radiograph Registry**<br/>`src/data/xrays/index.ts`<br/>`src/data/xrays/{adultUpper,adultLower,pediatric}Xrays.ts` | `SUBTYPE_XRAYS`, `getSubtypeXrays` | Maps `subtype.id` to `XrayImage[]` metadata (relative `/xrays/...` paths, captions, views, licensing). Decoupled from `FractureTopic` objects so clinical text edits and film curation stay modular. |
| **App Shell & State**<br/>`src/main.tsx`, `src/App.tsx`, `src/{tokens,base,index}.css` | `App` | Mounts React root, registers `sw.js` in `PROD`, syncs `erortho-theme` with `document.documentElement` (`.dark` & `[data-theme="dark"]`), and coordinates `patientGroup`, `selectedId`, and `isOpenFxModalOpen` in a full-width single-column workspace (`max-w-[1440px]`). |
| **Consolidated Sticky Top Bar**<br/>`src/components/Header.tsx` | `Header` | Single sticky `44px` (`h-11`) top bar housing the Bone icon + `ER Ortho` wordmark (hidden `<sm`), `1px` divider, `TopicNavBar` primary title/picker, and 3 right-side controls: `Red flags`, `Open Fx` (`data-testid="open-fx-guide-button"`), and Light / PACS Dark toggle. Observes its own height with `ResizeObserver` to publish `--header-height` on `document.documentElement`, and renders the sticky `RedFlagsBanner` drawer underneath (`Escape` restores focus and ignores foreground modal dialogs). |
| **Unified Topic Picker Popover**<br/>`src/components/TopicNavBar.tsx` | `TopicNavBar` | Sleek borderless `h-8` trigger doubling as the primary topic heading (`Adult`/`Peds`, full `topic.name`, `topic.region` on `lg+`, `⌘K`). Opens a popover with live cross-cohort search, `Adult (19)` / `Pediatric (10)` toggle, region filters, and a 2-column topic list with keyboard focus restoration. |
| **Continuous Single-Page Workspace**<br/>`src/components/{DetailPanel,RedFlagsBanner,ImagingSection,DecisionChecker,ManagementSection,ERQuickView}.tsx` | `DetailPanel` | Renders an `sr-only` topic `<h2>` with no sticky outline bar or scroll-spy (keeps `SectionTab` export and optional `requestedTab` prop for compatibility). Passes compact subtype pills into `XrayPanel`'s `headerLeft` slot, followed by a hairline inline `Key points` disclosure row, expanded **`Decision`** and **`Management`** sections, borderless hairline collapsed-by-default **`Imaging`** (comma-separated counts) and **`Overview`** rows, and a quiet hairline footer with `BodyParts3D (CC BY 4.0)` attribution (left) and `Orthobullets` external link (right). |
| **Open Fracture Modal**<br/>`src/components/OpenFractureModal.tsx` | `OpenFractureModal` | Accessible modal dialog (focus trap/restore, `Escape`, decimal weight input gated on valid positive weight) rendering Gustilo-Anderson I–IIIC regimens and CDC tetanus/TIG comparison tables synced to `initialPatientGroup`. |
| **Visual Comparison & Lightbox**<br/>`src/components/XrayPanel.tsx` | `XrayPanel` | Outer card wrapper removed (`space-y-2` directly on canvas with 1px hairline borders). Renders one compact unified top strip (`headerLeft` subtype pills left, `Compare \| 3D \| X-ray` segmented control right) and places a translucent top-left film view switcher inside the PACS bezel when `xrays.length > 1`. Keeps a single mounted `Fracture3DViewer` instance across layout and CSS fullscreen transitions, forwards `syncView`/`onToggleSyncView` in compare mode, passes `hasXray` for accurate WebGL fallback text, and provides a keyboard-accessible (`Escape`, `ArrowLeft`, `ArrowRight`) 1×/2× fullscreen radiology lightbox. |
| **Three.js Living Anatomy Subsystem**<br/>`src/components/anatomy3d/*` | `Fracture3DViewer`, `Fracture3DScene`, `FRACTURE_3D_CONFIGS`, `buildBoneAssembly`, `loadAnatomicalArchetype`, `buildRealBoneAssembly`, `splitGeometryByPlane`, `buildFixationHardware`, `buildForceArrows`, `createAnatomyMaterials` | Pure Three.js PBR engine rendering all **19/19** real **BodyParts3D 4.0** `.glb` assemblies (`public/models/anatomy/*.glb`) with multi-plane runtime splitting, force vectors, joint dislocations, `IntersectionObserver` viewport pausing (`setPaused`), `PMREM` render-target disposal, and WebGL context-restoration recovery. Viewer chrome is pruned to 4 floating controls (`Controls` popover toggle, `Reset`, `Fullscreen`, and bottom-left `Reduce & fix`); the `Controls` popover holds camera presets (`3D/AP/Lat/Obl`), render modes (`Bone/Cutaway/X-ray`), overlay toggles (`Forces`, `Labels`, `Sync X-ray`), `Displace`/`Gap` sliders, and color legend. |
| **PWA & Static Assets**<br/>`public/{sw.js,manifest.webmanifest,icon.svg,ATTRIBUTION.md,xrays/**,models/anatomy/**}` | Static HTTP assets | Offline-capable Web App Manifest, Service Worker (`er-ortho-shell-v5`), 29 topic folders containing 198 `.webp` radiographs (`3.37 MB`), and all 19 real-anatomy `.glb` models (`2.1 MB` total, CC BY 4.0). |
| **Verification & CI/CD**<br/>`src/__tests__/*`, `.github/workflows/deploy-pages.yml` | 10 Vitest suites (59 tests) & GitHub Actions workflow | Automated validation of decision logic, open-fracture dosing, schema completeness, 3D multi-fragment splits, joint dislocations, force arrows, displacement, and binary WebP asset integrity prior to every GitHub Pages deployment. |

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
Selection originates from the unified **`TopicNavBar` `⌘K` popover** (cross-cohort search, cohort toggle, and region filters) and converges in `App.tsx`:
1. `handleSelectFracture(id)` updates `selectedId` and automatically switches `patientGroup` if the target topic belongs to the other cohort.
2. `handleChangePatientGroup(nextGroup)` preserves `selectedId` if compatible, or falls back to `adult-distal-radius` (Adult) / `peds-supracondylar` (Pediatric).
3. `Header` closes any open `Red flags` drawer on `topic.id` change, while `DetailPanel` resets `subtypeIndex` to `0`, `showImaging` to `false`, `showOverview` to `false`, and `showKeyPoints` to `false`. `DecisionChecker` resets `checkedIds` to an empty `Set` on `fractureId` change.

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
- **Service Worker Caching (`er-ortho-shell-v5`):**
  - Registered only when `import.meta.env.PROD` is true (`src/main.tsx`).
  - **Install / Activate:** Precaches `['./', './index.html', './manifest.webmanifest', './icon.svg']`, deletes older cache versions, and claims clients immediately.
  - **Navigation Requests (`request.mode === 'navigate'`):** **Network-first** with cache update of `./index.html` and offline fallback to cached `./index.html`.
  - **Same-Origin Static Assets (JS, CSS, `.webp` films, `.glb` models):** **Cache-first** with runtime write-through caching on HTTP `200` `basic` responses.

### 4.5 Open Fracture Prophylaxis Evaluation (`OpenFractureModal` → `openFractureEngine.ts`)
1. Opening `OpenFx` from `Header` syncs `patientGroup` and default weight (`75 kg` adult / `25 kg` pediatric) inside `OpenFractureModal` via `useEffect` on `isOpen`.
2. Empty, zero, or negative weights trigger inline `role="alert"` validation and gate actionable IV dosing cards until a valid positive weight is entered.
3. Valid inputs call `evaluateOpenFracturePlan(input)`, which evaluates clinical thresholds (`>= 120 kg`, `> 100 kg` Gentamicin AdjBW caveat) against unrounded `clampRawWeightKg`, rounds pediatric mg doses via `roundPediatricMg`, enforces allergy/contamination/MRSA/EAST duration rules, and applies CDC tetanus/TIG overrides (`severelyImmunocompromised`).

---

## 5. Extension Seam: Adding or Updating a Fracture Topic

When adding a new `FractureId` or modifying subtypes, update all five seams atomically so `pnpm test` and `pnpm build` stay green:

1. **Contract (`src/types/fracture.ts`):** Add the new ID (`adult-*` or `peds-*`) to both the `FractureId` union and `ALL_FRACTURE_IDS`.
2. **Clinical Data (`src/data/adultUpper.ts` | `adultLower.ts` | `pediatric.ts`):** Author the `FractureTopic` object with `>= 3` globally unique `subtypes`, valid `https://www.orthobullets.com/...` URL, red flags, radiographic parameters, balanced `decisionCriteria`, indications, and management protocols.
3. **Radiographs (`public/xrays/<fracture-id>/` + `src/data/xrays/*Xrays.ts`):** Place valid `.webp` films (`> 2 KB`, `RIFF....WEBP`) in `public/xrays/<fracture-id>/` and register `>= 1` attributed `XrayImage` entry per `subtype.id`.
4. **Three.js 3D Config (`src/components/anatomy3d/fractureConfigs.ts`):** Register the topic's `BoneArchetype`, neurovascular structures, default deforming forces, label anchors, and an explicit `Subtype3DProfile` entry for every `subtype.id`.
5. **Integrity Test (`src/__tests__/dataIntegrity.test.ts`):** Update exact topic/cohort/subtype count assertions (`29` topics, `19` adult / `10` pediatric, `133` subtypes) and run `pnpm test && pnpm build`.
