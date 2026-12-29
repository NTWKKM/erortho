# CONTEXT.md — Domain Vocabulary & Bounded Contexts

Living domain dictionary and entity relationship contract for **ER Ortho Trauma Atlas** (`er-ortho-trauma-atlas`). Keep all TypeScript types (`src/types/fracture.ts`), clinical datasets (`src/data/`), UI labels (`src/components/`), and tests (`src/__tests__/`) aligned with the ubiquitous language defined below.

---

## 1. Product Identity & Clinical Scope

- **System Role:** Bedside emergency department (ED) orthopedic trauma atlas and clinical decision-support aid for rapid fracture classification, neurovascular red-flag screening, radiographic alignment verification, and initial ER immobilization vs. operative consultation triage.
- **Zero-PHI Boundary:** The application operates strictly on static reference knowledge and ephemeral, in-memory checkbox selections (`checkedIds`). No patient identifiers, clinical notes, uploaded films, or analytics ever enter the app or `localStorage` (the sole persisted key is `erortho-theme`).
- **Clinical Reference Anchor:** Topic taxonomy, classification systems, acceptable alignment thresholds, and operative indications are cross-referenced against **OrthoBullets Trauma / Pediatrics** (`orthobulletsUrl` on every `FractureTopic`).

---

## 2. Bounded Contexts

The codebase separates into five cohesive domain contexts that communicate solely through typed IDs (`FractureId`, `subtype.id`):

| Bounded Context | Primary Modules | Responsibility |
| :--- | :--- | :--- |
| **1. Cohort, Navigation & Layout** | `Header.tsx`, `TopicNavBar.tsx`, `DetailPanel.tsx`, `App.tsx` | Consolidates the active fracture title, `⌘K` cross-cohort search/picker, `Red flags` & `Overview` sticky drawers, and a sticky scroll-spy Outline Quicklink bar over a continuous single-page flow (`Types → Imaging [collapsible] → Decision → Management`). |
| **2. Clinical Knowledge Base** | `src/types/fracture.ts`, `src/data/*.ts`, `src/data/quickActions.ts` | Authoritative static repository of the **29 `FractureTopic` aggregates**, **133 `FractureSubtype` entities**, and ER quick actions (`splint`, `nvCheck`, `erPearl`, `consultTrigger`). |
| **3. Dual-Modality 3D & Radiograph Atlas** | `src/components/XrayPanel.tsx`, `src/components/anatomy3d/*`, `src/data/xrays/*`, `public/xrays/*`, `public/models/anatomy/*` | Pairs hybrid Three.js Living Anatomy 3D models (`Fracture3DViewer` — all **19/19** real BodyParts3D 4.0 `.glb` bone & arterial meshes with runtime multi-plane fracture splitting, force vectors, joint dislocations, `IntersectionObserver` viewport pausing, and procedural fallback parity) with curated local WebP radiographs (`XrayImage`) per subtype across `compare` (default), `3d`, and `xray` modes. |
| **4. Bedside Decision Triage** | `src/utils/decisionEngine.ts`, `src/components/DecisionChecker.tsx` | Evaluates clinician-checked findings (`DecisionCriterion`) via strict clinical precedence rules to yield an actionable `DecisionEvaluation`. |
| **5. Open Fracture Antimicrobial & Tetanus Prophylaxis** | `src/utils/openFractureEngine.ts`, `src/components/OpenFractureModal.tsx` | Pure deterministic Gustilo-Anderson (I–IIIC) antibiotic dosing (adult & pediatric, allergy/contamination/MRSA/obesity AdjBW caveats) and CDC tetanus/TIG prophylaxis (including HIV/severe immunodeficiency override). |

---

## 3. Ubiquitous Language (Canonical Glossary)

Use these exact terms across code identifiers, props, tests, and documentation—avoid inventing synonyms (e.g., do not use `Category` or `Disease` for `FractureTopic`, or `Variant` for `FractureSubtype`).

### Navigation & Anatomy Terms
- **`PatientGroup`** (`'adult' | 'pediatric'`) — Skeletal maturity cohort (`19` adult topics, `10` pediatric topics with open physes). Switching groups in `TopicNavBar` auto-selects a cohort default (`adult-distal-radius` for Adult; `peds-supracondylar` for Pediatric) when the current topic belongs to the other group.
- **`BoneArchetype`** — One of 19 Three.js anatomical assemblies (`clavicle`, `proximal-humerus`, `humeral-shaft`, `distal-humerus`, `radial-head`, `olecranon`, `forearm`, `distal-radius`, `scaphoid`, `spine`, `pelvic-ring`, `acetabulum`, `proximal-femur`, `femoral-shaft`, `tibial-plateau`, `tibial-shaft`, `ankle`, `calcaneus`, `physeal-long-bone`). All 19 archetypes ship real BodyParts3D 4.0 `.glb` bone & arterial meshes (`public/models/anatomy/*.glb`, `2.1 MB` total) with runtime fracture plane-splitting and instant procedural fallback.
- **`FixationType`** — Procedural 3D orthopedic implant rendered during `Reduce & Fix` (`'none' | 'plate-screws' | 'im-nail' | 'k-wires' | 'cannulated-screws' | 'tension-band' | 'ex-fix' | 'arthroplasty'`).
- **`RenderMode`** (`'anatomical' | 'cutaway' | 'xray'`) — 3D surface mode: PBR cortical bone, translucent cutaway revealing trabecular/marrow core and physis, or Fresnel radiographic X-ray shader.
- **`CameraPreset`** (`'orbit' | 'ap' | 'lateral' | 'oblique'`) — Smooth camera transition presets aligned with standard orthopedic radiographic projections.

### Clinical & Classification Terms
- **`FractureId`** — Closed union of **29** kebab-case topic identifiers prefixed by cohort (`adult-*` or `peds-*`), enumerated at runtime in `ALL_FRACTURE_IDS`.
- **`FractureTopic`** — Root clinical aggregate for one anatomical fracture site (e.g., `adult-distal-radius`, `peds-supracondylar`). Every topic belongs to exactly one `PatientGroup`.
- **`FractureSubtype`** — Specific fracture pattern or grade within a topic's `classificationSystem` (e.g., `allman-1-displaced`, `gartland-3`), carrying a `shortLabel` for pill tabs, `defaultManagement` (`'non-operative' | 'operative' | 'depends'`), `diagramKey`, and `keyFeatures`.
- **`RedFlags`** (`FractureTopic['redFlags']`) — Time-critical ED safety block accessible from any scroll position via the sticky **`Red flags`** drawer inside `Header`: `urgentConsult` triggers, `neurovascularExam` checklist, `compartmentRisk` (`'low' | 'moderate' | 'high'`), and optional `openFxNote`.
- **`SectionTab`** (`'types' | 'imaging' | 'decision' | 'management'`) — Canonical section IDs used by the sticky scroll-spy Outline Quicklink bar in `DetailPanel`. `Imaging` starts collapsed by default and auto-expands when selected from the outline.
- **`QuickAction`** (`src/data/quickActions.ts`) — Rapid ER action card metadata per topic (`splint`, `nvCheck`, `erPearl`, `consultTrigger`).
- **`GustiloGrade`** (`'I' | 'II' | 'IIIA' | 'IIIB' | 'IIIC'`) — Open fracture classification driving antibiotic spectrum, EAST duration rules (`48–72 h post-injury OR 24 h post-soft-tissue coverage, whichever occurs first`), and ER washout guidance in `openFractureEngine.ts`.
- **`OpenFracturePlan`** — Deterministic output of `evaluateOpenFracturePlan(input)` combining weight-adjusted antibiotic regimens, clinical caveats (allergy, MRSA, freshwater/saltwater/soil contamination, adult Gentamicin AdjBW > 100 kg), and CDC tetanus/TIG recommendations (`severelyImmunocompromised` override).
- **`RadiographicParameter`** — Quantitative plain-film or CT measurement (`name`, `normalValue`, `acceptableLimit`, `clinicalSignificance`), such as radial inclination, volar tilt, Bohler angle, or Baumann angle.

### Visual & Radiographic Terms
- **`diagramKey`** — Subtype identifier string (conventionally `<fractureId>-<index>`, e.g., `adult-clavicle-0`) displayed in the `XrayPanel` metadata bar alongside cohort context; 3D dispatch uses `{ fractureId, subtypeId }`.
- **`XrayImage`** — Offline radiograph descriptor linking a subtype (`SUBTYPE_XRAYS[subtype.id]`) to a local WebP file under `/xrays/<fracture-id>/<file>.webp`, complete with radiographic `view` (`AP`, `Lateral`, `Mortise`, `CT`, etc.), teaching `caption`, `source` (`'OrthoBullets' | 'Wikimedia Commons' | 'Radiopaedia'`), `sourceUrl`, and optional open `license`.
- **`ViewMode`** (`'3d' | 'xray' | 'compare'`) — Viewport mode inside `XrayPanel`: 3D Living Anatomy only, radiograph film only, or 2-column side-by-side 3D + radiograph comparison (default when `xrays.length > 0`).
- **PACS Dark Mode** — High-contrast dark clinical theme (`#0b0f14` canvas, `#4ea8be` teal accent) optimized for dimly lit radiology reading rooms and ED workstations, complementing the default **Light-First Clinical Editorial** theme (`#f8f7f4` warm paper canvas, `#0f4c5c` deep slate-teal accent).

### Decision Support Terms
- **`DecisionCriterion`** — Checkable clinical or radiographic finding classified into one of three mutually exclusive `category` tiers with an explanatory `rationale`:
  - `'absolute-op'` — Single-finding surgical trigger (e.g., open fracture, vascular compromise, articular step-off beyond threshold, unstable fracture-dislocation).
  - `'relative-op'` — Context-dependent surgical factor weighed against patient functional demand, age, and surgical risk.
  - `'non-op-favored'` — Stability and alignment finding supporting closed reduction/immobilization and outpatient orthopedic follow-up.
- **`DecisionRecommendation`** (`'operative' | 'relative-op' | 'non-operative' | 'insufficient-data'`) — Output tier computed deterministically by `evaluateDecision(criteria, checkedIds)`.

---

## 4. Entity Relationship Model

```mermaid
erDiagram
    FRACTURE_TOPIC ||--|{ FRACTURE_SUBTYPE : "classifies (>= 3, total 133)"
    FRACTURE_TOPIC ||--|| RED_FLAGS : "enforces ER safety"
    FRACTURE_TOPIC ||--|| IMAGING_PROTOCOL : "specifies views & limits"
    IMAGING_PROTOCOL ||--|{ RADIOGRAPHIC_PARAMETER : "quantifies (>= 1)"
    FRACTURE_TOPIC ||--|{ DECISION_CRITERION : "drives triage (>= 1 op & >= 1 non-op)"
    FRACTURE_TOPIC ||--|| INDICATIONS_AND_MANAGEMENT : "guides ER & definitive care"
    FRACTURE_SUBTYPE ||--|{ XRAY_IMAGE : "illustrates via SUBTYPE_XRAYS (>= 1, total 198)"
    FRACTURE_SUBTYPE ||--|| FRACTURE_3D_CONFIG : "renders via Fracture3DViewer"
```

---

## 5. Naming Conventions & Data Invariants

Every invariant below is enforced at build/test time by `tsc --noEmit` and `src/__tests__/dataIntegrity.test.ts`:

1. **Topic ID Prefixing:** Adult topics must start with `adult-` (`19` total: `9` in `adultUpper.ts`, `10` in `adultLower.ts`). Pediatric topics must start with `peds-` (`10` total in `pediatric.ts`). Every ID in `ALL_FRACTURE_IDS` (`29` total) must exist in `FRACTURE_TOPICS` without duplicates.
2. **Subtype & Asset Completeness:**
   - Every `FractureTopic` must define **`>= 3` `subtypes`** with non-empty `id`, `name`, `shortLabel`, `description`, and `>= 1` `keyFeatures`.
   - `subtype.id` values must be **globally unique** across all 29 topics because `SUBTYPE_XRAYS` merges `ADULT_UPPER_XRAYS`, `ADULT_LOWER_XRAYS`, and `PEDIATRIC_XRAYS` into a flat `Record<string, XrayImage[]>`.
   - Every subtype (`133` total) must map to **`>= 1` valid `.webp` file** on disk under `public/xrays/<fracture-id>/`, strictly `> 2,048` bytes with verified `RIFF....WEBP` binary magic headers and valid `XraySource` attribution.
3. **Cross-Component Coverage:** Every `FractureId` in `ALL_FRACTURE_IDS` (`29`) and every `subtype.id` (`133`) must have an explicit entry in `FRACTURE_3D_CONFIGS` (`src/components/anatomy3d/fractureConfigs.ts`).
4. **Decision Balance:** Every topic's `decisionCriteria` must include at least one operative criterion (`'absolute-op'` or `'relative-op'`) and at least one `'non-op-favored'` criterion so `DecisionChecker` never renders a one-sided triage checklist.
5. **CSS Token Discipline:** Colors for surfaces, borders, bones, and clinical statuses (`--status-nonop`, `--status-relative`, `--status-op`, `--status-alert`) must resolve through CSS custom properties in `src/tokens.css`, `src/base.css`, and `src/index.css` so the minimal Swiss monochrome Light theme and PACS Dark mode remain visually coherent. Exceptions are intentional dark radiology film viewports (`#05080c` / `#090d12`) and Three.js PBR/shader material colors in `src/components/anatomy3d/materials.ts`.
