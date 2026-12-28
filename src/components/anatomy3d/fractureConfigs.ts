import type { FractureId } from '../../types/fracture';
import type {
  Fracture3DConfigMap,
  Subtype3DProfile,
  Topic3DConfig,
} from './types';

function sub(
  fracturePlaneY: number,
  displacement: [number, number, number],
  rotation: [number, number, number],
  fixation: Subtype3DProfile['fixation'],
  extra: Partial<Subtype3DProfile> = {},
): Subtype3DProfile {
  return {
    fracturePlaneY,
    displacement,
    rotation,
    fixation,
    ...extra,
  };
}

export const FRACTURE_3D_CONFIGS: Fracture3DConfigMap = {
  // ─── ADULT UPPER EXTREMITY (9 topics, 38 subtypes) ─────────────────────────
  'adult-clavicle': {
    archetype: 'clavicle',
    cameraViews: {
      ap: { pos: [0, 0.2, 5.2] },
      lateral: { pos: [4.6, 0.3, 1.2] },
      oblique: { pos: [2.6, 2.2, 4.2] },
    },
    neurovascular: [
      {
        label: 'Subclavian artery',
        kind: 'artery',
        points: [[-1.6, -0.45, -0.3], [-0.4, -0.38, -0.25], [1.0, -0.48, -0.2]],
        radius: 0.065,
        riskNote: 'Inferior/posterior to midshaft',
      },
      {
        label: 'Brachial plexus',
        kind: 'nerve',
        points: [[-1.4, 0.55, -0.35], [-0.3, -0.22, -0.38], [0.95, -0.65, -0.28]],
        radius: 0.048,
      },
    ],
    defaultDeformingForces: [
      { label: 'SCM pull (proximal up)', origin: [-0.7, 0.25, 0.15], direction: [0, 0.85, 0] },
      { label: 'Weight of arm (distal down)', origin: [0.85, -0.1, 0], direction: [0, -0.9, 0] },
    ],
    labels: [
      { id: 'scm', text: 'SCM ↑', position: [-0.7, 0.82, 0.15], tone: 'fracture' },
      { id: 'subclavian', text: 'Subclavian a.', position: [0.2, -0.58, -0.22], tone: 'risk' },
      { id: 'ac', text: 'AC Joint', position: [1.9, 0.4, -0.1], tone: 'anatomy' },
    ],
    subtypes: {
      'allman-1-nondisplaced': sub(0.0, [0.04, -0.06, 0], [0, 0, -0.04], 'none'),
      'allman-1-displaced': sub(0.0, [-0.28, -0.36, 0.08], [0, 0, -0.24], 'plate-screws', { comminution: 2 }),
      'allman-2-neer-2': sub(1.05, [-0.1, -0.48, 0.05], [0, 0, -0.28], 'plate-screws'),
      'allman-2-neer-1-3': sub(1.15, [-0.04, -0.12, 0], [0, 0, -0.06], 'none'),
      'allman-3-medial': sub(-1.08, [0.08, 0.16, 0.04], [0, 0, 0.1], 'none'),
    },
  },

  'adult-proximal-humerus': {
    archetype: 'proximal-humerus',
    neurovascular: [
      {
        label: 'Axillary nerve',
        kind: 'nerve',
        points: [[-0.5, 0.52, -0.35], [0.05, 0.42, -0.38], [0.46, 0.4, 0.15]],
        radius: 0.04,
      },
      {
        label: 'Posterior circumflex a.',
        kind: 'artery',
        points: [[-0.45, 0.4, -0.36], [0.08, 0.3, -0.38], [0.44, 0.28, 0.1]],
        radius: 0.036,
      },
    ],
    defaultDeformingForces: [
      { label: 'Pec major (medial)', origin: [0.08, -0.15, 0.2], direction: [-0.8, 0.1, 0] },
      { label: 'Supraspinatus (abducts GT)', origin: [0.35, 1.0, 0], direction: [0.6, 0.65, 0] },
    ],
    labels: [
      { id: 'axillary', text: 'Axillary n.', position: [0.62, 0.4, -0.18], tone: 'risk' },
      { id: 'gt', text: 'Greater Tuberosity', position: [0.58, 1.06, 0.08], tone: 'anatomy' },
    ],
    subtypes: {
      'neer-1-part': sub(0.32, [0.04, -0.04, 0], [0, 0, 0.04], 'none'),
      'neer-2-part-surgical-neck': sub(0.28, [-0.28, -0.18, 0.06], [0.08, 0, -0.22], 'plate-screws'),
      'neer-3-part': sub(0.3, [-0.36, -0.22, 0.1], [0.15, 0.12, -0.34], 'plate-screws', { comminution: 2 }),
      'neer-4-part': sub(0.3, [-0.42, -0.3, 0.14], [0.22, -0.2, -0.45], 'arthroplasty', { comminution: 3 }),
      'neer-fx-dislocation': sub(0.32, [-0.52, -0.42, -0.26], [0.25, 0.2, -0.52], 'arthroplasty', { comminution: 3 }),
    },
  },

  'adult-humeral-shaft': {
    archetype: 'humeral-shaft',
    neurovascular: [
      {
        label: 'Radial nerve (spiral groove)',
        kind: 'nerve',
        points: [[-0.22, 0.85, -0.32], [0.1, 0.15, -0.34], [0.34, -0.62, 0.16]],
        radius: 0.042,
      },
      {
        label: 'Brachial artery',
        kind: 'artery',
        points: [[-0.36, 1.15, 0.18], [-0.34, 0.0, 0.2], [-0.22, -1.15, 0.2]],
        radius: 0.048,
      },
    ],
    defaultDeformingForces: [
      { label: 'Deltoid (abducts prox)', origin: [0.32, 0.55, 0], direction: [0.85, 0.2, 0] },
      { label: 'Biceps/triceps shortening', origin: [0, -0.55, 0.25], direction: [0, 0.85, 0] },
    ],
    labels: [
      { id: 'radial', text: 'Radial n.', position: [0.58, -0.38, -0.2], tone: 'risk' },
      { id: 'brachial', text: 'Brachial a.', position: [-0.62, 0.05, 0.22], tone: 'risk' },
    ],
    subtypes: {
      'hs-proximal-middle': sub(0.22, [0.14, -0.06, 0.04], [0.08, 0, -0.18], 'none'),
      'hs-holstein-lewis': sub(-0.58, [0.22, -0.12, 0.08], [0.1, 0, -0.26], 'plate-screws', { fractureAngleZ: 0.62 }),
      'hs-comminuted-segmental': sub(0.05, [0.26, -0.22, 0.1], [0.14, 0.12, -0.32], 'im-nail', { comminution: 4 }),
      'hs-floating-elbow': sub(-0.2, [0.32, -0.24, 0.12], [0.12, 0.18, -0.36], 'plate-screws', { comminution: 2 }),
    },
  },

  'adult-distal-humerus': {
    archetype: 'distal-humerus',
    neurovascular: [
      {
        label: 'Ulnar nerve',
        kind: 'nerve',
        points: [[-0.68, 0.55, -0.22], [-0.74, -0.32, -0.28], [-0.62, -1.05, -0.15]],
        radius: 0.04,
      },
      {
        label: 'Brachial artery',
        kind: 'artery',
        points: [[-0.1, 0.72, 0.3], [-0.04, -0.15, 0.34], [0.06, -0.95, 0.26]],
        radius: 0.048,
      },
    ],
    defaultDeformingForces: [
      { label: 'Triceps pull', origin: [0, -0.45, -0.24], direction: [0, 0.72, -0.55] },
    ],
    labels: [
      { id: 'ulnar', text: 'Ulnar n.', position: [-0.95, -0.32, -0.24], tone: 'risk' },
      { id: 'trochlea', text: 'Trochlea', position: [-0.28, -0.82, 0.16], tone: 'anatomy' },
    ],
    subtypes: {
      'dh-ao-13a': sub(0.05, [0.12, -0.06, -0.16], [-0.24, 0, -0.12], 'plate-screws'),
      'dh-ao-13b': sub(0.02, [0.18, -0.04, 0.08], [0, 0, -0.18], 'plate-screws', { intraArticularSplit: true }),
      'dh-ao-13c': sub(0.05, [0.14, -0.12, -0.12], [-0.18, 0.1, -0.22], 'plate-screws', { intraArticularSplit: true, comminution: 3 }),
    },
  },

  'adult-radial-head': {
    archetype: 'radial-head',
    neurovascular: [
      {
        label: 'PIN (radial neck)',
        kind: 'nerve',
        points: [[0.38, 0.38, 0.18], [0.42, -0.18, -0.26], [0.28, -0.78, -0.3]],
        radius: 0.036,
      },
    ],
    defaultDeformingForces: [
      { label: 'Axial load (capitellum)', origin: [0, 1.35, 0], direction: [0, -0.85, 0] },
    ],
    labels: [
      { id: 'pin', text: 'PIN', position: [0.64, -0.18, -0.2], tone: 'risk' },
      { id: 'cap', text: 'Capitellum', position: [0.42, 1.34, 0.08], tone: 'anatomy' },
    ],
    subtypes: {
      'rh-mason-1': sub(0.55, [0.03, -0.02, 0], [0, 0, 0.03], 'none'),
      'rh-mason-2': sub(0.55, [0.14, -0.08, 0.06], [0.08, 0, -0.16], 'cannulated-screws'),
      'rh-mason-3': sub(0.55, [0.22, -0.16, 0.1], [0.14, 0.18, -0.28], 'arthroplasty', { comminution: 3 }),
      'rh-mason-4': sub(0.55, [0.34, -0.24, -0.28], [0.24, 0.14, -0.34], 'arthroplasty', { comminution: 2 }),
    },
  },

  'adult-olecranon': {
    archetype: 'olecranon',
    cameraViews: {
      orbit: { pos: [-3.4, 0.85, -2.9], target: [0, 0.05, 0] },
    },
    neurovascular: [
      {
        label: 'Ulnar nerve',
        kind: 'nerve',
        points: [[-0.44, 0.65, -0.18], [-0.46, 0.05, -0.22], [-0.36, -0.72, -0.12]],
        radius: 0.04,
      },
    ],
    defaultDeformingForces: [
      { label: 'Triceps pull (proximal)', origin: [0, 0.72, -0.18], direction: [0, 0.9, -0.2] },
    ],
    labels: [
      { id: 'triceps', text: 'Triceps ↑', position: [0.22, 1.08, -0.16], tone: 'fracture' },
      { id: 'ulnar', text: 'Ulnar n.', position: [-0.66, 0.05, -0.2], tone: 'risk' },
    ],
    subtypes: {
      'olec-mayo-1': sub(0.18, [0, -0.03, 0], [0.03, 0, 0], 'none'),
      'olec-mayo-2a': sub(0.18, [0, -0.28, 0.08], [0.18, 0, 0], 'tension-band'),
      'olec-mayo-2b': sub(0.18, [0, -0.32, 0.1], [0.2, 0, 0.08], 'plate-screws', { comminution: 3 }),
      'olec-mayo-3': sub(0.18, [0, -0.44, -0.26], [0.32, 0, 0.12], 'plate-screws', { comminution: 2 }),
    },
  },

  'adult-forearm': {
    archetype: 'forearm',
    neurovascular: [
      {
        label: 'Radial artery',
        kind: 'artery',
        points: [[0.54, 1.2, 0.2], [0.58, 0.0, 0.22], [0.56, -1.2, 0.22]],
        radius: 0.036,
      },
      {
        label: 'PIN',
        kind: 'nerve',
        points: [[0.46, 1.15, -0.18], [0.28, 0.25, -0.24], [0.16, -0.75, -0.2]],
        radius: 0.032,
      },
    ],
    defaultDeformingForces: [
      { label: 'Pronator teres (bowing)', origin: [0.36, -0.2, 0], direction: [-0.75, 0.15, 0] },
    ],
    labels: [
      { id: 'radius', text: 'Radius', position: [0.72, 0.55, 0.04], tone: 'anatomy' },
      { id: 'ulna', text: 'Ulna', position: [-0.72, 0.55, -0.04], tone: 'anatomy' },
    ],
    subtypes: {
      'fa-both-bone': sub(0.0, [-0.16, -0.12, 0.06], [0, 0, -0.22], 'plate-screws', { comminution: 1 }),
      'fa-monteggia': sub(0.62, [0.22, 0.12, 0.26], [0.12, 0, 0.22], 'plate-screws'),
      'fa-galeazzi': sub(-0.55, [-0.2, -0.18, 0.08], [0.06, 0, -0.26], 'plate-screws'),
      'fa-nightstick': sub(-0.1, [-0.08, -0.04, 0], [0, 0, -0.08], 'none'),
    },
  },

  'adult-distal-radius': {
    archetype: 'distal-radius',
    neurovascular: [
      {
        label: 'Median nerve (carpal tunnel)',
        kind: 'nerve',
        points: [[0.06, 0.85, 0.36], [0.06, -0.15, 0.42], [0.04, -1.05, 0.42]],
        radius: 0.04,
      },
      {
        label: 'Radial artery',
        kind: 'artery',
        points: [[0.54, 0.85, 0.18], [0.56, -0.25, 0.22], [0.5, -1.02, 0.12]],
        radius: 0.036,
      },
    ],
    defaultDeformingForces: [
      { label: 'Brachioradialis (radial/prox)', origin: [0.45, -0.3, 0], direction: [0.65, 0.65, 0] },
      { label: 'Dorsal tilt moment', origin: [0.1, -0.4, 0], direction: [0, 0.2, -0.85] },
    ],
    labels: [
      { id: 'median', text: 'Median n.', position: [0.28, -0.58, 0.56], tone: 'risk' },
      { id: 'radial-a', text: 'Radial a.', position: [0.82, -0.25, 0.22], tone: 'risk' },
    ],
    subtypes: {
      'dr-colles': sub(-0.12, [0.16, 0.14, -0.26], [-0.42, 0, 0.18], 'plate-screws'),
      'dr-smith': sub(-0.12, [0.08, 0.1, 0.28], [0.42, 0, -0.08], 'plate-screws'),
      'dr-barton': sub(-0.18, [0.06, 0.16, 0.24], [0.3, 0, -0.06], 'plate-screws', { intraArticularSplit: true }),
      'dr-chauffeur': sub(-0.22, [0.22, 0.06, 0.04], [0, 0, 0.2], 'cannulated-screws', { intraArticularSplit: true }),
      'dr-die-punch': sub(-0.2, [0.04, 0.2, -0.08], [-0.14, 0, 0.06], 'plate-screws', { intraArticularSplit: true, comminution: 2 }),
    },
  },

  'adult-scaphoid': {
    archetype: 'scaphoid',
    neurovascular: [
      {
        label: 'Dorsal carpal branch (retrograde)',
        kind: 'artery',
        points: [[0.85, -0.65, -0.28], [0.38, -0.28, -0.32], [-0.28, 0.28, -0.25]],
        radius: 0.04,
      },
    ],
    defaultDeformingForces: [
      { label: 'Humpback flexion', origin: [0.35, -0.3, 0], direction: [-0.2, 0.5, 0.7] },
    ],
    labels: [
      { id: 'blood', text: 'Retrograde Supply', position: [0.52, -0.15, -0.45], tone: 'risk' },
      { id: 'prox', text: 'Proximal Pole (AVN risk)', position: [-0.62, 0.65, 0], tone: 'fracture' },
    ],
    subtypes: {
      'scaph-tuberosity': sub(-0.62, [0.06, -0.05, 0.02], [0, 0, 0.08], 'none'),
      'scaph-waist-nondisp': sub(0.0, [0.02, -0.02, 0], [0, 0, 0.02], 'none'),
      'scaph-waist-disp': sub(0.0, [0.16, -0.14, 0.08], [0.22, 0, -0.28], 'cannulated-screws'),
      'scaph-proximal-pole': sub(0.45, [-0.1, 0.1, -0.08], [0.14, 0, 0.2], 'cannulated-screws'),
    },
  },

  // ─── ADULT SPINE, PELVIS & LOWER EXTREMITY (10 topics, 52 subtypes) ────────
  'adult-spine': {
    archetype: 'spine',
    cameraViews: {
      ap: { pos: [0, 0.2, 4.8] },
      lateral: { pos: [4.6, 0.2, 0.4] },
      oblique: { pos: [3.2, 1.4, 3.6] },
    },
    neurovascular: [
      {
        label: 'Spinal cord / cauda equina',
        kind: 'nerve',
        points: [[0, 1.35, -0.45], [0, 0.0, -0.48], [0, -1.35, -0.45]],
        radius: 0.14,
      },
      {
        label: 'Anterior aorta / iliacs',
        kind: 'artery',
        points: [[-0.14, 1.25, 0.72], [-0.14, 0.0, 0.74], [-0.18, -1.25, 0.72]],
        radius: 0.08,
      },
    ],
    defaultDeformingForces: [
      { label: 'Axial compression', origin: [0, 1.45, 0.15], direction: [0, -0.85, 0] },
    ],
    labels: [
      { id: 'cord', text: 'Spinal Canal', position: [0.35, 0.15, -0.58], tone: 'risk' },
      { id: 'body', text: 'Vertebral Body', position: [-0.85, 0.92, 0], tone: 'anatomy' },
    ],
    subtypes: {
      compression: sub(0.04, [0, 0.14, 0.04], [0.18, 0, 0], 'none'),
      burst: sub(0.04, [0, 0.2, -0.18], [0.12, 0, 0], 'plate-screws', { comminution: 4 }),
      chance: sub(0.04, [0, -0.22, -0.12], [0.32, 0, 0], 'plate-screws'),
      'fracture-dislocation': sub(0.04, [0.16, -0.16, -0.34], [0.38, 0.18, 0.1], 'plate-screws', { comminution: 2 }),
      'cervical-facet': sub(0.04, [0.12, 0.04, 0.28], [0.28, 0.24, 0], 'plate-screws'),
    },
  },

  'adult-pelvic-ring': {
    archetype: 'pelvic-ring',
    neurovascular: [
      {
        label: 'Internal iliac vessels',
        kind: 'artery',
        points: [[0.18, 0.72, -0.2], [0.46, 0.12, -0.22], [0.58, -0.62, -0.12]],
        radius: 0.065,
      },
      {
        label: 'Lumbosacral plexus',
        kind: 'nerve',
        points: [[-0.22, 0.85, -0.35], [0.42, 0.2, -0.36], [0.76, -0.45, -0.28]],
        radius: 0.048,
      },
    ],
    defaultDeformingForces: [
      { label: 'AP external rotation / vertical shear', origin: [1.1, 0, 0.15], direction: [0.7, 0.45, 0] },
    ],
    labels: [
      { id: 'iliac', text: 'Iliac Vessels', position: [0.48, 0.35, -0.24], tone: 'risk' },
      { id: 'si', text: 'SI Joint', position: [-0.46, 0.48, -0.42], tone: 'anatomy' },
    ],
    subtypes: {
      'lc-1': sub(-0.5, [-0.14, 0.04, -0.06], [0, -0.08, 0], 'none'),
      'lc-2': sub(-0.5, [-0.26, 0.08, -0.12], [0, -0.22, 0.08], 'plate-screws'),
      'lc-3': sub(-0.5, [0.32, 0.12, 0.16], [0, 0.26, -0.1], 'ex-fix', { comminution: 2 }),
      'apc-1-2': sub(-0.5, [0.34, 0, 0.12], [0, 0.24, 0], 'plate-screws'),
      'apc-3': sub(-0.5, [0.56, 0.08, 0.22], [0, 0.42, -0.08], 'ex-fix'),
      'vs-cm': sub(-0.5, [0.22, 0.46, -0.18], [0.1, 0.14, 0.22], 'ex-fix', { comminution: 2 }),
    },
  },

  'adult-acetabulum': {
    archetype: 'acetabulum',
    neurovascular: [
      {
        label: 'Sciatic nerve',
        kind: 'nerve',
        points: [[0.56, 0.72, -0.45], [0.88, -0.15, -0.48], [0.95, -0.95, -0.32]],
        radius: 0.055,
      },
    ],
    defaultDeformingForces: [
      { label: 'Posterior hip dislocation force', origin: [1.1, -0.2, 0.2], direction: [0.35, 0.3, -0.8] },
    ],
    labels: [
      { id: 'sciatic', text: 'Sciatic n.', position: [1.18, -0.15, -0.48], tone: 'risk' },
      { id: 'dome', text: 'Acetabular Dome', position: [0.95, 0.24, 0.18], tone: 'anatomy' },
    ],
    subtypes: {
      'posterior-wall': sub(-0.14, [0.18, 0.08, -0.24], [0.1, 0.16, 0], 'plate-screws'),
      'anterior-column': sub(-0.14, [-0.14, 0.1, 0.22], [-0.12, -0.14, 0], 'plate-screws'),
      transverse: sub(-0.14, [0.12, 0.18, 0], [0, 0, -0.16], 'plate-screws'),
      'associated-both-column': sub(-0.14, [0.28, 0.24, -0.12], [0.12, 0.2, -0.2], 'plate-screws', { comminution: 3 }),
      'transverse-pw-t-type': sub(-0.14, [0.24, 0.22, -0.22], [0.18, 0.16, -0.14], 'plate-screws', { comminution: 2 }),
    },
  },

  'adult-femoral-neck': {
    archetype: 'proximal-femur',
    neurovascular: [
      {
        label: 'Medial femoral circumflex a.',
        kind: 'artery',
        points: [[0.1, -0.1, -0.3], [-0.36, 0.44, -0.3], [-0.82, 0.88, -0.24]],
        radius: 0.042,
      },
    ],
    defaultDeformingForces: [
      { label: 'Abductors/shortening (shaft up)', origin: [0.32, 0.45, 0], direction: [0, 0.85, 0] },
    ],
    labels: [
      { id: 'mfca', text: 'MFCA (AVN risk)', position: [-0.55, 0.92, -0.34], tone: 'risk' },
      { id: 'gt', text: 'Greater Trochanter', position: [0.68, 0.56, 0], tone: 'anatomy' },
    ],
    subtypes: {
      'garden-1': sub(0.72, [0, 0.04, 0], [0, 0, 0.08], 'cannulated-screws', { fractureAngleZ: -0.55 }),
      'garden-2': sub(0.72, [0.02, 0.02, 0], [0, 0, 0.02], 'cannulated-screws', { fractureAngleZ: -0.55 }),
      'garden-3': sub(0.72, [0.16, 0.24, 0.06], [0, 0, -0.22], 'arthroplasty', { fractureAngleZ: -0.55 }),
      'garden-4': sub(0.72, [0.28, 0.48, 0.14], [0.12, 0.18, -0.36], 'arthroplasty', { fractureAngleZ: -0.55 }),
      'pauwels-3': sub(0.72, [0.18, 0.36, 0.08], [0, 0, -0.26], 'plate-screws', { fractureAngleZ: -1.15 }),
    },
  },

  'adult-intertrochanteric': {
    archetype: 'proximal-femur',
    neurovascular: [
      {
        label: 'Femoral artery',
        kind: 'artery',
        points: [[-0.55, 0.65, 0.42], [-0.45, -0.1, 0.44], [-0.35, -1.05, 0.42]],
        radius: 0.056,
      },
    ],
    defaultDeformingForces: [
      { label: 'Iliopsoas (flexes lesser troch)', origin: [-0.08, -0.22, -0.12], direction: [0, 0.72, 0.55] },
      { label: 'Abductors (pull GT)', origin: [0.42, 0.48, 0], direction: [0.4, 0.78, 0] },
    ],
    labels: [
      { id: 'calcar', text: 'Calcar Region', position: [-0.18, -0.18, 0.22], tone: 'anatomy' },
      { id: 'lt', text: 'Lesser Troch (Iliopsoas)', position: [-0.38, -0.34, -0.18], tone: 'fracture' },
    ],
    subtypes: {
      'stable-31a1': sub(0.36, [0.06, 0.1, 0], [0, 0, -0.1], 'plate-screws', { fractureAngleZ: -0.52 }),
      'unstable-31a2': sub(0.36, [0.18, 0.28, 0.06], [0.08, 0, -0.26], 'im-nail', { comminution: 3, fractureAngleZ: -0.52 }),
      'reverse-obliquity-31a3': sub(0.28, [-0.26, 0.26, 0.08], [0, 0, 0.26], 'im-nail', { fractureAngleZ: 0.65 }),
      'subtroch-extension': sub(-0.18, [0.22, 0.36, 0.14], [0.22, 0, -0.28], 'im-nail', { comminution: 3 }),
    },
  },

  'adult-femoral-shaft': {
    archetype: 'femoral-shaft',
    neurovascular: [
      {
        label: 'Superficial femoral artery',
        kind: 'artery',
        points: [[-0.4, 1.25, 0.24], [-0.38, 0.0, 0.22], [-0.28, -1.25, -0.18]],
        radius: 0.056,
      },
      {
        label: 'Sciatic nerve',
        kind: 'nerve',
        points: [[0.08, 1.25, -0.38], [0.06, 0.0, -0.4], [0.04, -1.25, -0.38]],
        radius: 0.046,
      },
    ],
    defaultDeformingForces: [
      { label: 'Adductors (medial pull)', origin: [0, -0.55, 0], direction: [-0.85, 0.15, 0] },
      { label: 'Gastrocnemius (apex post)', origin: [0, -1.1, -0.2], direction: [0, 0.2, -0.82] },
    ],
    labels: [
      { id: 'sfa', text: 'Femoral a.', position: [-0.66, 0.15, 0.22], tone: 'risk' },
      { id: 'sciatic', text: 'Sciatic n.', position: [0.36, 0.15, -0.44], tone: 'risk' },
    ],
    subtypes: {
      'wh-0-1': sub(0.0, [0.16, 0.18, 0.06], [0.06, 0, -0.16], 'im-nail'),
      'wh-2': sub(0.0, [0.22, 0.24, 0.08], [0.1, 0, -0.2], 'im-nail', { comminution: 1 }),
      'wh-3': sub(0.0, [0.28, 0.3, 0.12], [0.14, 0.1, -0.26], 'im-nail', { comminution: 3 }),
      'wh-4': sub(0.0, [0.34, 0.38, 0.14], [0.18, 0.22, -0.34], 'im-nail', { comminution: 5 }),
      'ipsilateral-neck-shaft': sub(-0.08, [0.26, 0.28, 0.1], [0.12, 0, -0.22], 'im-nail', { comminution: 2 }),
    },
  },

  'adult-tibial-plateau': {
    archetype: 'tibial-plateau',
    cameraViews: {
      orbit: { pos: [2.6, 0.9, 5.1], target: [0, 0.0, 0] },
    },
    neurovascular: [
      {
        label: 'Common peroneal nerve',
        kind: 'nerve',
        points: [[-0.42, 0.45, -0.28], [-0.52, -0.05, -0.22], [-0.48, -0.65, 0.08]],
        radius: 0.036,
      },
      {
        label: 'Popliteal artery',
        kind: 'artery',
        points: [[0.0, 1.1, -0.46], [0.02, 0.1, -0.48], [0.02, -0.95, -0.42]],
        radius: 0.056,
      },
    ],
    defaultDeformingForces: [
      { label: 'Valgus / axial impaction', origin: [-0.28, 0.55, 0], direction: [0.18, -0.85, 0] },
    ],
    labels: [
      { id: 'cpn', text: 'Peroneal n.', position: [-0.78, -0.05, -0.18], tone: 'risk' },
      { id: 'pop', text: 'Popliteal a.', position: [0.24, 0.25, -0.54], tone: 'risk' },
    ],
    subtypes: {
      'schatzker-1': sub(0.15, [-0.14, -0.06, 0], [0, 0, 0.14], 'cannulated-screws', { intraArticularSplit: true, fractureAngleZ: 0.95 }),
      'schatzker-2': sub(0.15, [-0.18, -0.14, 0], [0, 0, 0.18], 'plate-screws', { intraArticularSplit: true, comminution: 2, fractureAngleZ: 0.9 }),
      'schatzker-3': sub(0.15, [-0.06, -0.16, 0], [0, 0, 0], 'plate-screws', { fractureAngleZ: 0.65 }),
      'schatzker-4': sub(0.15, [0.18, -0.16, 0.04], [0, 0, -0.2], 'plate-screws', { intraArticularSplit: true, fractureAngleZ: -0.95 }),
      'schatzker-5': sub(0.12, [0.16, -0.16, 0.06], [0.08, 0, -0.16], 'plate-screws', { intraArticularSplit: true, comminution: 3 }),
      'schatzker-6': sub(-0.08, [0.22, -0.24, 0.1], [0.14, 0, -0.24], 'ex-fix', { intraArticularSplit: true, comminution: 4 }),
    },
  },

  'adult-tibial-shaft': {
    archetype: 'tibial-shaft',
    neurovascular: [
      {
        label: 'Anterior tibial artery',
        kind: 'artery',
        points: [[0.32, 1.25, 0.28], [0.28, 0.0, 0.3], [0.22, -1.25, 0.28]],
        radius: 0.04,
      },
      {
        label: 'Posterior tibial artery',
        kind: 'artery',
        points: [[-0.1, 1.25, -0.32], [-0.14, 0.0, -0.34], [-0.2, -1.25, -0.3]],
        radius: 0.044,
      },
    ],
    defaultDeformingForces: [
      { label: 'Gastrocnemius-soleus', origin: [0, -0.85, -0.25], direction: [0, 0.72, -0.35] },
    ],
    labels: [
      { id: 'comp', text: 'Compartment Risk', position: [0.68, 0.1, 0.24], tone: 'risk' },
      { id: 'fibula', text: 'Fibula', position: [0.76, -0.65, -0.1], tone: 'anatomy' },
    ],
    subtypes: {
      'closed-stable': sub(-0.08, [0.06, -0.04, 0], [0, 0, -0.06], 'none'),
      'gustilo-1': sub(-0.08, [0.14, 0.1, 0.06], [0.05, 0, -0.14], 'im-nail'),
      'gustilo-2': sub(-0.08, [0.22, 0.16, 0.1], [0.08, 0, -0.2], 'im-nail', { comminution: 2 }),
      'gustilo-3a': sub(-0.08, [0.28, 0.22, 0.14], [0.12, 0.08, -0.26], 'im-nail', { comminution: 3 }),
      'gustilo-3b': sub(-0.08, [0.34, 0.26, 0.18], [0.16, 0.12, -0.3], 'ex-fix', { comminution: 4 }),
      'gustilo-3c': sub(-0.08, [0.42, 0.34, 0.22], [0.2, 0.18, -0.36], 'ex-fix', { comminution: 5 }),
    },
  },

  'adult-ankle': {
    archetype: 'ankle',
    neurovascular: [
      {
        label: 'Posterior tibial artery & nerve',
        kind: 'artery',
        points: [[-0.64, 0.95, -0.26], [-0.66, -0.12, -0.28], [-0.54, -0.68, -0.18]],
        radius: 0.04,
      },
      {
        label: 'Superficial peroneal n.',
        kind: 'nerve',
        points: [[0.72, 0.95, 0.18], [0.74, -0.05, 0.24], [0.58, -0.62, 0.32]],
        radius: 0.032,
      },
    ],
    defaultDeformingForces: [
      { label: 'External rotation / talar shift', origin: [0.56, -0.22, 0], direction: [0.82, 0.1, -0.25] },
    ],
    labels: [
      { id: 'synd', text: 'Syndesmosis', position: [0.28, 0.22, 0.2], tone: 'fracture' },
      { id: 'talus', text: 'Talus Dome', position: [0, -0.32, 0.38], tone: 'anatomy' },
    ],
    subtypes: {
      'weber-a': sub(-0.18, [0.08, -0.04, 0], [0, 0, -0.1], 'none'),
      'weber-b-stable': sub(0.18, [0.06, -0.02, 0], [0, 0, -0.06], 'none'),
      'weber-b-unstable': sub(0.18, [0.24, 0.06, -0.12], [0, -0.18, -0.22], 'plate-screws'),
      'weber-c': sub(0.72, [0.34, 0.12, -0.16], [0, -0.24, -0.28], 'plate-screws'),
      maisonneuve: sub(1.22, [0.4, 0.14, -0.18], [0, -0.28, -0.3], 'cannulated-screws'),
    },
  },

  'adult-calcaneus': {
    archetype: 'calcaneus',
    cameraViews: {
      orbit: { pos: [-4.6, 0.35, 0.45], target: [0, 0, 0] },
      ap: { pos: [0, 0.4, 4.8] },
      lateral: { pos: [-4.8, 0.2, 0.05] },
      oblique: { pos: [-3.4, 1.4, 3.2] },
    },
    neurovascular: [
      {
        label: 'Tibial nerve (medial)',
        kind: 'nerve',
        points: [[-0.55, 0.85, -0.36], [-0.42, -0.05, -0.44], [0.25, -0.48, -0.4]],
        radius: 0.04,
      },
    ],
    defaultDeformingForces: [
      { label: 'Achilles tendon pull', origin: [0.95, 0.18, 0], direction: [0.35, 0.82, 0] },
    ],
    labels: [
      { id: 'bohler', text: "Böhler's Angle", position: [0.15, 0.52, 0.38], tone: 'fracture' },
      { id: 'achilles', text: 'Achilles ↑', position: [1.18, 0.55, 0], tone: 'fracture' },
    ],
    subtypes: {
      'sanders-1': sub(0.0, [0.02, -0.04, 0], [0, 0, 0.04], 'none'),
      'sanders-2': sub(0.0, [0.1, -0.18, 0.04], [0, 0, 0.16], 'plate-screws'),
      'sanders-3': sub(0.0, [0.16, -0.24, 0.08], [0.08, 0, 0.24], 'plate-screws', { comminution: 2 }),
      'sanders-4': sub(0.0, [0.22, -0.32, 0.12], [0.12, 0.1, 0.32], 'plate-screws', { comminution: 4 }),
      'tongue-type': sub(0.0, [0.28, 0.28, 0], [0, 0, 0.42], 'cannulated-screws'),
    },
  },

  // ─── PEDIATRIC (10 topics, 43 subtypes) ────────────────────────────────────
  'peds-physeal': {
    archetype: 'physeal-long-bone',
    isPediatric: true,
    cameraViews: {
      orbit: { pos: [2.5, 0.45, 5.0], target: [0, -0.35, 0] },
    },
    neurovascular: [
      {
        label: 'Perichondrial vessels',
        kind: 'artery',
        points: [[-0.55, -0.45, 0.24], [0, -0.45, 0.32], [0.55, -0.45, 0.24]],
        radius: 0.032,
      },
    ],
    defaultDeformingForces: [
      { label: 'Shear across physis', origin: [0.35, -0.45, 0], direction: [0.8, 0, 0] },
    ],
    labels: [
      { id: 'physis', text: 'Growth Plate (Physis)', position: [0.68, -0.45, 0.15], tone: 'physis' },
      { id: 'meta', text: 'Metaphysis', position: [-0.62, 0.22, 0.15], tone: 'anatomy' },
    ],
    subtypes: {
      'sh-1': sub(-0.45, [0.2, 0, 0], [0, 0, -0.06], 'none', { physisInvolvement: 'sh1' }),
      'sh-2': sub(-0.45, [0.24, 0, 0.04], [0, 0, -0.1], 'k-wires', { physisInvolvement: 'sh2' }),
      'sh-3': sub(-0.45, [0.18, -0.08, 0], [0, 0, -0.08], 'cannulated-screws', { physisInvolvement: 'sh3', intraArticularSplit: true }),
      'sh-4': sub(-0.45, [0.22, -0.12, 0.04], [0, 0, -0.14], 'cannulated-screws', { physisInvolvement: 'sh4', intraArticularSplit: true }),
      'sh-5': sub(-0.45, [0, 0.18, 0], [0, 0, 0], 'none', { physisInvolvement: 'sh5' }),
    },
  },

  'peds-clavicle': {
    archetype: 'clavicle',
    isPediatric: true,
    neurovascular: [
      {
        label: 'Brachial plexus',
        kind: 'nerve',
        points: [[-1.3, 0.45, -0.3], [-0.25, -0.22, -0.32], [0.85, -0.58, -0.22]],
        radius: 0.042,
      },
    ],
    defaultDeformingForces: [
      { label: 'SCM pull', origin: [-0.6, 0.2, 0.1], direction: [0, 0.7, 0] },
    ],
    labels: [
      { id: 'plexus', text: 'Brachial Plexus', position: [0.15, -0.55, -0.3], tone: 'risk' },
    ],
    subtypes: {
      'peds-clav-birth': sub(0.0, [0.06, -0.06, 0], [0, 0, -0.05], 'none'),
      'peds-clav-allman-1': sub(0.0, [-0.16, -0.18, 0.04], [0, 0, -0.14], 'none'),
      'peds-clav-allman-2': sub(1.0, [-0.08, -0.18, 0], [0, 0, -0.12], 'none'),
      'peds-clav-allman-3': sub(-1.05, [0.08, 0.12, 0.04], [0, 0, 0.08], 'none'),
    },
  },

  'peds-proximal-humerus': {
    archetype: 'proximal-humerus',
    isPediatric: true,
    neurovascular: [
      {
        label: 'Axillary nerve',
        kind: 'nerve',
        points: [[-0.46, 0.5, -0.32], [0.08, 0.38, -0.34], [0.44, 0.36, 0.14]],
        radius: 0.036,
      },
    ],
    defaultDeformingForces: [
      { label: 'Pec major pull', origin: [0.08, -0.1, 0.18], direction: [-0.75, 0.12, 0] },
    ],
    labels: [
      { id: 'physis', text: 'Prox. Humeral Physis (80% growth)', position: [-0.62, 0.62, 0.18], tone: 'physis' },
    ],
    subtypes: {
      'peds-ph-meta': sub(0.28, [-0.16, -0.1, 0.04], [0.06, 0, -0.14], 'none'),
      'peds-ph-sh1': sub(0.62, [-0.18, -0.08, 0.04], [0, 0, -0.16], 'none', { physisInvolvement: 'sh1' }),
      'peds-ph-sh2': sub(0.62, [-0.28, -0.14, 0.08], [0.1, 0, -0.26], 'k-wires', { physisInvolvement: 'sh2' }),
      'peds-ph-nh4': sub(0.45, [-0.42, -0.24, 0.14], [0.18, 0, -0.38], 'k-wires'),
    },
  },

  'peds-supracondylar': {
    archetype: 'distal-humerus',
    isPediatric: true,
    neurovascular: [
      {
        label: 'Brachial artery',
        kind: 'artery',
        points: [[-0.14, 0.85, 0.28], [-0.08, -0.12, 0.32], [0.02, -0.95, 0.24]],
        radius: 0.05,
      },
      {
        label: 'AIN / Median nerve',
        kind: 'nerve',
        points: [[-0.28, 0.85, 0.26], [-0.22, -0.12, 0.3], [-0.14, -0.95, 0.22]],
        radius: 0.038,
      },
      {
        label: 'Radial nerve',
        kind: 'nerve',
        points: [[0.42, 0.78, -0.18], [0.54, -0.15, 0.16], [0.48, -0.92, 0.2]],
        radius: 0.034,
      },
    ],
    defaultDeformingForces: [
      { label: 'Triceps extension pull', origin: [0, -0.32, -0.2], direction: [0, 0.78, -0.58] },
    ],
    labels: [
      { id: 'brachial', text: 'Brachial a. & AIN', position: [-0.48, -0.15, 0.38], tone: 'risk' },
      { id: 'physis', text: 'Distal Physis', position: [0.76, -0.36, 0.12], tone: 'physis' },
    ],
    subtypes: {
      'gartland-1': sub(0.02, [0, 0, -0.02], [-0.04, 0, 0], 'none'),
      'gartland-2': sub(0.02, [0, 0.04, -0.14], [-0.28, 0, 0], 'k-wires'),
      'gartland-3': sub(0.02, [0.18, 0.12, -0.38], [-0.48, 0.12, 0.16], 'k-wires'),
      'gartland-4': sub(0.02, [0.22, 0.16, -0.44], [-0.55, 0.28, 0.2], 'k-wires'),
      'gartland-flexion': sub(0.02, [-0.12, 0.08, 0.36], [0.48, 0, -0.1], 'k-wires'),
    },
  },

  'peds-lateral-condyle': {
    archetype: 'distal-humerus',
    isPediatric: true,
    neurovascular: [
      {
        label: 'Radial nerve',
        kind: 'nerve',
        points: [[0.46, 0.72, -0.18], [0.56, -0.18, 0.16], [0.5, -0.88, 0.18]],
        radius: 0.036,
      },
    ],
    defaultDeformingForces: [
      { label: 'Common extensor pull', origin: [0.58, -0.34, 0], direction: [0.55, -0.72, 0] },
    ],
    labels: [
      { id: 'physis', text: 'SH-IV Physis Split', position: [0.68, -0.38, 0.2], tone: 'physis' },
    ],
    subtypes: {
      'lc-weiss-1': sub(0.0, [0.04, -0.02, 0], [0, 0, -0.04], 'none', { physisInvolvement: 'sh4' }),
      'lc-weiss-2': sub(0.0, [0.18, -0.08, 0.06], [0, 0, -0.16], 'k-wires', { physisInvolvement: 'sh4', intraArticularSplit: true }),
      'lc-weiss-3': sub(0.0, [0.34, -0.18, 0.14], [0.22, 0.26, -0.36], 'k-wires', { physisInvolvement: 'sh4', intraArticularSplit: true }),
      'lc-milch-2': sub(0.0, [0.28, -0.14, 0.1], [0.16, 0.14, -0.28], 'k-wires', { physisInvolvement: 'sh4', intraArticularSplit: true }),
    },
  },

  'peds-medial-epicondyle': {
    archetype: 'distal-humerus',
    isPediatric: true,
    neurovascular: [
      {
        label: 'Ulnar nerve',
        kind: 'nerve',
        points: [[-0.62, 0.62, -0.18], [-0.72, -0.3, -0.24], [-0.6, -0.95, -0.14]],
        radius: 0.042,
      },
    ],
    defaultDeformingForces: [
      { label: 'Flexor-pronator pull', origin: [-0.62, -0.3, 0], direction: [-0.45, -0.78, 0] },
    ],
    labels: [
      { id: 'ulnar', text: 'Ulnar n.', position: [-0.95, -0.3, -0.2], tone: 'risk' },
    ],
    subtypes: {
      'me-minimal': sub(0.0, [-0.06, -0.06, 0], [0, 0, 0.05], 'none'),
      'me-displaced': sub(0.0, [-0.22, -0.22, 0.04], [0, 0, 0.18], 'cannulated-screws'),
      'me-incarcerated': sub(0.0, [0.06, -0.38, 0.08], [0, 0, 0.34], 'cannulated-screws'),
      'me-dislocation': sub(0.0, [-0.34, -0.28, -0.24], [-0.22, 0, 0.28], 'cannulated-screws'),
    },
  },

  'peds-forearm': {
    archetype: 'forearm',
    isPediatric: true,
    neurovascular: [
      {
        label: 'Radial artery',
        kind: 'artery',
        points: [[0.52, 1.15, 0.18], [0.56, 0.0, 0.2], [0.54, -1.15, 0.2]],
        radius: 0.034,
      },
    ],
    defaultDeformingForces: [
      { label: 'Apex bowing moment', origin: [0.22, 0, 0], direction: [0.85, 0, 0] },
    ],
    labels: [
      { id: 'physis', text: 'Distal Physes', position: [0.76, -1.12, 0.1], tone: 'physis' },
    ],
    subtypes: {
      'peds-fa-torus': sub(-0.32, [0, 0, 0], [0, 0, 0.02], 'none', { buckleOrGreenstick: 'torus' }),
      'peds-fa-greenstick': sub(0.0, [0.08, 0, 0.02], [0, 0, -0.2], 'none', { buckleOrGreenstick: 'greenstick' }),
      'peds-fa-plastic': sub(0.0, [0.04, 0, 0], [0, 0, -0.14], 'none', { buckleOrGreenstick: 'plastic' }),
      'peds-fa-complete': sub(0.0, [-0.18, -0.12, 0.06], [0, 0, -0.24], 'im-nail'),
      'peds-fa-monteggia': sub(0.58, [0.22, 0.12, 0.26], [0.12, 0, 0.2], 'plate-screws'),
    },
  },

  'peds-distal-radius': {
    archetype: 'distal-radius',
    isPediatric: true,
    neurovascular: [
      {
        label: 'Median nerve',
        kind: 'nerve',
        points: [[0.06, 0.8, 0.34], [0.06, -0.12, 0.4], [0.04, -0.95, 0.38]],
        radius: 0.036,
      },
    ],
    defaultDeformingForces: [
      { label: 'Dorsal angulation', origin: [0.1, -0.22, 0], direction: [0, 0.2, -0.82] },
    ],
    labels: [
      { id: 'physis', text: 'Distal Radial Physis', position: [0.76, -0.34, 0.18], tone: 'physis' },
    ],
    subtypes: {
      'peds-dr-torus': sub(-0.08, [0, 0, -0.02], [-0.04, 0, 0], 'none', { buckleOrGreenstick: 'torus' }),
      'peds-dr-greenstick': sub(-0.08, [0.06, 0, -0.1], [-0.22, 0, 0.06], 'none', { buckleOrGreenstick: 'greenstick' }),
      'peds-dr-complete': sub(-0.08, [0.16, 0.14, -0.24], [-0.32, 0, 0.12], 'k-wires'),
      'peds-dr-sh2': sub(-0.22, [0.18, 0.06, -0.22], [-0.26, 0, 0.1], 'none', { physisInvolvement: 'sh2' }),
    },
  },

  'peds-femoral-shaft': {
    archetype: 'femoral-shaft',
    isPediatric: true,
    neurovascular: [
      {
        label: 'Femoral artery',
        kind: 'artery',
        points: [[-0.38, 1.2, 0.22], [-0.36, 0.0, 0.2], [-0.26, -1.2, -0.16]],
        radius: 0.048,
      },
    ],
    defaultDeformingForces: [
      { label: 'Iliopsoas / abductors', origin: [0.22, 0.45, 0], direction: [0.55, 0.5, 0.35] },
    ],
    labels: [
      { id: 'physis', text: 'Distal Physis (70% growth)', position: [0.68, -1.05, 0.16], tone: 'physis' },
    ],
    subtypes: {
      'peds-fem-infant': sub(0.05, [0.12, 0.1, 0.04], [0.08, 0, -0.12], 'none'),
      'peds-fem-toddler': sub(0.05, [0.16, 0.16, 0.06], [0.1, 0, -0.16], 'none'),
      'peds-fem-school': sub(0.05, [0.24, 0.22, 0.08], [0.14, 0, -0.22], 'im-nail'),
      'peds-fem-teen': sub(0.05, [0.28, 0.26, 0.1], [0.16, 0, -0.26], 'im-nail', { comminution: 1 }),
    },
  },

  'peds-tibia-ankle': {
    archetype: 'ankle',
    isPediatric: true,
    neurovascular: [
      {
        label: 'Anterior tibial artery',
        kind: 'artery',
        points: [[-0.08, 1.0, 0.34], [-0.06, 0.0, 0.36], [-0.04, -0.58, 0.44]],
        radius: 0.036,
      },
    ],
    defaultDeformingForces: [
      { label: 'AITFL avulsion (external rot)', origin: [0.28, 0.16, 0.18], direction: [0.78, 0, -0.25] },
    ],
    labels: [
      { id: 'physis', text: 'Closing Distal Physis', position: [-0.72, 0.28, 0.18], tone: 'physis' },
      { id: 'aitfl', text: 'Chaput Fragment', position: [0.45, 0.12, 0.3], tone: 'fracture' },
    ],
    subtypes: {
      'peds-ta-toddler': sub(0.45, [0.03, 0, 0.02], [0, 0, -0.04], 'none', { fractureAngleZ: 0.65 }),
      'peds-ta-cozen': sub(0.92, [0.08, 0, 0.04], [0, 0, 0.16], 'none', { buckleOrGreenstick: 'greenstick' }),
      'peds-ta-tillaux': sub(0.24, [0.18, 0, 0.12], [0, -0.18, 0], 'cannulated-screws', { physisInvolvement: 'sh3', intraArticularSplit: true }),
      'peds-ta-triplane': sub(0.24, [0.24, 0.08, -0.1], [0.12, -0.22, -0.12], 'cannulated-screws', { physisInvolvement: 'sh4', intraArticularSplit: true, comminution: 1 }),
    },
  },
};

const FALLBACK_SUBTYPE: Subtype3DProfile = {
  fracturePlaneY: 0,
  displacement: [0.15, -0.1, 0],
  rotation: [0, 0, -0.15],
  fixation: 'plate-screws',
};

export function getFracture3DConfig(
  fractureId: FractureId,
  subtypeId: string,
): { topicConfig: Topic3DConfig; subtypeProfile: Subtype3DProfile } {
  const topicConfig = FRACTURE_3D_CONFIGS[fractureId];
  const subtypeProfile = topicConfig.subtypes[subtypeId] ?? FALLBACK_SUBTYPE;
  return { topicConfig, subtypeProfile };
}
