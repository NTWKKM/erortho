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

export interface CompanionDislocationSpec {
  /** Substring match against intact articulating companion mesh name (e.g. 'femoral_head', 'ulna', 'talus', 'scaphoid') */
  meshMatch: string;
  /** Translation [x, y, z] in GLB right-sided space at displacement = 100% */
  displacement: Vec3;
  /** Euler rotation [rx, ry, rz] in radians around the companion bone's pivot at displacement = 100% */
  rotation?: Vec3;
  /** Optional pivot Y override (e.g. hinge distal ulna around proximal elbow for DRUJ dislocation) */
  pivotY?: number;
  /** Optional clinical callout label anchored to the dislocated joint */
  jointLabel?: string;
}

export interface ExtraFragmentSpec {
  /** Which existing fragment to carve this bone piece from */
  from: 'proximal' | 'distal';
  /** 3D point on the fracture cut plane in GLB bone-local coordinates */
  origin: Vec3;
  /** Outward normal pointing INTO the carved-out fragment (signedDist >= 0 becomes the new fragment) */
  normal: Vec3;
  /** Optional jaggedness amplitude override */
  jaggedness?: number;
  /** Translation [x, y, z] at 100% displacement */
  displacement: Vec3;
  /** Euler rotation [rx, ry, rz] around fragment centroid at 100% displacement */
  rotation?: Vec3;
  /** Optional clinical callout label anchored to this fragment */
  label?: string;
}

export interface Subtype3DProfile {
  /** Optional substring match to swap a companion mesh into the primary fractured role (e.g. 'tibia' on pediatric ankle subtypes) */
  primaryMeshMatch?: string;
  fracturePlaneY: number;
  fracturePlaneX?: number;
  fractureAngleZ?: number;
  /** Optional true 3D fracture plane origin + normal (overrides 2D fracturePlaneY/angleZ for coronal/sagittal/3D-oblique cuts) */
  primaryCutOrigin?: Vec3;
  primaryCutNormal?: Vec3;
  fractureStyle?: FractureStyle;
  jaggedness?: number;
  displacement: Vec3;
  rotation: Vec3;
  /** Optional translation & rotation applied to the proximal fragment (e.g., anterior humeral head dislocation, pelvic open-book / vertical shear) */
  proximalDisplacement?: Vec3;
  proximalRotation?: Vec3;
  /** Keep the primary bone intact and dislocate it as a whole (e.g. Monteggia: intact radial head dislocates while ulna fractures via companionFracture) */
  primaryIntactDislocation?: boolean;
  /** Optional pivot Y for intact primary bone dislocation (e.g. distal wrist hinge so proximal radial head swings anteriorly) */
  primaryPivotY?: number;
  /** Optional clinical callout label for primary/proximal joint dislocation */
  dislocationLabel?: string;
  /** Additional anatomical fragments carved from proximal or distal bone via real 3D plane splits */
  extraFragments?: ExtraFragmentSpec[];
  /** Anterior vertebral body wedge compression ratio (0..0.65) for AO A1 compression fractures */
  wedgeCompression?: number;
  comminution?: number;
  intraArticularSplit?: boolean;
  jointSubluxation?: Vec3;
  /** Articulating companion bones that dislocate or subluxate out of joint congruence */
  jointDislocations?: CompanionDislocationSpec[];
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
