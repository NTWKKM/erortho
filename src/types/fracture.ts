export type PatientGroup = 'adult' | 'pediatric';

export type BodyView = 'anterior' | 'posterior';

export type ZoomRegion = 'hand-wrist' | 'foot-ankle' | 'spine';

export type FractureId =
  // Adult Upper (9)
  | 'adult-clavicle'
  | 'adult-proximal-humerus'
  | 'adult-humeral-shaft'
  | 'adult-distal-humerus'
  | 'adult-radial-head'
  | 'adult-olecranon'
  | 'adult-forearm'
  | 'adult-distal-radius'
  | 'adult-scaphoid'
  // Adult Lower / Pelvis / Spine (10)
  | 'adult-spine'
  | 'adult-pelvic-ring'
  | 'adult-acetabulum'
  | 'adult-femoral-neck'
  | 'adult-intertrochanteric'
  | 'adult-femoral-shaft'
  | 'adult-tibial-plateau'
  | 'adult-tibial-shaft'
  | 'adult-ankle'
  | 'adult-calcaneus'
  // Pediatric (10)
  | 'peds-physeal'
  | 'peds-clavicle'
  | 'peds-proximal-humerus'
  | 'peds-supracondylar'
  | 'peds-lateral-condyle'
  | 'peds-medial-epicondyle'
  | 'peds-forearm'
  | 'peds-distal-radius'
  | 'peds-femoral-shaft'
  | 'peds-tibia-ankle';

export const ALL_FRACTURE_IDS: readonly FractureId[] = [
  // Adult Upper (9)
  'adult-clavicle',
  'adult-proximal-humerus',
  'adult-humeral-shaft',
  'adult-distal-humerus',
  'adult-radial-head',
  'adult-olecranon',
  'adult-forearm',
  'adult-distal-radius',
  'adult-scaphoid',
  // Adult Lower / Pelvis / Spine (10)
  'adult-spine',
  'adult-pelvic-ring',
  'adult-acetabulum',
  'adult-femoral-neck',
  'adult-intertrochanteric',
  'adult-femoral-shaft',
  'adult-tibial-plateau',
  'adult-tibial-shaft',
  'adult-ankle',
  'adult-calcaneus',
  // Pediatric (10)
  'peds-physeal',
  'peds-clavicle',
  'peds-proximal-humerus',
  'peds-supracondylar',
  'peds-lateral-condyle',
  'peds-medial-epicondyle',
  'peds-forearm',
  'peds-distal-radius',
  'peds-femoral-shaft',
  'peds-tibia-ankle',
] as const;

export type XraySource = 'OrthoBullets' | 'Wikimedia Commons' | 'Radiopaedia';

export interface XrayImage {
  src: string;        // e.g. '/xrays/adult-clavicle/clav-allman-1.webp'
  alt: string;
  caption: string;
  view?: string;      // e.g. 'AP', 'Lateral', 'Mortise', 'AP & Lateral', 'CT'
  source: XraySource;
  sourceUrl: string;
  license?: string;   // e.g. 'CC BY-SA 4.0'
}

export interface FractureSubtype {
  id: string;
  name: string;
  shortLabel: string;
  description: string;
  mechanism?: string;
  diagramKey: string;
  defaultManagement: 'non-operative' | 'operative' | 'depends';
  keyFeatures: string[];
}

export interface RadiographicParameter {
  name: string;
  normalValue: string;
  acceptableLimit: string;
  clinicalSignificance: string;
}

export interface DecisionCriterion {
  id: string;
  label: string;
  category: 'absolute-op' | 'relative-op' | 'non-op-favored';
  rationale: string;
}

export type AppViewMode = 'quick' | 'atlas';

export interface QuickAction {
  splint: string;
  nvCheck: string;
  consultTrigger: string;
  erPearl: string;
}

export interface FractureTopic {
  id: FractureId;
  name: string;
  region: string;
  patientGroup: PatientGroup;
  views: BodyView[];
  zoomRegion?: ZoomRegion;
  orthobulletsUrl: string;
  summary: string;
  epidemiology: string;
  quickAction: QuickAction;
  redFlags: {
    urgentConsult: string[];
    neurovascularExam: string[];
    compartmentRisk: 'low' | 'moderate' | 'high';
    openFxNote?: string;
  };
  classificationSystem: string;
  subtypes: FractureSubtype[];
  imaging: {
    standardViews: string[];
    specialViews: string[];
    advancedImaging: string[];
    radiographicParameters: RadiographicParameter[];
  };
  decisionCriteria: DecisionCriterion[];
  indications: {
    nonOperative: string[];
    operativeAbsolute: string[];
    operativeRelative: string[];
  };
  management: {
    erInitial: string[];
    nonOperativeProtocol: string[];
    operativeOptions: string[];
    complications: string[];
  };
}

export type RawFractureTopic = Omit<FractureTopic, 'quickAction'>;
