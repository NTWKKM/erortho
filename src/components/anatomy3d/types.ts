import type { FractureId } from '../../types/fracture';

export type BoneArchetype =
  | 'clavicle'
  | 'proximal-humerus'
  | 'humeral-shaft'
  | 'distal-humerus'
  | 'radial-head'
  | 'olecranon'
  | 'forearm'
  | 'distal-radius'
  | 'scaphoid'
  | 'spine'
  | 'pelvic-ring'
  | 'acetabulum'
  | 'proximal-femur'
  | 'femoral-shaft'
  | 'tibial-plateau'
  | 'tibial-shaft'
  | 'ankle'
  | 'calcaneus'
  | 'physeal-long-bone';

export type RenderMode = 'anatomical' | 'cutaway' | 'xray';

export type CameraPreset = 'orbit' | 'ap' | 'lateral' | 'oblique';

export type FixationType =
  | 'none'
  | 'plate-screws'
  | 'im-nail'
  | 'k-wires'
  | 'cannulated-screws'
  | 'tension-band'
  | 'ex-fix'
  | 'arthroplasty';

export type Vec3 = [number, number, number];

export type ForceVectorKind = 'pull' | 'impact';

export type ForceAttachTarget = 'proximal' | 'distal' | 'world';

export interface DeformingForce {
  label: string;
  /** Compact callout text rendered beside the 3D arrow (falls back to trimmed label) */
  shortLabel?: string;
  /** Anatomical cortex insertion ('pull') or impact contact point ('impact') in bone-local coords */
  origin: Vec3;
  /** Force direction & relative length in bone-local coords */
  direction: Vec3;
  /** 'pull' starts at cortex and points outward; 'impact' ends at cortex and approaches from outside */
  kind?: ForceVectorKind;
  /** Fragment group this vector tracks during displacement/gap animation */
  attachTo?: ForceAttachTarget;
  color?: string;
}

export interface NeurovascularStructure {
  label: string;
  kind: 'artery' | 'nerve' | 'ligament';
  points: Vec3[];
  radius: number;
  riskNote?: string;
}

export interface AnatomyLabelAnchor {
  id: string;
  text: string;
  position: Vec3;
  tone: 'anatomy' | 'fracture' | 'risk' | 'physis' | 'artery' | 'nerve' | 'force';
}

export type FractureStyle =
  | 'transverse'
  | 'oblique'
  | 'spiral'
  | 'butterfly'
  | 'impacted';

export interface CompanionFractureSpec {
  /** Substring match against companion mesh name (e.g., 'tibia', 'ulna', 'fibula') */
  meshMatch: string;
  fracturePlaneY: number;
  fracturePlaneX?: number;
  fractureAngleZ?: number;
  displacement: Vec3;
  rotation: Vec3;
}

export interface Subtype3DProfile {
  fracturePlaneY: number;
  fracturePlaneX?: number;
  fractureAngleZ?: number;
  fractureStyle?: FractureStyle;
  jaggedness?: number;
  displacement: Vec3;
  rotation: Vec3;
  comminution?: number;
  intraArticularSplit?: boolean;
  jointSubluxation?: Vec3;
  physisInvolvement?: 'none' | 'sh1' | 'sh2' | 'sh3' | 'sh4' | 'sh5';
  buckleOrGreenstick?: 'none' | 'torus' | 'greenstick' | 'plastic';
  companionFracture?: CompanionFractureSpec;
  fixation: FixationType;
  deformingForces?: DeformingForce[];
  calloutText?: string;
}

export interface Topic3DConfig {
  archetype: BoneArchetype;
  isPediatric?: boolean;
  cameraViews?: Partial<Record<CameraPreset, { pos: Vec3; target?: Vec3 }>>;
  neurovascular: NeurovascularStructure[];
  defaultDeformingForces: DeformingForce[];
  labels: AnatomyLabelAnchor[];
  subtypes: Record<string, Subtype3DProfile>;
}

export type Fracture3DConfigMap = Record<FractureId, Topic3DConfig>;

export const FIXATION_LABELS: Record<FixationType, string> = {
  none: 'Non-Operative / Immobilization',
  'plate-screws': 'ORIF Plate & Screws',
  'im-nail': 'Intramedullary Nail',
  'k-wires': 'Percutaneous K-Wires',
  'cannulated-screws': 'Cannulated Screws',
  'tension-band': 'Tension Band Wiring',
  'ex-fix': 'External Fixator',
  arthroplasty: 'Hemiarthroplasty / Arthroplasty',
};
