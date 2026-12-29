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
      {
        label: 'SCM pull (medial fragment up)',
        shortLabel: 'SCM ↑',
        origin: [0.46, 0.48, 0.46],
        direction: [0.06, 0.72, -0.06],
        kind: 'pull',
        attachTo: 'proximal',
      },
      {
        label: 'Weight of arm (lateral fragment down)',
        shortLabel: 'Arm Weight ↓',
        origin: [-0.7, 0.56, -0.06],
        direction: [0.04, -0.74, 0.12],
        kind: 'pull',
        attachTo: 'distal',
      },
    ],
    labels: [
      { id: 'subclavian', text: 'Subclavian a.', position: [0.2, 0.28, 0.16], tone: 'risk' },
      { id: 'ac', text: 'AC Joint', position: [-0.95, 0.68, -0.24], tone: 'anatomy' },
    ],
    subtypes: {
      'allman-1-nondisplaced': sub(0.45, [0.03, -0.05, 0], [0, 0, 0.04], 'none', {
        fracturePlaneX: -0.1,
        fractureAngleZ: -1.38,
        fractureStyle: 'oblique',
      }),
      'allman-1-displaced': sub(0.45, [0.16, -0.34, 0.06], [0, 0, 0.22], 'plate-screws', {
        fracturePlaneX: -0.1,
        fractureAngleZ: -1.32,
        fractureStyle: 'butterfly',
        comminution: 2,
      }),
      'allman-2-neer-2': sub(0.48, [0.08, -0.36, 0.04], [0, 0, 0.24], 'plate-screws', {
        fracturePlaneX: -0.64,
        fractureAngleZ: -1.42,
        fractureStyle: 'oblique',
        proximalDisplacement: [0.02, 0.28, -0.04],
        proximalRotation: [0, 0, -0.16],
        dislocationLabel: 'CC Ligament Disruption',
        deformingForces: [
          {
            label: 'Trapezius/SCM pull (medial shaft up)',
            shortLabel: 'SCM / Trap ↑',
            origin: [0.12, 0.48, 0.26],
            direction: [0.04, 0.72, -0.05],
            kind: 'pull',
            attachTo: 'proximal',
          },
          {
            label: 'Weight of arm (lateral end down)',
            shortLabel: 'Arm Weight ↓',
            origin: [-0.82, 0.64, -0.26],
            direction: [0.04, -0.72, 0],
            kind: 'pull',
            attachTo: 'distal',
          },
        ],
      }),
      'allman-2-neer-1-3': sub(0.48, [0.03, -0.08, 0], [0, 0, 0.05], 'none', {
        fracturePlaneX: -0.7,
        fractureAngleZ: -1.45,
        fractureStyle: 'transverse',
      }),
      'allman-3-medial': sub(0.42, [0.06, -0.12, 0.04], [0, 0, -0.08], 'none', {
        fracturePlaneX: 0.45,
        fractureAngleZ: -1.4,
        fractureStyle: 'oblique',
      }),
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
      {
        label: 'Pectoralis major (pulls shaft medially)',
        shortLabel: 'Pec Major',
        origin: [-0.52, -0.18, 0.36],
        direction: [0.72, 0.12, 0.16],
        kind: 'pull',
        attachTo: 'distal',
      },
      {
        label: 'Supraspinatus (abducts greater tuberosity)',
        shortLabel: 'Supraspinatus',
        origin: [-0.68, 0.96, 0.32],
        direction: [-0.46, 0.56, -0.1],
        kind: 'pull',
        attachTo: 'proximal',
      },
    ],
    labels: [
      { id: 'axillary', text: 'Axillary n.', position: [-0.68, 0.4, 0.12], tone: 'risk' },
      { id: 'gt', text: 'Greater Tuberosity', position: [-0.74, 0.98, 0.42], tone: 'anatomy' },
    ],
    subtypes: {
      'neer-1-part': sub(0.3, [0.03, -0.03, 0], [0, 0, 0.03], 'none', {
        fractureAngleZ: -0.14,
        fractureStyle: 'impacted',
      }),
      'neer-2-part-surgical-neck': sub(0.28, [0.26, 0.14, 0.08], [0.08, 0, 0.22], 'plate-screws', {
        fractureAngleZ: -0.18,
        fractureStyle: 'oblique',
      }),
      'neer-3-part': sub(0.28, [0.28, 0.14, 0.08], [0.12, 0.08, 0.24], 'plate-screws', {
        fractureAngleZ: -0.16,
        proximalDisplacement: [0.04, -0.04, 0],
        proximalRotation: [0, 0.22, -0.1],
        extraFragments: [
          {
            from: 'proximal',
            origin: [-0.46, 0.72, 0.26],
            normal: [-0.88, 0.42, -0.2],
            displacement: [-0.24, 0.28, -0.14],
            rotation: [0.12, -0.14, 0.24],
            label: 'Greater Tuberosity',
          },
        ],
      }),
      'neer-4-part': sub(0.28, [0.3, 0.16, 0.08], [0.14, 0.08, 0.26], 'arthroplasty', {
        fractureAngleZ: -0.16,
        comminution: 1,
        proximalDisplacement: [0.12, -0.14, -0.08],
        proximalRotation: [0.2, -0.18, -0.3],
        extraFragments: [
          {
            from: 'proximal',
            origin: [-0.46, 0.72, 0.24],
            normal: [-0.88, 0.4, -0.22],
            displacement: [-0.26, 0.3, -0.16],
            rotation: [0.14, -0.16, 0.28],
            label: 'Greater Tuberosity',
          },
          {
            from: 'proximal',
            origin: [-0.34, 0.66, 0.42],
            normal: [0.28, -0.12, 0.95],
            displacement: [0.22, -0.06, 0.22],
            rotation: [-0.14, 0.2, 0],
            label: 'Lesser Tuberosity',
          },
        ],
      }),
      'neer-fx-dislocation': sub(0.3, [0.22, 0.1, 0.06], [0.12, 0.08, 0.18], 'arthroplasty', {
        comminution: 1,
        proximalDisplacement: [0.46, -0.38, 0.48],
        proximalRotation: [0.22, -0.28, -0.36],
        dislocationLabel: 'Ant. Shoulder Disloc.',
        extraFragments: [
          {
            from: 'proximal',
            origin: [-0.46, 0.72, 0.26],
            normal: [-0.88, 0.42, -0.2],
            displacement: [-0.24, 0.24, -0.12],
            rotation: [0.12, -0.14, 0.22],
            label: 'Greater Tuberosity',
          },
        ],
      }),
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
      {
        label: 'Deltoid (abducts proximal shaft)',
        shortLabel: 'Deltoid',
        origin: [-0.14, 0.55, 0.0],
        direction: [-0.68, 0.28, 0],
        kind: 'pull',
        attachTo: 'proximal',
      },
      {
        label: 'Biceps/triceps shortening',
        shortLabel: 'Biceps/Triceps',
        origin: [-0.16, -0.64, 0.02],
        direction: [0.06, 0.72, 0.04],
        kind: 'pull',
        attachTo: 'distal',
      },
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
      {
        label: 'Triceps pull (proximal/posterior)',
        shortLabel: 'Triceps',
        origin: [0.06, -0.26, -0.17],
        direction: [0, 0.66, -0.44],
        kind: 'pull',
        attachTo: 'distal',
      },
    ],
    labels: [
      { id: 'ulnar', text: 'Ulnar n.', position: [-0.95, -0.32, -0.24], tone: 'risk' },
      { id: 'trochlea', text: 'Trochlea', position: [-0.28, -0.82, 0.16], tone: 'anatomy' },
    ],
    subtypes: {
      'dh-ao-13a': sub(-0.08, [0.08, 0.06, -0.18], [-0.24, 0, -0.1], 'plate-screws', {
        fractureStyle: 'transverse',
      }),
      'dh-ao-13b': sub(-0.14, [-0.16, 0.08, 0.06], [0.06, 0, 0.22], 'plate-screws', {
        primaryCutOrigin: [0.02, -0.14, 0],
        primaryCutNormal: [0.76, 0.65, 0],
        fractureStyle: 'oblique',
      }),
      'dh-ao-13c': sub(-0.04, [0.12, 0.04, -0.1], [-0.14, 0.08, -0.16], 'plate-screws', {
        comminution: 1,
        extraFragments: [
          {
            from: 'distal',
            origin: [0.05, -0.28, 0],
            normal: [-0.98, 0.16, 0],
            displacement: [-0.16, -0.06, -0.1],
            rotation: [-0.14, 0, 0.2],
            label: 'Intercondylar Split',
          },
        ],
      }),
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
      {
        label: 'Axial load (capitellum impact)',
        shortLabel: 'Axial Load ↓',
        origin: [-0.22, 0.02, 0.05],
        direction: [0.04, -0.74, 0.04],
        kind: 'impact',
        attachTo: 'world',
      },
    ],
    labels: [
      { id: 'pin', text: 'PIN', position: [0.64, -0.18, -0.2], tone: 'risk' },
      { id: 'cap', text: 'Capitellum', position: [0.42, 1.34, 0.08], tone: 'anatomy' },
    ],
    subtypes: {
      'rh-mason-1': sub(0.55, [0.03, -0.02, 0], [0, 0, 0.03], 'none'),
      'rh-mason-2': sub(0.55, [0.14, -0.08, 0.06], [0.08, 0, -0.16], 'cannulated-screws'),
      'rh-mason-3': sub(0.55, [0.22, -0.16, 0.1], [0.14, 0.18, -0.28], 'arthroplasty', { comminution: 3 }),
      'rh-mason-4': sub(0.55, [-0.24, 0.24, -0.46], [-0.2, 0.14, 0.12], 'arthroplasty', {
        comminution: 2,
        proximalDisplacement: [-0.14, -0.08, 0.16],
        proximalRotation: [0.18, 0, -0.2],
        jointDislocations: [
          {
            meshMatch: 'ulna',
            displacement: [-0.22, 0.28, -0.48],
            rotation: [-0.2, 0.14, 0.12],
            jointLabel: 'Elbow Dislocation',
          },
        ],
      }),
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
        points: [[0.44, 0.65, -0.18], [0.46, 0.05, -0.22], [0.36, -0.72, -0.12]],
        radius: 0.04,
      },
    ],
    defaultDeformingForces: [
      {
        label: 'Triceps avulsion pull (proximal)',
        shortLabel: 'Triceps ↑',
        origin: [0.08, 0.12, -0.26],
        direction: [0.04, 0.76, -0.24],
        kind: 'pull',
        attachTo: 'proximal',
      },
    ],
    labels: [
      { id: 'ulnar', text: 'Ulnar n.', position: [0.32, -0.18, -0.2], tone: 'risk' },
    ],
    subtypes: {
      'olec-mayo-1': sub(0.18, [0, -0.03, 0], [0.03, 0, 0], 'none'),
      'olec-mayo-2a': sub(0.18, [0, -0.28, 0.08], [0.18, 0, 0], 'tension-band'),
      'olec-mayo-2b': sub(0.18, [0, -0.32, 0.1], [0.2, 0, 0.08], 'plate-screws', { comminution: 3 }),
      'olec-mayo-3': sub(0.18, [0, -0.14, 0.44], [-0.18, 0, 0.06], 'plate-screws', {
        comminution: 2,
        proximalDisplacement: [0, 0.2, -0.18],
        proximalRotation: [-0.24, 0, 0],
        jointDislocations: [
          {
            meshMatch: 'radius',
            displacement: [-0.04, -0.12, 0.46],
            rotation: [-0.16, 0, 0.04],
            jointLabel: 'Ant. Elbow Disloc.',
          },
        ],
      }),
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
      {
        label: 'Pronator teres (ulnar bowing)',
        shortLabel: 'Pronator Teres',
        origin: [-0.14, -0.12, 0.06],
        direction: [0.64, 0.18, 0.08],
        kind: 'pull',
        attachTo: 'distal',
      },
    ],
    labels: [
      { id: 'radius', text: 'Radius', position: [0.46, 0.55, 0.04], tone: 'anatomy' },
      { id: 'ulna', text: 'Ulna', position: [-0.56, 0.55, -0.04], tone: 'anatomy' },
    ],
    subtypes: {
      'fa-both-bone': sub(0.0, [-0.14, 0.08, 0.06], [0, 0, -0.2], 'plate-screws', {
        fractureAngleZ: 0.28,
        fractureStyle: 'oblique',
        comminution: 1,
        companionFracture: {
          meshMatch: 'ulna',
          fracturePlaneY: -0.14,
          fractureAngleZ: -0.22,
          displacement: [-0.12, 0.08, 0.04],
          rotation: [0, 0, -0.18],
        },
      }),
      'fa-monteggia': sub(0.48, [-0.12, 0.1, 0.36], [0.26, 0, 0.1], 'plate-screws', {
        primaryIntactDislocation: true,
        primaryPivotY: -1.35,
        dislocationLabel: 'Radial Head Disloc.',
        companionFracture: {
          meshMatch: 'ulna',
          fracturePlaneY: 0.42,
          fractureAngleZ: 0.25,
          displacement: [0.06, 0.06, 0.24],
          rotation: [0.22, 0, 0.16],
        },
      }),
      'fa-galeazzi': sub(-0.58, [0.16, 0.12, 0.08], [0.06, 0, -0.22], 'plate-screws', {
        fractureAngleZ: -0.32,
        fractureStyle: 'oblique',
        jointDislocations: [
          {
            meshMatch: 'ulna',
            displacement: [0.14, -0.06, -0.32],
            rotation: [-0.18, 0, -0.12],
            pivotY: 1.25,
            jointLabel: 'DRUJ Dislocation',
          },
        ],
        deformingForces: [
          {
            label: 'Pronator quadratus (ulnar pull)',
            shortLabel: 'Pronator Quad.',
            origin: [-0.26, -0.82, 0.22],
            direction: [0.62, 0.14, 0.08],
            kind: 'pull',
            attachTo: 'distal',
          },
        ],
      }),
      'fa-nightstick': sub(-0.1, [0, 0, 0], [0, 0, 0], 'none', {
        primaryIntactDislocation: true,
        companionFracture: {
          meshMatch: 'ulna',
          fracturePlaneY: -0.12,
          fractureAngleZ: 0.08,
          displacement: [0.06, -0.03, 0.02],
          rotation: [0, 0, 0.08],
        },
      }),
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
        points: [[-0.54, 0.85, 0.18], [-0.56, -0.25, 0.22], [-0.5, -1.02, 0.12]],
        radius: 0.036,
      },
    ],
    defaultDeformingForces: [
      {
        label: 'Brachioradialis (radial/proximal pull)',
        shortLabel: 'Brachioradialis',
        origin: [-0.54, -1.14, 0.28],
        direction: [-0.42, 0.62, 0.02],
        kind: 'pull',
        attachTo: 'distal',
      },
      {
        label: 'Dorsal tilt moment (FOOSH)',
        shortLabel: 'Dorsal Tilt',
        origin: [-0.24, -1.14, 0.1],
        direction: [0, 0.16, -0.72],
        kind: 'pull',
        attachTo: 'distal',
      },
    ],
    labels: [
      { id: 'median', text: 'Median n.', position: [-0.08, -0.92, 0.56], tone: 'risk' },
      { id: 'radial-a', text: 'Radial a.', position: [-0.58, -0.55, 0.26], tone: 'risk' },
    ],
    subtypes: {
      'dr-colles': sub(-0.94, [-0.08, 0.11, -0.22], [-0.46, 0, -0.14], 'plate-screws', {
        fractureAngleZ: 0.14,
        fractureStyle: 'butterfly',
        comminution: 2,
      }),
      'dr-smith': sub(-0.94, [-0.05, 0.09, 0.24], [0.44, 0, 0.08], 'plate-screws', {
        fractureAngleZ: -0.16,
        fractureStyle: 'oblique',
        deformingForces: [
          {
            label: 'Brachioradialis (radial/proximal pull)',
            shortLabel: 'Brachioradialis',
            origin: [-0.54, -1.14, 0.28],
            direction: [-0.4, 0.6, 0.04],
            kind: 'pull',
            attachTo: 'distal',
          },
          {
            label: 'Volar displacement / flexion moment',
            shortLabel: 'Volar Tilt',
            origin: [-0.24, -1.14, 0.48],
            direction: [0, 0.18, 0.72],
            kind: 'pull',
            attachTo: 'distal',
          },
        ],
      }),
      'dr-barton': sub(-1.04, [-0.04, 0.14, 0.28], [0.28, 0, 0.06], 'plate-screws', {
        fractureAngleZ: -0.38,
        fractureStyle: 'oblique',
        intraArticularSplit: true,
        jointDislocations: [
          {
            meshMatch: 'scaphoid',
            displacement: [-0.04, 0.2, 0.36],
            rotation: [0.24, 0, 0.06],
            jointLabel: 'Carpal Subluxation',
          },
          {
            meshMatch: 'lunate',
            displacement: [-0.04, 0.2, 0.36],
            rotation: [0.24, 0, 0.06],
          },
        ],
        deformingForces: [
          {
            label: 'Volar shear (radiocarpal subluxation)',
            shortLabel: 'Volar Shear',
            origin: [-0.22, -1.2, 0.48],
            direction: [0, 0.24, 0.72],
            kind: 'pull',
            attachTo: 'distal',
          },
        ],
      }),
      'dr-chauffeur': sub(-1.06, [-0.15, 0.07, 0.04], [0, 0, -0.2], 'cannulated-screws', {
        fractureAngleZ: 0.56,
        fractureStyle: 'oblique',
        intraArticularSplit: true,
        deformingForces: [
          {
            label: 'Brachioradialis / radiocarpal avulsion',
            shortLabel: 'Styloid Pull',
            origin: [-0.56, -1.18, 0.3],
            direction: [-0.58, 0.38, 0.06],
            kind: 'pull',
            attachTo: 'distal',
          },
        ],
      }),
      'dr-die-punch': sub(-1.04, [0.03, 0.14, -0.06], [-0.14, 0, 0.05], 'plate-screws', {
        fractureAngleZ: 0.08,
        fractureStyle: 'impacted',
        intraArticularSplit: true,
        comminution: 2,
        deformingForces: [
          {
            label: 'Lunate axial impaction',
            shortLabel: 'Lunate Impact',
            origin: [-0.08, -1.32, 0.32],
            direction: [0.02, 0.72, -0.06],
            kind: 'impact',
            attachTo: 'world',
          },
        ],
      }),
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
      {
        label: 'Humpback flexion (distal pole)',
        shortLabel: 'Humpback Flexion',
        origin: [-0.34, -0.52, 0.2],
        direction: [0.16, 0.34, 0.62],
        kind: 'pull',
        attachTo: 'distal',
      },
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
      {
        label: 'Axial compression',
        shortLabel: 'Axial Load ↓',
        origin: [0.08, 1.44, 0.22],
        direction: [0, -0.76, 0.08],
        kind: 'impact',
        attachTo: 'world',
      },
    ],
    labels: [
      { id: 'cord', text: 'Spinal Canal', position: [0.35, 0.15, -0.58], tone: 'risk' },
      { id: 'body', text: 'Vertebral Body', position: [-0.85, 0.92, 0], tone: 'anatomy' },
    ],
    subtypes: {
      compression: sub(-0.18, [0, 0, 0], [0, 0, 0], 'none', {
        wedgeCompression: 0.44,
        jointDislocations: [
          {
            meshMatch: 't12',
            displacement: [0, -0.1, 0.07],
            rotation: [0.16, 0, 0],
            jointLabel: 'Anterior Wedge Collapse',
          },
          {
            meshMatch: 't11',
            displacement: [0, -0.12, 0.18],
            rotation: [0.16, 0, 0],
          },
        ],
      }),
      burst: sub(-0.22, [0, -0.02, -0.04], [0, 0, 0], 'plate-screws', {
        primaryCutOrigin: [0, -0.22, 0.16],
        primaryCutNormal: [0, 0.08, 0.99],
        fractureStyle: 'butterfly',
        comminution: 2,
        proximalDisplacement: [0, -0.18, 0.12],
        proximalRotation: [0.12, 0, 0],
        extraFragments: [
          {
            from: 'distal',
            origin: [0, -0.2, 0.0],
            normal: [0, 0.44, 0.9],
            displacement: [0, -0.06, -0.34],
            rotation: [-0.14, 0, 0],
            label: 'Retropulsed Fragment',
          },
        ],
        jointDislocations: [
          {
            meshMatch: 't12',
            displacement: [0, -0.14, 0.02],
            rotation: [0.06, 0, 0],
          },
          {
            meshMatch: 't11',
            displacement: [0, -0.14, 0.04],
            rotation: [0.06, 0, 0],
          },
        ],
      }),
      chance: sub(-0.34, [0, -0.04, -0.02], [0, 0, 0], 'plate-screws', {
        primaryCutOrigin: [0, -0.34, 0.1],
        primaryCutNormal: [0, 0.99, 0.06],
        fractureStyle: 'transverse',
        proximalDisplacement: [0, 0.18, 0.06],
        proximalRotation: [0.28, 0, 0],
        jointDislocations: [
          {
            meshMatch: 't12',
            displacement: [0, 0.24, 0.2],
            rotation: [0.28, 0, 0],
            jointLabel: 'Posterior Gapping',
          },
          {
            meshMatch: 't11',
            displacement: [0, 0.28, 0.36],
            rotation: [0.28, 0, 0],
          },
        ],
        deformingForces: [
          {
            label: 'Flexion-distraction (posterior tension)',
            shortLabel: 'Post. Distraction',
            origin: [0, -0.25, -0.74],
            direction: [0, 0.68, -0.32],
            kind: 'pull',
            attachTo: 'proximal',
          },
        ],
      }),
      'fracture-dislocation': sub(-0.26, [0.06, -0.04, -0.08], [0.06, 0.04, 0.04], 'plate-screws', {
        primaryCutOrigin: [0, -0.26, 0],
        primaryCutNormal: [0.2, 0.95, 0.24],
        comminution: 2,
        proximalDisplacement: [-0.28, -0.06, 0.46],
        proximalRotation: [0.16, 0.14, 0.08],
        jointDislocations: [
          {
            meshMatch: 't12',
            displacement: [-0.32, -0.06, 0.5],
            rotation: [0.16, 0.14, 0.1],
            jointLabel: 'Spinal Dislocation',
          },
          {
            meshMatch: 't11',
            displacement: [-0.34, -0.06, 0.54],
            rotation: [0.16, 0.14, 0.1],
          },
        ],
        deformingForces: [
          {
            label: 'Translational shear force',
            shortLabel: 'Shear Force',
            origin: [0, 0.1, 0.85],
            direction: [0.22, -0.24, -0.68],
            kind: 'impact',
            attachTo: 'world',
          },
        ],
      }),
      'cervical-facet': sub(0.0, [0, 0, 0], [0, 0, 0], 'plate-screws', {
        primaryIntactDislocation: true,
        jointDislocations: [
          {
            meshMatch: 't12',
            displacement: [0.06, -0.04, 0.46],
            rotation: [0.24, 0.12, 0],
            jointLabel: 'Facet Dislocation',
          },
          {
            meshMatch: 't11',
            displacement: [0.08, -0.04, 0.56],
            rotation: [0.24, 0.12, 0],
          },
        ],
      }),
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
      {
        label: 'AP compression (open-book external rot)',
        shortLabel: 'AP Open-Book',
        origin: [-0.8, -0.4, 0.52],
        direction: [-0.64, 0.08, -0.36],
        kind: 'pull',
        attachTo: 'distal',
      },
    ],
    labels: [
      { id: 'iliac', text: 'Iliac Vessels', position: [-0.45, 0.35, -0.24], tone: 'risk' },
      { id: 'si', text: 'SI Joint', position: [-0.46, 0.48, -0.42], tone: 'anatomy' },
    ],
    subtypes: {
      'lc-1': sub(-0.56, [0.16, 0.05, -0.08], [0, 0.16, 0.08], 'none', {
        primaryCutOrigin: [-0.56, -0.56, 0.24],
        primaryCutNormal: [-0.8, 0.46, -0.38],
        fractureStyle: 'oblique',
        proximalDisplacement: [0.08, 0, 0.05],
        proximalRotation: [0, 0.1, 0],
        companionFracture: {
          meshMatch: 'sacrum',
          fracturePlaneY: 0.0,
          fracturePlaneX: -0.32,
          fractureAngleZ: -1.48,
          displacement: [0.06, 0, 0.04],
          rotation: [0, 0.06, 0],
        },
        deformingForces: [
          {
            label: 'Lateral compression (internal rotation)',
            shortLabel: 'Lat. Compression',
            origin: [-1.28, 0.37, 0.21],
            direction: [0.76, -0.06, 0.14],
            kind: 'impact',
            attachTo: 'world',
          },
        ],
      }),
      'lc-2': sub(0.36, [0.2, 0.06, 0.16], [0, 0.22, -0.08], 'plate-screws', {
        primaryCutOrigin: [-0.94, 0.36, -0.14],
        primaryCutNormal: [0.76, 0.36, -0.54],
        fractureStyle: 'oblique',
        extraFragments: [
          {
            from: 'distal',
            origin: [-0.56, -0.56, 0.24],
            normal: [0.8, -0.46, 0.38],
            displacement: [0.18, 0.04, -0.1],
            rotation: [0, 0.2, 0.08],
            label: 'Pubic Rami Fx',
          },
        ],
        deformingForces: [
          {
            label: 'Lateral compression (iliac wing crescent)',
            shortLabel: 'Lat. Compression',
            origin: [-1.28, 0.37, 0.21],
            direction: [0.78, -0.06, 0.14],
            kind: 'impact',
            attachTo: 'world',
          },
        ],
      }),
      'lc-3': sub(0.36, [0.22, 0.08, 0.18], [0, 0.26, -0.08], 'ex-fix', {
        primaryCutOrigin: [-0.94, 0.36, -0.14],
        primaryCutNormal: [0.76, 0.36, -0.54],
        comminution: 1,
        extraFragments: [
          {
            from: 'distal',
            origin: [-0.56, -0.56, 0.24],
            normal: [0.8, -0.46, 0.38],
            displacement: [0.18, 0.04, -0.1],
            rotation: [0, 0.22, 0.08],
            label: 'Pubic Rami Fx',
          },
        ],
        jointDislocations: [
          {
            meshMatch: 'left_hip',
            displacement: [0.34, 0.04, -0.14],
            rotation: [0, 0.32, 0],
            jointLabel: 'Windswept Open-Book',
          },
        ],
      }),
      'apc-1-2': sub(0, [-0.28, 0, -0.1], [0, -0.24, 0], 'plate-screws', {
        primaryIntactDislocation: true,
        dislocationLabel: 'Symphysis Diastasis',
        jointDislocations: [
          {
            meshMatch: 'left_hip',
            displacement: [0.14, 0, -0.05],
            rotation: [0, 0.12, 0],
          },
        ],
      }),
      'apc-3': sub(0, [-0.44, 0.04, -0.18], [0, -0.38, 0.06], 'ex-fix', {
        primaryIntactDislocation: true,
        jointDislocations: [
          {
            meshMatch: 'left_hip',
            displacement: [0.32, 0.02, -0.12],
            rotation: [0, 0.28, -0.04],
            jointLabel: 'SI / Symphysis Disloc.',
          },
        ],
      }),
      'vs-cm': sub(-0.56, [-0.14, 0.32, -0.12], [0.06, -0.1, 0.08], 'ex-fix', {
        primaryCutOrigin: [-0.56, -0.56, 0.24],
        primaryCutNormal: [-0.8, 0.46, -0.38],
        proximalDisplacement: [-0.18, 0.5, -0.18],
        proximalRotation: [0.06, -0.14, 0.1],
        dislocationLabel: 'SI Joint Vertical Shear',
        companionFracture: {
          meshMatch: 'sacrum',
          fracturePlaneY: 0.0,
          fracturePlaneX: -0.32,
          fractureAngleZ: -1.5,
          displacement: [-0.1, 0.36, -0.1],
          rotation: [0.04, -0.08, 0.06],
        },
        deformingForces: [
          {
            label: 'Vertical shear (cephalad migration)',
            shortLabel: 'Vertical Shear ↑',
            origin: [-0.82, -0.66, 0.04],
            direction: [-0.14, 0.82, -0.12],
            kind: 'pull',
            attachTo: 'proximal',
          },
        ],
      }),
    },
  },

  'adult-acetabulum': {
    archetype: 'acetabulum',
    neurovascular: [
      {
        label: 'Sciatic nerve',
        kind: 'nerve',
        points: [[-0.56, 0.72, -0.45], [-0.88, -0.15, -0.48], [-0.95, -0.95, -0.32]],
        radius: 0.055,
      },
    ],
    defaultDeformingForces: [
      {
        label: 'Posterior hip dashboard shear',
        shortLabel: 'Post. Shear',
        origin: [-0.48, 0.06, -0.22],
        direction: [-0.28, 0.32, -0.68],
        kind: 'pull',
        attachTo: 'distal',
      },
    ],
    labels: [
      { id: 'sciatic', text: 'Sciatic n.', position: [-0.55, -0.15, -0.58], tone: 'risk' },
      { id: 'dome', text: 'Acetabular Dome', position: [-0.22, 0.48, 0.18], tone: 'anatomy' },
    ],
    subtypes: {
      'posterior-wall': sub(0.12, [-0.14, 0.18, -0.34], [0.14, 0.2, 0], 'plate-screws', {
        primaryCutOrigin: [-0.08, 0.12, -0.18],
        primaryCutNormal: [0.18, 0.14, 0.97],
        fractureStyle: 'oblique',
        jointDislocations: [
          {
            meshMatch: 'femoral_head',
            displacement: [-0.38, 0.54, -0.84],
            rotation: [-0.24, 0.28, 0.18],
            jointLabel: 'Post. Hip Disloc.',
          },
        ],
      }),
      'anterior-column': sub(0.18, [0.18, 0.1, 0.28], [-0.12, -0.18, 0.06], 'plate-screws', {
        primaryCutOrigin: [0.06, 0.18, 0.16],
        primaryCutNormal: [-0.32, 0.24, -0.91],
        fractureStyle: 'oblique',
        deformingForces: [
          {
            label: 'Anterior column shear',
            shortLabel: 'Ant. Shear',
            origin: [0.18, 0.08, 0.56],
            direction: [0.22, 0.28, 0.66],
            kind: 'pull',
            attachTo: 'distal',
          },
        ],
      }),
      transverse: sub(0.16, [0.16, 0.16, 0], [0, 0, -0.18], 'plate-screws', {
        primaryCutOrigin: [0, 0.16, 0],
        primaryCutNormal: [-0.14, 0.99, 0.06],
        fractureStyle: 'transverse',
      }),
      'associated-both-column': sub(0.58, [-0.14, 0.12, -0.22], [0.12, 0.18, -0.14], 'plate-screws', {
        primaryCutOrigin: [-0.05, 0.58, 0],
        primaryCutNormal: [0.14, 0.98, 0.08],
        comminution: 2,
        extraFragments: [
          {
            from: 'distal',
            origin: [0.04, 0.08, 0.04],
            normal: [0.2, 0.08, 0.97],
            displacement: [0.22, 0.1, 0.24],
            rotation: [-0.1, -0.14, 0.1],
            label: 'Anterior Column',
          },
        ],
      }),
      'transverse-pw-t-type': sub(0.16, [0.14, 0.14, 0.12], [0.08, -0.1, -0.12], 'plate-screws', {
        primaryCutOrigin: [0, 0.16, 0],
        primaryCutNormal: [-0.12, 0.99, 0.06],
        comminution: 1,
        extraFragments: [
          {
            from: 'distal',
            origin: [0.08, -0.12, -0.02],
            normal: [0.16, -0.08, -0.98],
            displacement: [-0.16, 0.18, -0.32],
            rotation: [0.14, 0.18, 0],
            label: 'Post. Wall / T-Stem',
          },
        ],
        jointDislocations: [
          {
            meshMatch: 'femoral_head',
            displacement: [-0.34, 0.56, -0.76],
            rotation: [-0.22, 0.24, 0.16],
            jointLabel: 'Hip Fx-Disloc.',
          },
        ],
      }),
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
      {
        label: 'Abductors/shortening (pulls shaft up)',
        shortLabel: 'Abductors ↑',
        origin: [-0.58, 0.42, -0.06],
        direction: [-0.14, 0.78, -0.04],
        kind: 'pull',
        attachTo: 'distal',
      },
    ],
    labels: [
      { id: 'mfca', text: 'MFCA (AVN risk)', position: [0.05, 0.92, -0.26], tone: 'risk' },
      { id: 'gt', text: 'Greater Trochanter', position: [-0.68, 0.44, -0.08], tone: 'anatomy' },
    ],
    subtypes: {
      'garden-1': sub(0.62, [-0.02, 0.04, 0], [0, 0, -0.08], 'cannulated-screws', {
        fracturePlaneX: -0.14,
        fractureAngleZ: -0.82,
        fractureStyle: 'impacted',
      }),
      'garden-2': sub(0.62, [-0.02, 0.02, 0], [0, 0, -0.02], 'cannulated-screws', {
        fracturePlaneX: -0.14,
        fractureAngleZ: -0.84,
        fractureStyle: 'transverse',
      }),
      'garden-3': sub(0.62, [-0.12, 0.18, 0.05], [0, 0.14, 0.18], 'arthroplasty', {
        fracturePlaneX: -0.14,
        fractureAngleZ: -0.86,
        fractureStyle: 'oblique',
      }),
      'garden-4': sub(0.62, [-0.18, 0.34, 0.1], [0.08, 0.24, 0.24], 'arthroplasty', {
        fracturePlaneX: -0.14,
        fractureAngleZ: -0.88,
        fractureStyle: 'butterfly',
        comminution: 1,
      }),
      'pauwels-3': sub(0.58, [-0.12, 0.3, 0.06], [0, 0.14, 0.16], 'plate-screws', {
        fracturePlaneX: -0.16,
        fractureAngleZ: -1.18,
        fractureStyle: 'oblique',
        deformingForces: [
          {
            label: 'High vertical shear (Pauwels III)',
            shortLabel: 'Vertical Shear ↓',
            origin: [-0.08, 0.96, 0.04],
            direction: [0.04, -0.72, 0],
            kind: 'impact',
            attachTo: 'world',
          },
          {
            label: 'Abductors/shortening (pulls shaft up)',
            shortLabel: 'Abductors ↑',
            origin: [-0.58, 0.42, -0.06],
            direction: [-0.14, 0.74, -0.04],
            kind: 'pull',
            attachTo: 'distal',
          },
        ],
      }),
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
      {
        label: 'Iliopsoas (flexes lesser trochanter)',
        shortLabel: 'Iliopsoas',
        origin: [-0.16, -0.18, 0.14],
        direction: [0.16, 0.56, 0.46],
        kind: 'pull',
        attachTo: 'distal',
      },
      {
        label: 'Abductors (pull greater trochanter)',
        shortLabel: 'Abductors',
        origin: [-0.58, 0.42, -0.08],
        direction: [-0.36, 0.68, -0.06],
        kind: 'pull',
        attachTo: 'proximal',
      },
    ],
    labels: [
      { id: 'calcar', text: 'Calcar Region', position: [-0.14, 0.12, 0.22], tone: 'anatomy' },
      { id: 'lt', text: 'Lesser Trochanter', position: [-0.14, -0.26, -0.08], tone: 'anatomy' },
    ],
    subtypes: {
      'stable-31a1': sub(0.22, [-0.05, 0.09, 0], [0, 0.08, 0.1], 'plate-screws', {
        fracturePlaneX: -0.34,
        fractureAngleZ: -0.82,
        fractureStyle: 'oblique',
      }),
      'unstable-31a2': sub(0.22, [-0.12, 0.24, 0.06], [0.06, 0.16, 0.24], 'im-nail', {
        fracturePlaneX: -0.34,
        fractureAngleZ: -0.84,
        fractureStyle: 'butterfly',
        comminution: 1,
        extraFragments: [
          {
            from: 'distal',
            origin: [-0.22, -0.14, -0.04],
            normal: [0.74, 0.62, -0.26],
            displacement: [0.16, 0.24, 0.18],
            rotation: [0.22, 0.1, -0.16],
            label: 'Lesser Trochanter Fx',
          },
        ],
      }),
      'reverse-obliquity-31a3': sub(0.1, [0.24, 0.22, 0.05], [0.06, 0.1, -0.2], 'im-nail', {
        fracturePlaneX: -0.34,
        fractureAngleZ: 0.78,
        fractureStyle: 'oblique',
        proximalDisplacement: [-0.08, 0.06, 0],
        proximalRotation: [0, 0, 0.16],
        deformingForces: [
          {
            label: 'Abductors (pull proximal fragment)',
            shortLabel: 'Abductors',
            origin: [-0.58, 0.42, -0.08],
            direction: [-0.36, 0.68, -0.06],
            kind: 'pull',
            attachTo: 'proximal',
          },
          {
            label: 'Adductors (medialize femoral shaft)',
            shortLabel: 'Adductors (Medial)',
            origin: [-0.18, -0.62, 0.12],
            direction: [0.72, 0.22, 0.06],
            kind: 'pull',
            attachTo: 'distal',
          },
        ],
      }),
      'subtroch-extension': sub(-0.44, [0.18, 0.26, -0.06], [0.08, 0.1, -0.16], 'im-nail', {
        fracturePlaneX: -0.32,
        fractureAngleZ: -0.36,
        fractureStyle: 'spiral',
        comminution: 1,
        proximalDisplacement: [-0.1, 0.08, 0.18],
        proximalRotation: [0.34, -0.18, 0.24],
      }),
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
      {
        label: 'Adductors (medial pull)',
        shortLabel: 'Adductors',
        origin: [0.14, -0.58, 0.08],
        direction: [0.72, 0.2, 0],
        kind: 'pull',
        attachTo: 'distal',
      },
      {
        label: 'Gastrocnemius (apex posterior)',
        shortLabel: 'Gastrocnemius',
        origin: [0.14, -1.16, -0.06],
        direction: [0, -0.24, -0.7],
        kind: 'pull',
        attachTo: 'distal',
      },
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
      {
        label: 'Valgus / axial impaction (lateral plateau)',
        shortLabel: 'Valgus Impact',
        origin: [-0.22, 0.42, 0.0],
        direction: [0.22, -0.74, 0],
        kind: 'impact',
        attachTo: 'world',
      },
    ],
    labels: [
      { id: 'cpn', text: 'Peroneal n.', position: [-0.78, -0.05, -0.18], tone: 'risk' },
      { id: 'pop', text: 'Popliteal a.', position: [0.24, 0.25, -0.54], tone: 'risk' },
    ],
    subtypes: {
      'schatzker-1': sub(0.16, [-0.14, -0.08, 0], [0, 0, 0.14], 'cannulated-screws', {
        primaryCutOrigin: [-0.08, 0.16, 0],
        primaryCutNormal: [0.7, -0.71, 0],
        fractureStyle: 'oblique',
      }),
      'schatzker-2': sub(0.16, [-0.16, -0.1, 0], [0, 0, 0.16], 'plate-screws', {
        primaryCutOrigin: [-0.08, 0.16, 0],
        primaryCutNormal: [0.7, -0.71, 0],
        fractureStyle: 'impacted',
        extraFragments: [
          {
            from: 'distal',
            origin: [-0.02, 0.26, 0],
            normal: [-0.58, 0.81, 0],
            displacement: [-0.06, -0.18, 0],
            rotation: [0.06, 0, 0.12],
            label: 'Depressed Articular Surface',
          },
        ],
      }),
      'schatzker-3': sub(0.26, [-0.02, -0.18, 0], [0, 0, 0.04], 'plate-screws', {
        primaryCutOrigin: [-0.02, 0.26, 0],
        primaryCutNormal: [0.56, -0.83, 0],
        fractureStyle: 'impacted',
      }),
      'schatzker-4': sub(0.16, [0.16, -0.14, 0.04], [0, 0, -0.18], 'plate-screws', {
        primaryCutOrigin: [0.08, 0.16, 0],
        primaryCutNormal: [-0.7, -0.71, 0],
        fractureStyle: 'oblique',
        jointDislocations: [
          {
            meshMatch: 'distal_femur',
            displacement: [0.22, -0.14, -0.06],
            rotation: [0, 0, -0.14],
            jointLabel: 'Medial Knee Sublux.',
          },
          {
            meshMatch: 'patella',
            displacement: [0.22, -0.14, -0.04],
            rotation: [0, 0, -0.12],
          },
        ],
        deformingForces: [
          {
            label: 'Varus / axial impaction (medial plateau)',
            shortLabel: 'Varus Impact',
            origin: [0.24, 0.42, 0.0],
            direction: [-0.22, -0.74, 0],
            kind: 'impact',
            attachTo: 'world',
          },
        ],
      }),
      'schatzker-5': sub(0.16, [-0.14, -0.1, 0], [0, 0, 0.14], 'plate-screws', {
        primaryCutOrigin: [-0.08, 0.16, 0],
        primaryCutNormal: [0.7, -0.71, 0],
        fractureStyle: 'butterfly',
        extraFragments: [
          {
            from: 'proximal',
            origin: [0.08, 0.16, 0],
            normal: [0.7, 0.71, 0],
            displacement: [0.14, -0.12, 0.04],
            rotation: [0, 0, -0.16],
            label: 'Medial Condyle Fx',
          },
        ],
        deformingForces: [
          {
            label: 'Bicondylar axial impaction',
            shortLabel: 'Axial Impact ↓',
            origin: [0.02, 0.44, 0.0],
            direction: [0, -0.78, 0],
            kind: 'impact',
            attachTo: 'world',
          },
        ],
      }),
      'schatzker-6': sub(-0.06, [0.12, 0.12, 0.06], [0.08, 0, -0.16], 'ex-fix', {
        comminution: 2,
        fractureStyle: 'butterfly',
        proximalDisplacement: [0.06, -0.08, 0],
        proximalRotation: [0, 0, -0.12],
        extraFragments: [
          {
            from: 'proximal',
            origin: [-0.02, 0.2, 0],
            normal: [-0.96, 0.28, 0],
            displacement: [-0.16, -0.12, 0.04],
            rotation: [0.06, 0, 0.18],
            label: 'Lateral Plateau Split',
          },
        ],
        deformingForces: [
          {
            label: 'High-energy axial impaction',
            shortLabel: 'Axial Impact ↓',
            origin: [0.02, 0.44, 0.0],
            direction: [0, -0.8, 0],
            kind: 'impact',
            attachTo: 'world',
          },
        ],
      }),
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
      {
        label: 'Gastrocnemius-soleus pull',
        shortLabel: 'Gastroc-Soleus',
        origin: [0.02, -0.92, -0.18],
        direction: [0, 0.68, -0.34],
        kind: 'pull',
        attachTo: 'distal',
      },
    ],
    labels: [
      { id: 'comp', text: 'Compartment Risk', position: [0.68, 0.1, 0.24], tone: 'risk' },
      { id: 'fibula', text: 'Fibula', position: [0.76, -0.65, -0.1], tone: 'anatomy' },
    ],
    subtypes: {
      'closed-stable': sub(-0.12, [0.05, 0.03, 0], [0, 0, -0.05], 'none', {
        fractureAngleZ: 0.52,
        fractureStyle: 'spiral',
      }),
      'gustilo-1': sub(-0.12, [0.11, 0.08, 0.05], [0.05, 0, -0.12], 'im-nail', {
        fractureAngleZ: 0.48,
        fractureStyle: 'spiral',
        companionFracture: {
          meshMatch: 'fibula',
          fracturePlaneY: 0.05,
          fractureAngleZ: 0.35,
          displacement: [0.08, 0.06, 0.03],
          rotation: [0, 0, -0.1],
        },
      }),
      'gustilo-2': sub(-0.12, [0.16, 0.12, 0.08], [0.08, 0, -0.16], 'im-nail', {
        fractureAngleZ: 0.58,
        fractureStyle: 'spiral',
        comminution: 2,
        companionFracture: {
          meshMatch: 'fibula',
          fracturePlaneY: 0.12,
          fractureAngleZ: 0.42,
          displacement: [0.12, 0.09, 0.05],
          rotation: [0.05, 0, -0.14],
        },
      }),
      'gustilo-3a': sub(-0.12, [0.22, 0.16, 0.1], [0.1, 0.06, -0.22], 'im-nail', {
        fractureAngleZ: 0.32,
        fractureStyle: 'butterfly',
        comminution: 3,
        companionFracture: {
          meshMatch: 'fibula',
          fracturePlaneY: -0.04,
          fractureAngleZ: 0.3,
          displacement: [0.16, 0.12, 0.07],
          rotation: [0.08, 0, -0.18],
        },
      }),
      'gustilo-3b': sub(-0.12, [0.26, 0.2, 0.12], [0.14, 0.1, -0.26], 'ex-fix', {
        fractureAngleZ: 0.25,
        fractureStyle: 'butterfly',
        comminution: 4,
        companionFracture: {
          meshMatch: 'fibula',
          fracturePlaneY: -0.06,
          fractureAngleZ: 0.22,
          displacement: [0.2, 0.14, 0.09],
          rotation: [0.1, 0, -0.22],
        },
      }),
      'gustilo-3c': sub(-0.12, [0.32, 0.26, 0.15], [0.16, 0.14, -0.3], 'ex-fix', {
        fractureAngleZ: 0.22,
        fractureStyle: 'butterfly',
        comminution: 5,
        companionFracture: {
          meshMatch: 'fibula',
          fracturePlaneY: -0.1,
          fractureAngleZ: 0.2,
          displacement: [0.24, 0.18, 0.1],
          rotation: [0.12, 0, -0.26],
        },
      }),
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
      {
        label: 'External rotation / lateral shift',
        shortLabel: 'Ext. Rotation',
        origin: [-0.3, -0.72, -0.04],
        direction: [-0.66, 0.12, -0.32],
        kind: 'pull',
        attachTo: 'distal',
      },
    ],
    labels: [
      { id: 'synd', text: 'Syndesmosis', position: [-0.14, -0.35, 0.22], tone: 'fracture' },
      { id: 'talus', text: 'Talus Dome', position: [0.08, -0.88, 0.36], tone: 'anatomy' },
    ],
    subtypes: {
      'weber-a': sub(-0.82, [-0.06, -0.04, 0], [0, 0, 0.12], 'none', {
        fractureAngleZ: 0.06,
        fractureStyle: 'transverse',
        deformingForces: [
          {
            label: 'Inversion / adduction avulsion',
            shortLabel: 'Inversion Pull',
            origin: [-0.28, -0.94, -0.04],
            direction: [0.22, -0.68, 0],
            kind: 'pull',
            attachTo: 'distal',
          },
        ],
      }),
      'weber-b-stable': sub(-0.56, [-0.04, -0.02, -0.02], [0, 0.06, 0.05], 'none', {
        fractureAngleZ: -0.58,
        fractureStyle: 'spiral',
      }),
      'weber-b-unstable': sub(-0.54, [-0.18, 0.04, -0.08], [0.06, 0.2, 0.18], 'plate-screws', {
        fractureAngleZ: -0.62,
        fractureStyle: 'spiral',
        companionFracture: {
          meshMatch: 'tibia',
          fracturePlaneY: -0.64,
          fractureAngleZ: 0.1,
          displacement: [0.09, -0.06, 0.02],
          rotation: [0, 0, -0.14],
        },
        jointDislocations: [
          {
            meshMatch: 'talus',
            displacement: [-0.22, -0.04, -0.12],
            rotation: [0.06, -0.14, 0.12],
            jointLabel: 'Lateral Talar Shift',
          },
          {
            meshMatch: 'calcaneus',
            displacement: [-0.22, -0.04, -0.12],
            rotation: [0.06, -0.14, 0.12],
          },
        ],
      }),
      'weber-c': sub(0.18, [-0.24, 0.08, -0.1], [0.08, 0.22, 0.22], 'plate-screws', {
        fractureAngleZ: -0.52,
        fractureStyle: 'oblique',
        companionFracture: {
          meshMatch: 'tibia',
          fracturePlaneY: -0.64,
          fractureAngleZ: 0.1,
          displacement: [0.12, -0.07, 0.02],
          rotation: [0, 0, -0.18],
        },
        jointDislocations: [
          {
            meshMatch: 'talus',
            displacement: [-0.28, -0.04, -0.16],
            rotation: [0.08, -0.18, 0.15],
            jointLabel: 'Talar Shift / Diastasis',
          },
          {
            meshMatch: 'calcaneus',
            displacement: [-0.28, -0.04, -0.16],
            rotation: [0.08, -0.18, 0.15],
          },
        ],
      }),
      maisonneuve: sub(0.92, [-0.22, 0.06, -0.08], [0.06, 0.22, 0.2], 'cannulated-screws', {
        fractureAngleZ: -0.56,
        fractureStyle: 'spiral',
        companionFracture: {
          meshMatch: 'tibia',
          fracturePlaneY: -0.64,
          fractureAngleZ: 0.08,
          displacement: [0.1, -0.06, 0.02],
          rotation: [0, 0, -0.16],
        },
        jointDislocations: [
          {
            meshMatch: 'talus',
            displacement: [-0.26, -0.04, -0.14],
            rotation: [0.06, -0.16, 0.14],
            jointLabel: 'Syndesmotic Diastasis',
          },
          {
            meshMatch: 'calcaneus',
            displacement: [-0.26, -0.04, -0.14],
            rotation: [0.06, -0.16, 0.14],
          },
        ],
      }),
    },
  },

  'adult-calcaneus': {
    archetype: 'calcaneus',
    cameraViews: {
      orbit: { pos: [-2.35, -0.42, 0.85], target: [0.06, -0.78, -0.14] },
      ap: { pos: [0.06, -0.68, 2.55], target: [0.06, -0.78, -0.14] },
      lateral: { pos: [-2.55, -0.72, -0.14], target: [0.06, -0.78, -0.14] },
      oblique: { pos: [-2.0, -0.3, 1.65], target: [0.06, -0.78, -0.14] },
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
      {
        label: 'Achilles tendon pull (posterior tuberosity)',
        shortLabel: 'Achilles ↑',
        origin: [0.1, -0.8, -0.7],
        direction: [0, 0.78, -0.24],
        kind: 'pull',
        attachTo: 'distal',
      },
    ],
    labels: [
      { id: 'bohler', text: "Böhler's Angle", position: [0.14, -0.48, -0.22], tone: 'fracture' },
    ],
    subtypes: {
      'sanders-1': sub(-0.84, [-0.02, 0.02, -0.02], [0, 0, 0.02], 'none', {
        primaryCutOrigin: [0.12, -0.84, -0.16],
        primaryCutNormal: [0.56, 0.56, 0.61],
        fractureStyle: 'oblique',
      }),
      'sanders-2': sub(-0.84, [-0.1, 0.08, -0.08], [-0.14, 0, 0.12], 'plate-screws', {
        primaryCutOrigin: [0.12, -0.84, -0.16],
        primaryCutNormal: [0.56, 0.56, 0.61],
        fractureStyle: 'oblique',
        extraFragments: [
          {
            from: 'distal',
            origin: [0.0, -0.68, -0.14],
            normal: [-0.28, 0.94, 0.18],
            displacement: [-0.08, -0.18, 0.02],
            rotation: [0.22, 0, -0.12],
            label: 'Depressed Post. Facet',
          },
        ],
        deformingForces: [
          {
            label: 'Achilles tendon pull',
            shortLabel: 'Achilles ↑',
            origin: [0.1, -0.8, -0.7],
            direction: [0, 0.78, -0.24],
            kind: 'pull',
            attachTo: 'distal',
          },
          {
            label: 'Axial talar impaction',
            shortLabel: 'Axial Load ↓',
            origin: [0.12, -0.5, -0.04],
            direction: [0, -0.68, 0],
            kind: 'impact',
            attachTo: 'world',
          },
        ],
      }),
      'sanders-3': sub(-0.84, [-0.12, 0.1, -0.1], [-0.18, 0, 0.16], 'plate-screws', {
        primaryCutOrigin: [0.12, -0.84, -0.16],
        primaryCutNormal: [0.56, 0.56, 0.61],
        fractureStyle: 'butterfly',
        extraFragments: [
          {
            from: 'distal',
            origin: [0.0, -0.68, -0.14],
            normal: [-0.28, 0.94, 0.18],
            displacement: [-0.04, -0.22, 0.02],
            rotation: [0.26, 0, -0.1],
            label: 'Depressed Post. Facet',
          },
          {
            from: 'distal',
            origin: [-0.1, -0.86, -0.18],
            normal: [-0.94, 0.24, 0.24],
            displacement: [-0.18, -0.08, -0.04],
            rotation: [0.1, -0.12, 0.22],
            label: 'Lateral Wall Blowout',
          },
        ],
        deformingForces: [
          {
            label: 'Achilles tendon pull',
            shortLabel: 'Achilles ↑',
            origin: [0.1, -0.8, -0.7],
            direction: [0, 0.78, -0.24],
            kind: 'pull',
            attachTo: 'distal',
          },
          {
            label: 'Axial talar impaction',
            shortLabel: 'Axial Load ↓',
            origin: [0.12, -0.5, -0.04],
            direction: [0, -0.72, 0],
            kind: 'impact',
            attachTo: 'world',
          },
        ],
      }),
      'sanders-4': sub(-0.84, [-0.16, 0.12, -0.12], [-0.22, 0.08, 0.2], 'plate-screws', {
        primaryCutOrigin: [0.12, -0.84, -0.16],
        primaryCutNormal: [0.56, 0.56, 0.61],
        comminution: 2,
        extraFragments: [
          {
            from: 'distal',
            origin: [0.0, -0.68, -0.14],
            normal: [-0.28, 0.94, 0.18],
            displacement: [-0.04, -0.24, 0.02],
            rotation: [0.3, 0, -0.14],
            label: 'Depressed Post. Facet',
          },
          {
            from: 'distal',
            origin: [-0.1, -0.86, -0.18],
            normal: [-0.94, 0.24, 0.24],
            displacement: [-0.22, -0.1, -0.06],
            rotation: [0.12, -0.14, 0.26],
            label: 'Lateral Wall Blowout',
          },
          {
            from: 'proximal',
            origin: [0.04, -0.82, 0.12],
            normal: [-0.18, 0.14, 0.97],
            displacement: [-0.06, -0.08, 0.14],
            rotation: [0.14, 0, -0.12],
            label: 'Anterior Process Fx',
          },
        ],
        deformingForces: [
          {
            label: 'Achilles tendon pull',
            shortLabel: 'Achilles ↑',
            origin: [0.1, -0.8, -0.7],
            direction: [0, 0.78, -0.24],
            kind: 'pull',
            attachTo: 'distal',
          },
          {
            label: 'High-energy axial impaction',
            shortLabel: 'Axial Load ↓',
            origin: [0.12, -0.5, -0.04],
            direction: [0, -0.78, 0],
            kind: 'impact',
            attachTo: 'world',
          },
        ],
      }),
      'tongue-type': sub(-0.78, [0.02, -0.02, 0.02], [0, 0, 0], 'cannulated-screws', {
        primaryCutOrigin: [0.1, -0.78, -0.26],
        primaryCutNormal: [0, 0.94, -0.34],
        fractureStyle: 'oblique',
        proximalDisplacement: [0, 0.22, -0.18],
        proximalRotation: [-0.36, 0, 0],
        dislocationLabel: 'Achilles Tongue Pull',
        deformingForces: [
          {
            label: 'Achilles tendon pull (superior tongue)',
            shortLabel: 'Achilles ↑',
            origin: [0.1, -0.7, -0.68],
            direction: [0, 0.82, -0.28],
            kind: 'pull',
            attachTo: 'proximal',
          },
        ],
      }),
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
      {
        label: 'Shear across physis',
        shortLabel: 'Physeal Shear',
        origin: [0.18, -0.56, 0.1],
        direction: [0.68, 0, 0],
        kind: 'pull',
        attachTo: 'distal',
      },
    ],
    labels: [
      { id: 'physis', text: 'Growth Plate (Physis)', position: [0.42, -0.45, 0.15], tone: 'physis' },
      { id: 'meta', text: 'Metaphysis', position: [-0.36, 0.22, 0.15], tone: 'anatomy' },
    ],
    subtypes: {
      'sh-1': sub(-0.45, [0.2, 0, 0], [0, 0, -0.06], 'none', { physisInvolvement: 'sh1' }),
      'sh-2': sub(-0.45, [0.24, 0, 0.04], [0, 0, -0.1], 'k-wires', { physisInvolvement: 'sh2' }),
      'sh-3': sub(-0.45, [0.18, -0.08, 0], [0, 0, -0.08], 'cannulated-screws', { physisInvolvement: 'sh3', intraArticularSplit: true }),
      'sh-4': sub(-0.45, [0.22, -0.12, 0.04], [0, 0, -0.14], 'cannulated-screws', { physisInvolvement: 'sh4', intraArticularSplit: true }),
      'sh-5': sub(-0.45, [0, 0.18, 0], [0, 0, 0], 'none', {
        physisInvolvement: 'sh5',
        deformingForces: [
          {
            label: 'Axial physeal crush injury',
            shortLabel: 'Axial Crush ↑',
            origin: [0.02, -1.16, 0.0],
            direction: [0, 0.72, 0],
            kind: 'impact',
            attachTo: 'world',
          },
        ],
      }),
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
      {
        label: 'SCM pull (medial up)',
        shortLabel: 'SCM ↑',
        origin: [0.42, 0.44, 0.48],
        direction: [0.06, 0.68, -0.06],
        kind: 'pull',
        attachTo: 'proximal',
      },
      {
        label: 'Arm weight (lateral down)',
        shortLabel: 'Arm Weight ↓',
        origin: [-0.62, 0.56, -0.22],
        direction: [0.06, -0.68, 0.04],
        kind: 'pull',
        attachTo: 'distal',
      },
    ],
    labels: [
      { id: 'plexus', text: 'Brachial Plexus', position: [0.15, -0.55, -0.3], tone: 'risk' },
    ],
    subtypes: {
      'peds-clav-birth': sub(0.45, [0.04, -0.06, 0], [0, 0, 0.05], 'none', {
        fracturePlaneX: -0.1,
        fractureAngleZ: -1.4,
        fractureStyle: 'transverse',
      }),
      'peds-clav-allman-1': sub(0.45, [0.1, -0.18, 0.04], [0, 0, 0.14], 'none', {
        fracturePlaneX: -0.1,
        fractureAngleZ: -1.34,
        fractureStyle: 'oblique',
      }),
      'peds-clav-allman-2': sub(0.48, [0.06, -0.16, 0], [0, 0, 0.12], 'none', {
        fracturePlaneX: -0.62,
        fractureAngleZ: -1.42,
        fractureStyle: 'oblique',
      }),
      'peds-clav-allman-3': sub(0.42, [0.06, -0.1, 0.04], [0, 0, -0.08], 'none', {
        fracturePlaneX: 0.44,
        fractureAngleZ: -1.4,
        fractureStyle: 'transverse',
      }),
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
      {
        label: 'Pectoralis major (pulls shaft medially)',
        shortLabel: 'Pec Major',
        origin: [-0.52, -0.16, 0.36],
        direction: [0.7, 0.14, 0.16],
        kind: 'pull',
        attachTo: 'distal',
      },
    ],
    labels: [
      { id: 'physis', text: 'Prox. Humeral Physis (80% growth)', position: [-0.62, 0.62, 0.18], tone: 'physis' },
    ],
    subtypes: {
      'peds-ph-meta': sub(0.28, [0.16, -0.1, 0.04], [0.06, 0, 0.14], 'none'),
      'peds-ph-sh1': sub(0.62, [0.18, -0.08, 0.04], [0, 0, 0.16], 'none', { physisInvolvement: 'sh1' }),
      'peds-ph-sh2': sub(0.62, [0.28, -0.14, 0.08], [0.1, 0, 0.26], 'k-wires', { physisInvolvement: 'sh2' }),
      'peds-ph-nh4': sub(0.45, [0.42, -0.24, 0.14], [0.18, 0, 0.38], 'k-wires'),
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
      {
        label: 'Triceps extension pull (posterior)',
        shortLabel: 'Triceps (Ext.)',
        origin: [0.06, -0.32, -0.18],
        direction: [0, 0.62, -0.52],
        kind: 'pull',
        attachTo: 'distal',
      },
    ],
    labels: [
      { id: 'brachial', text: 'Brachial a. & AIN', position: [0.22, -0.15, 0.28], tone: 'risk' },
      { id: 'physis', text: 'Distal Physis', position: [-0.36, -0.32, 0.12], tone: 'physis' },
    ],
    subtypes: {
      'gartland-1': sub(-0.18, [0, 0, -0.02], [-0.04, 0, 0], 'none', {
        fractureStyle: 'transverse',
      }),
      'gartland-2': sub(-0.18, [0, 0.04, -0.14], [-0.28, 0, 0], 'k-wires', {
        fractureStyle: 'transverse',
      }),
      'gartland-3': sub(-0.18, [0.12, 0.1, -0.3], [-0.44, 0.1, 0.14], 'k-wires', {
        fractureAngleZ: 0.1,
        fractureStyle: 'oblique',
      }),
      'gartland-4': sub(-0.18, [0.16, 0.12, -0.36], [-0.52, 0.24, 0.18], 'k-wires', {
        fractureAngleZ: 0.12,
        fractureStyle: 'butterfly',
      }),
      'gartland-flexion': sub(-0.18, [-0.08, 0.06, 0.3], [0.46, 0, -0.08], 'k-wires', {
        fractureAngleZ: -0.1,
        fractureStyle: 'oblique',
        deformingForces: [
          {
            label: 'Anterior flexion displacement',
            shortLabel: 'Flexion Force',
            origin: [0.06, -0.32, 0.18],
            direction: [0, 0.48, 0.6],
            kind: 'pull',
            attachTo: 'distal',
          },
        ],
      }),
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
      {
        label: 'Common extensor pull (lateral condyle)',
        shortLabel: 'Extensor Pull',
        origin: [-0.28, -0.3, 0.04],
        direction: [-0.46, -0.62, 0.04],
        kind: 'pull',
        attachTo: 'distal',
      },
    ],
    labels: [
      { id: 'physis', text: 'SH-IV Physis Split', position: [0.68, -0.38, 0.2], tone: 'physis' },
    ],
    subtypes: {
      'lc-weiss-1': sub(-0.18, [-0.04, -0.02, 0], [0, 0, 0.04], 'none', {
        physisInvolvement: 'sh4',
        primaryCutOrigin: [-0.08, -0.18, 0],
        primaryCutNormal: [0.72, 0.69, 0],
        fractureStyle: 'oblique',
      }),
      'lc-weiss-2': sub(-0.18, [-0.18, -0.08, 0.06], [0, 0, 0.16], 'k-wires', {
        physisInvolvement: 'sh4',
        intraArticularSplit: true,
        primaryCutOrigin: [-0.08, -0.18, 0],
        primaryCutNormal: [0.72, 0.69, 0],
        fractureStyle: 'oblique',
      }),
      'lc-weiss-3': sub(-0.18, [-0.34, -0.18, 0.14], [0.22, 0.26, 0.36], 'k-wires', {
        physisInvolvement: 'sh4',
        intraArticularSplit: true,
        primaryCutOrigin: [-0.08, -0.18, 0],
        primaryCutNormal: [0.72, 0.69, 0],
        fractureStyle: 'oblique',
      }),
      'lc-milch-2': sub(-0.18, [-0.28, -0.14, 0.1], [0.16, 0.14, 0.28], 'k-wires', {
        physisInvolvement: 'sh4',
        intraArticularSplit: true,
        primaryCutOrigin: [-0.08, -0.18, 0],
        primaryCutNormal: [0.72, 0.69, 0],
        fractureStyle: 'oblique',
      }),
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
      {
        label: 'Flexor-pronator pull (medial epicondyle)',
        shortLabel: 'Flexor-Pronator',
        origin: [0.42, -0.26, 0.02],
        direction: [0.36, -0.68, 0.12],
        kind: 'pull',
        attachTo: 'distal',
      },
    ],
    labels: [
      { id: 'ulnar', text: 'Ulnar n.', position: [-0.95, -0.3, -0.2], tone: 'risk' },
    ],
    subtypes: {
      'me-minimal': sub(-0.22, [0.06, -0.06, 0], [0, 0, -0.05], 'none', {
        primaryCutOrigin: [0.34, -0.22, 0],
        primaryCutNormal: [-0.78, 0.62, 0],
        fractureStyle: 'oblique',
      }),
      'me-displaced': sub(-0.22, [0.22, -0.22, 0.04], [0, 0, -0.18], 'cannulated-screws', {
        primaryCutOrigin: [0.34, -0.22, 0],
        primaryCutNormal: [-0.78, 0.62, 0],
        fractureStyle: 'oblique',
      }),
      'me-incarcerated': sub(-0.22, [-0.06, -0.38, 0.08], [0, 0, 0.34], 'cannulated-screws', {
        primaryCutOrigin: [0.34, -0.22, 0],
        primaryCutNormal: [-0.78, 0.62, 0],
        fractureStyle: 'oblique',
      }),
      'me-dislocation': sub(-0.22, [0.12, -0.26, -0.18], [-0.18, 0, -0.22], 'cannulated-screws', {
        primaryCutOrigin: [0.34, -0.22, 0],
        primaryCutNormal: [-0.78, 0.62, 0],
        fractureStyle: 'oblique',
        jointDislocations: [
          {
            meshMatch: 'ulna',
            displacement: [-0.32, 0.36, -0.52],
            rotation: [-0.22, 0.12, 0.14],
            jointLabel: 'Elbow Dislocation',
          },
          {
            meshMatch: 'radius',
            displacement: [-0.32, 0.36, -0.52],
            rotation: [-0.22, 0.12, 0.14],
          },
        ],
      }),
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
      {
        label: 'Apex bowing moment',
        shortLabel: 'Bending Force',
        origin: [-0.24, -0.05, 0.06],
        direction: [0.68, 0.08, 0.04],
        kind: 'impact',
        attachTo: 'world',
      },
    ],
    labels: [
      { id: 'physis', text: 'Distal Physes', position: [-0.52, -1.12, 0.28], tone: 'physis' },
    ],
    subtypes: {
      'peds-fa-torus': sub(-0.72, [0, 0, 0], [0, 0, 0.02], 'none', {
        buckleOrGreenstick: 'torus',
        deformingForces: [
          {
            label: 'Axial buckle compression',
            shortLabel: 'Axial Load',
            origin: [-0.26, -1.16, 0.34],
            direction: [0.06, 0.68, -0.14],
            kind: 'impact',
            attachTo: 'world',
          },
        ],
      }),
      'peds-fa-greenstick': sub(0.0, [0.08, 0, 0.02], [0, 0, -0.2], 'none', { buckleOrGreenstick: 'greenstick' }),
      'peds-fa-plastic': sub(0.0, [0.04, 0, 0], [0, 0, -0.14], 'none', { buckleOrGreenstick: 'plastic' }),
      'peds-fa-complete': sub(0.0, [-0.16, 0.08, 0.06], [0, 0, -0.22], 'im-nail', {
        fractureStyle: 'oblique',
        companionFracture: {
          meshMatch: 'ulna',
          fracturePlaneY: -0.1,
          fractureAngleZ: -0.2,
          displacement: [-0.12, 0.06, 0.04],
          rotation: [0, 0, -0.18],
        },
      }),
      'peds-fa-monteggia': sub(0.45, [-0.12, 0.1, 0.36], [0.24, 0, 0.1], 'plate-screws', {
        primaryIntactDislocation: true,
        primaryPivotY: -1.35,
        dislocationLabel: 'Radial Head Disloc.',
        companionFracture: {
          meshMatch: 'ulna',
          fracturePlaneY: 0.38,
          fractureAngleZ: 0.22,
          displacement: [0.06, 0.06, 0.24],
          rotation: [0.2, 0, 0.14],
        },
      }),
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
      {
        label: 'Dorsal angulation (FOOSH)',
        shortLabel: 'Dorsal Tilt',
        origin: [-0.24, -1.08, 0.12],
        direction: [0, 0.2, -0.7],
        kind: 'pull',
        attachTo: 'distal',
      },
    ],
    labels: [
      { id: 'physis', text: 'Distal Radial Physis', position: [-0.56, -1.02, 0.28], tone: 'physis' },
    ],
    subtypes: {
      'peds-dr-torus': sub(-0.88, [0, 0, -0.02], [-0.04, 0, 0], 'none', {
        buckleOrGreenstick: 'torus',
        deformingForces: [
          {
            label: 'Axial buckle load',
            shortLabel: 'Axial Load',
            origin: [-0.24, -1.26, 0.3],
            direction: [0, 0.7, -0.14],
            kind: 'impact',
            attachTo: 'world',
          },
        ],
      }),
      'peds-dr-greenstick': sub(-0.88, [0.05, 0, -0.08], [-0.22, 0, -0.06], 'none', { buckleOrGreenstick: 'greenstick' }),
      'peds-dr-complete': sub(-0.92, [-0.08, 0.1, -0.22], [-0.34, 0, -0.12], 'k-wires', { fractureStyle: 'oblique' }),
      'peds-dr-sh2': sub(-1.02, [-0.1, 0.06, -0.2], [-0.26, 0, -0.08], 'none', { physisInvolvement: 'sh2', fractureAngleZ: 0.22 }),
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
      {
        label: 'Iliopsoas & abductors (flex/abduct prox)',
        shortLabel: 'Iliopsoas / Abd.',
        origin: [-0.24, 0.52, 0.14],
        direction: [-0.46, 0.44, 0.42],
        kind: 'pull',
        attachTo: 'proximal',
      },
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
      {
        label: 'AITFL avulsion (external rotation)',
        shortLabel: 'AITFL Avulsion',
        origin: [-0.16, -0.58, 0.32],
        direction: [-0.66, -0.06, -0.22],
        kind: 'pull',
        attachTo: 'distal',
      },
    ],
    labels: [
      { id: 'physis', text: 'Closing Distal Physis', position: [0.34, -0.58, 0.18], tone: 'physis' },
      { id: 'aitfl', text: 'Chaput Fragment', position: [-0.24, -0.68, 0.34], tone: 'fracture' },
    ],
    subtypes: {
      'peds-ta-toddler': sub(0.45, [-0.03, 0, 0.02], [0, 0, 0.04], 'none', {
        primaryMeshMatch: 'tibia',
        fractureAngleZ: 0.65,
        deformingForces: [
          {
            label: 'Torsional rotational shear',
            shortLabel: 'Torsion',
            origin: [-0.1, 0.44, 0.34],
            direction: [-0.62, 0.14, -0.24],
            kind: 'pull',
            attachTo: 'distal',
          },
        ],
      }),
      'peds-ta-cozen': sub(0.92, [0.08, 0, 0.04], [0, 0, 0.16], 'none', {
        primaryMeshMatch: 'tibia',
        buckleOrGreenstick: 'greenstick',
        deformingForces: [
          {
            label: 'Valgus bending load',
            shortLabel: 'Valgus Force',
            origin: [-0.18, 0.9, 0.18],
            direction: [0.68, -0.12, 0],
            kind: 'impact',
            attachTo: 'world',
          },
        ],
      }),
      'peds-ta-tillaux': sub(-0.58, [-0.18, 0, 0.12], [0, -0.18, 0], 'cannulated-screws', {
        primaryMeshMatch: 'tibia',
        physisInvolvement: 'sh3',
        intraArticularSplit: true,
        primaryCutOrigin: [-0.14, -0.58, 0.12],
        primaryCutNormal: [0.68, 0.68, -0.28],
      }),
      'peds-ta-triplane': sub(-0.58, [-0.24, 0.08, -0.1], [0.12, -0.22, -0.12], 'cannulated-screws', {
        primaryMeshMatch: 'tibia',
        physisInvolvement: 'sh4',
        intraArticularSplit: true,
        comminution: 1,
      }),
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
