import * as THREE from 'three';
import type { AnatomyMaterials } from './materials';
import type { BoneArchetype, RenderMode, Subtype3DProfile } from './types';

export interface DislocatedCompanionRig {
  name: string;
  group: THREE.Group;
  pivot: THREE.Vector3;
  displacement: [number, number, number];
  rotation: [number, number, number];
  jointLabel?: string;
}

export interface ExtraFragmentRig {
  group: THREE.Group;
  pivot: THREE.Vector3;
  displacement: [number, number, number];
  rotation: [number, number, number];
  normal: [number, number, number];
  label?: string;
}

export interface BoneAssembly {
  root: THREE.Group;
  proximalGroup: THREE.Group;
  /** Optional pivot point for proximalGroup when the proximal fragment itself dislocates (e.g. humeral head, hemipelvis) */
  proximalPivot?: THREE.Vector3;
  distalGroup: THREE.Group;
  /** Optional pivot point for distalGroup so angulation hinges cleanly at the fracture line */
  distalPivot?: THREE.Vector3;
  /** Unit normal of the primary 3D fracture plane (when using primaryCutOrigin/primaryCutNormal) so Gap opens perpendicular to the true 3D cut */
  primaryCutNormal?: [number, number, number];
  /** True when the primary bone stays intact and dislocates as a whole (e.g. Monteggia radial head dislocation) */
  primaryIntactDislocation?: boolean;
  /** Additional anatomical bone fragments carved out via multi-plane 3D splits */
  extraFragments?: ExtraFragmentRig[];
  /** Optional secondary intra-articular split fragment that steps off with displacement */
  articularSplitGroup?: THREE.Group;
  articularSplitPivot?: THREE.Vector3;
  articularSplitOffset?: [number, number, number];
  articularSplitRotation?: [number, number, number];
  /** Optional fractured companion bone distal fragment (e.g. medial malleolus, ulna, fibula) */
  companionDisplacedGroup?: THREE.Group;
  companionPivot?: THREE.Vector3;
  companionDisplacement?: [number, number, number];
  companionRotation?: [number, number, number];
  /** Articulating companion bones that dislocate or subluxate out of joint congruence */
  dislocatedCompanions?: DislocatedCompanionRig[];
  /** Optional live anchor object for a primary/proximal dislocation callout label */
  primaryDislocationAnchor?: THREE.Object3D;
  primaryDislocationLabel?: string;
  companionGroup: THREE.Group;
  comminutionGroup: THREE.Group;
  fractureEdgeMeshes: THREE.Mesh[];
  corticalMeshes: THREE.Mesh[];
  cutawayCoreMeshes: THREE.Mesh[];
  physisMeshes: THREE.Mesh[];
  cartilageMeshes: THREE.Mesh[];
  applyRenderMode: (mode: RenderMode, materials: AnatomyMaterials) => void;
}

function makeSegment(
  radiusTop: number,
  radiusBottom: number,
  height: number,
  radialSegments = 24,
): THREE.CylinderGeometry {
  return new THREE.CylinderGeometry(radiusTop, radiusBottom, height, radialSegments, 1);
}

function makeTrabecularCore(
  radiusTop: number,
  radiusBottom: number,
  height: number,
): THREE.CylinderGeometry {
  return new THREE.CylinderGeometry(
    radiusTop * 0.62,
    radiusBottom * 0.62,
    Math.max(0.08, height - 0.04),
    18,
    1,
  );
}

export function buildBoneAssembly(
  archetype: BoneArchetype,
  profile: Subtype3DProfile,
  isPediatric: boolean,
  materials: AnatomyMaterials,
): BoneAssembly {
  const root = new THREE.Group();
  root.name = `archetype-${archetype}`;

  const proximalGroup = new THREE.Group();
  const distalGroup = new THREE.Group();
  const companionGroup = new THREE.Group();
  const comminutionGroup = new THREE.Group();

  root.add(proximalGroup, distalGroup, companionGroup, comminutionGroup);

  const corticalMeshes: THREE.Mesh[] = [];
  const cutawayCoreMeshes: THREE.Mesh[] = [];
  const fractureEdgeMeshes: THREE.Mesh[] = [];
  const physisMeshes: THREE.Mesh[] = [];
  const cartilageMeshes: THREE.Mesh[] = [];

  const addCortical = (parent: THREE.Group, geo: THREE.BufferGeometry, pos: [number, number, number] = [0, 0, 0], rot: [number, number, number] = [0, 0, 0], scale: [number, number, number] = [1, 1, 1]) => {
    const m = new THREE.Mesh(geo, materials.cortical);
    m.position.set(...pos);
    m.rotation.set(...rot);
    m.scale.set(...scale);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    corticalMeshes.push(m);
    return m;
  };

  const addCore = (parent: THREE.Group, geo: THREE.BufferGeometry, pos: [number, number, number] = [0, 0, 0], rot: [number, number, number] = [0, 0, 0], scale: [number, number, number] = [1, 1, 1]) => {
    const m = new THREE.Mesh(geo, materials.trabecular);
    m.position.set(...pos);
    m.rotation.set(...rot);
    m.scale.set(...scale);
    m.visible = false;
    parent.add(m);
    cutawayCoreMeshes.push(m);
    return m;
  };

  const addCartilage = (parent: THREE.Group, geo: THREE.BufferGeometry, pos: [number, number, number] = [0, 0, 0], rot: [number, number, number] = [0, 0, 0], scale: [number, number, number] = [1, 1, 1]) => {
    const m = new THREE.Mesh(geo, materials.cartilage);
    m.position.set(...pos);
    m.rotation.set(...rot);
    m.scale.set(...scale);
    parent.add(m);
    cartilageMeshes.push(m);
    return m;
  };

  const addPhysis = (parent: THREE.Group, radius: number, posY: number, height = 0.085, scaleX = 1, scaleZ = 1) => {
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, height, 24),
      materials.physis,
    );
    m.position.set(0, posY, 0);
    m.scale.set(scaleX, 1, scaleZ);
    parent.add(m);
    physisMeshes.push(m);
    return m;
  };

  const addFractureCap = (
    parent: THREE.Group,
    radiusX: number,
    radiusZ: number,
    posY: number,
    angleZ = 0,
  ) => {
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(radiusX, radiusX, 0.032, 22),
      materials.fractureEdge,
    );
    cap.position.set(0, posY, 0);
    cap.rotation.z = angleZ;
    cap.scale.set(1, 1, radiusZ / Math.max(0.01, radiusX));
    parent.add(cap);
    fractureEdgeMeshes.push(cap);

    const inner = new THREE.Mesh(
      new THREE.CylinderGeometry(radiusX * 0.62, radiusX * 0.62, 0.038, 18),
      materials.trabecular,
    );
    inner.position.set(0, posY, 0);
    inner.rotation.z = angleZ;
    inner.scale.set(1, 1, radiusZ / Math.max(0.01, radiusX));
    parent.add(inner);
    cutawayCoreMeshes.push(inner);
    return cap;
  };

  const fy = profile.fracturePlaneY;
  const fAng = profile.fractureAngleZ ?? 0;

  const isIntactPrimaryDislocation = Boolean(profile.primaryIntactDislocation);
  const isIncomplete =
    profile.buckleOrGreenstick === 'torus' ||
    profile.buckleOrGreenstick === 'greenstick' ||
    profile.buckleOrGreenstick === 'plastic';

  const namedCompanions: Array<{ name: string; group: THREE.Group }> = [];
  const ensureCompanion = (name: string): THREE.Group => {
    const existing = namedCompanions.find((c) => c.name === name);
    if (existing) return existing.group;
    const g = new THREE.Group();
    g.name = `companion-${name}`;
    companionGroup.add(g);
    namedCompanions.push({ name, group: g });
    return g;
  };

  let distalPivot: THREE.Vector3 | undefined;
  let proximalPivot: THREE.Vector3 | undefined;
  let primaryDislocationAnchor: THREE.Object3D | undefined;
  const primaryDislocationLabel = profile.dislocationLabel;

  switch (archetype) {
    case 'clavicle': {
      // S-shaped horizontal clavicle split into medial (proximal) and lateral (distal)
      const curveLeft = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.85, -0.08, 0.08),
        new THREE.Vector3(-0.95, 0.06, 0.28),
        new THREE.Vector3(fy, 0.02, 0.04),
      ]);
      const curveRight = new THREE.CatmullRomCurve3([
        new THREE.Vector3(fy, 0.02, 0.04),
        new THREE.Vector3(0.95, -0.04, -0.26),
        new THREE.Vector3(1.85, 0.05, -0.14),
      ]);
      addCortical(proximalGroup, new THREE.TubeGeometry(curveLeft, 24, 0.16, 16, false));
      addCore(proximalGroup, new THREE.TubeGeometry(curveLeft, 18, 0.095, 12, false));
      addCartilage(proximalGroup, new THREE.SphereGeometry(0.22, 16, 14), [-1.9, -0.08, 0.08], [0, 0, 0], [0.85, 1.05, 0.9]);

      addCortical(distalGroup, new THREE.TubeGeometry(curveRight, 24, 0.15, 16, false));
      addCore(distalGroup, new THREE.TubeGeometry(curveRight, 18, 0.09, 12, false));
      addCartilage(distalGroup, new THREE.SphereGeometry(0.23, 16, 14), [1.9, 0.05, -0.14], [0, 0, 0], [1.2, 0.72, 1.05]);

      const capP = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.035, 18), materials.fractureEdge);
      capP.position.set(fy, 0.02, 0.04);
      capP.rotation.z = Math.PI / 2 + fAng;
      proximalGroup.add(capP);
      fractureEdgeMeshes.push(capP);

      const capD = capP.clone();
      distalGroup.add(capD);
      fractureEdgeMeshes.push(capD);

      // Subtle acromion/sternum companion cues
      addCortical(companionGroup, new THREE.BoxGeometry(0.5, 0.95, 0.2), [-2.18, -0.28, 0.08]);
      addCortical(companionGroup, new THREE.BoxGeometry(0.42, 0.18, 0.52), [2.16, 0.02, -0.2]);
      break;
    }

    case 'proximal-humerus': {
      // Humeral head + greater/lesser tuberosities + surgical neck + proximal shaft
      addCortical(proximalGroup, new THREE.SphereGeometry(0.52, 24, 20), [-0.26, 0.95, 0], [0, 0, 0], [1.0, 0.96, 0.92]);
      addCartilage(proximalGroup, new THREE.SphereGeometry(0.50, 22, 18, 0, Math.PI * 1.15), [-0.34, 0.99, 0], [0, Math.PI * 0.45, 0.42]);
      addCortical(proximalGroup, new THREE.SphereGeometry(0.28, 16, 14), [0.34, 0.88, 0.04], [0, 0, 0], [0.95, 1.15, 0.85]); // greater tuberosity
      addCortical(proximalGroup, new THREE.SphereGeometry(0.18, 14, 12), [0.08, 0.78, 0.34]); // lesser tuberosity
      addCore(proximalGroup, new THREE.SphereGeometry(0.32, 16, 14), [-0.2, 0.92, 0]);
      addFractureCap(proximalGroup, 0.3, 0.28, fy, fAng);

      if (isPediatric) addPhysis(proximalGroup, 0.36, 0.62, 0.08, 1.0, 0.9);

      const shaftLen = Math.max(0.9, 1.55 + fy);
      addCortical(distalGroup, makeSegment(0.26, 0.22, shaftLen), [0.08, fy - shaftLen / 2, 0]);
      addCore(distalGroup, makeTrabecularCore(0.26, 0.22, shaftLen), [0.08, fy - shaftLen / 2, 0]);
      addFractureCap(distalGroup, 0.27, 0.26, fy, fAng);
      break;
    }

    case 'humeral-shaft':
    case 'femoral-shaft':
    case 'tibial-shaft':
    case 'physeal-long-bone': {
      const isFemur = archetype === 'femoral-shaft';
      const isTibia = archetype === 'tibial-shaft';
      const isPhysis = archetype === 'physeal-long-bone' || isPediatric;
      const rTop = isFemur ? 0.29 : isTibia ? 0.26 : 0.24;
      const rMid = isFemur ? 0.26 : isTibia ? 0.22 : 0.21;
      const totalTop = 1.45;
      const totalBot = -1.45;
      const pLen = Math.max(0.45, totalTop - fy);
      const dLen = Math.max(0.45, fy - totalBot);

      if (isIntactPrimaryDislocation) {
        // Keep primary bone intact inside distalGroup so it dislocates as a whole
        const totalLen = totalTop - totalBot;
        addCortical(distalGroup, makeSegment(rTop, rTop * 0.95, totalLen), [0, 0, 0]);
        addCore(distalGroup, makeTrabecularCore(rTop, rTop * 0.95, totalLen), [0, 0, 0]);
        addCortical(distalGroup, makeSegment(rTop * 1.48, rTop, 0.42), [0, totalTop + 0.14, 0], [0, 0, 0], [1.18, 1, 0.94]);
        addCartilage(distalGroup, new THREE.SphereGeometry(rTop * 1.25, 20, 16), [0, totalTop + 0.36, 0], [0, 0, 0], [1.22, 0.52, 0.9]);
        addCortical(distalGroup, makeSegment(rTop * 0.95, rTop * 1.55, 0.42), [0, totalBot - 0.14, 0], [0, 0, 0], [1.25, 1, 0.92]);
      } else if (isIncomplete) {
        // Keep greenstick / plastic / torus shaft connected in proximalGroup (no detached split)
        const totalLen = totalTop - totalBot;
        const bend = profile.buckleOrGreenstick === 'plastic' ? 0.08 : profile.buckleOrGreenstick === 'greenstick' ? 0.1 : 0;
        const shaftGroup = new THREE.Group();
        shaftGroup.rotation.z = bend * 0.35;
        proximalGroup.add(shaftGroup);
        addCortical(shaftGroup, makeSegment(rTop, rTop * 0.95, totalLen), [0, 0, 0]);
        addCore(shaftGroup, makeTrabecularCore(rTop, rTop * 0.95, totalLen), [0, 0, 0]);
        addCortical(shaftGroup, makeSegment(rTop * 1.48, rTop, 0.42), [0, totalTop + 0.14, 0], [0, 0, 0], [1.18, 1, 0.94]);
        addCartilage(shaftGroup, new THREE.SphereGeometry(rTop * 1.25, 20, 16), [0, totalTop + 0.36, 0], [0, 0, 0], [1.22, 0.52, 0.9]);
        addCortical(shaftGroup, makeSegment(rTop * 0.95, rTop * 1.55, 0.42), [0, totalBot - 0.14, 0], [0, 0, 0], [1.25, 1, 0.92]);
        addCartilage(shaftGroup, new THREE.SphereGeometry(rTop * 0.95, 18, 14), [-0.22, totalBot - 0.36, 0], [0, 0, 0], [0.95, 0.65, 1.0]);
        addCartilage(shaftGroup, new THREE.SphereGeometry(rTop * 0.95, 18, 14), [0.22, totalBot - 0.36, 0], [0, 0, 0], [0.95, 0.65, 1.0]);

        if (profile.buckleOrGreenstick === 'torus') {
          const torus = new THREE.Mesh(
            new THREE.TorusGeometry(rMid * 1.18, 0.085, 12, 24),
            materials.cortical,
          );
          torus.rotation.x = Math.PI / 2;
          torus.position.y = fy;
          shaftGroup.add(torus);
          corticalMeshes.push(torus);
        } else if (profile.buckleOrGreenstick === 'greenstick') {
          // Single-cortex tension-side fracture notch
          const notch = new THREE.Mesh(
            new THREE.BoxGeometry(rMid * 1.05, 0.055, rMid * 0.95),
            materials.fractureEdge,
          );
          notch.position.set(rMid * 0.52, fy, 0);
          notch.rotation.z = fAng || 0.15;
          shaftGroup.add(notch);
          fractureEdgeMeshes.push(notch);
        }
      } else {
        // Proximal shaft + metaphysis flare
        addCortical(proximalGroup, makeSegment(rTop, rMid, pLen), [0, fy + pLen / 2, 0]);
        addCore(proximalGroup, makeTrabecularCore(rTop, rMid, pLen), [0, fy + pLen / 2, 0]);
        addCortical(proximalGroup, makeSegment(rTop * 1.48, rTop, 0.42), [0, totalTop + 0.14, 0], [0, 0, 0], [1.18, 1, 0.94]);
        addCartilage(proximalGroup, new THREE.SphereGeometry(rTop * 1.25, 20, 16), [0, totalTop + 0.36, 0], [0, 0, 0], [1.22, 0.52, 0.9]);

        // Distal shaft + condylar flare
        addCortical(distalGroup, makeSegment(rMid, rTop * 0.95, dLen), [0, fy - dLen / 2, 0]);
        addCore(distalGroup, makeTrabecularCore(rMid, rTop * 0.95, dLen), [0, fy - dLen / 2, 0]);
        addCortical(distalGroup, makeSegment(rTop * 0.95, rTop * 1.55, 0.42), [0, totalBot - 0.14, 0], [0, 0, 0], [1.25, 1, 0.92]);
        addCartilage(distalGroup, new THREE.SphereGeometry(rTop * 0.95, 18, 14), [-0.22, totalBot - 0.36, 0], [0, 0, 0], [0.95, 0.65, 1.0]);
        addCartilage(distalGroup, new THREE.SphereGeometry(rTop * 0.95, 18, 14), [0.22, totalBot - 0.36, 0], [0, 0, 0], [0.95, 0.65, 1.0]);

        addFractureCap(proximalGroup, rMid * 1.02, rMid * 0.96, fy, fAng);
        addFractureCap(distalGroup, rMid * 1.02, rMid * 0.96, fy, fAng);
      }

      if (isPhysis) {
        const physisY = archetype === 'physeal-long-bone' ? fy : -1.05;
        addPhysis(
          isIncomplete ? proximalGroup : distalGroup,
          rTop * 1.18,
          physisY,
          0.095,
          1.12,
          0.95,
        );
      }

      // Tibial companion fibula
      if (isTibia) {
        const fibComp = ensureCompanion('fibula');
        addCortical(fibComp, makeSegment(0.085, 0.075, 2.85, 16), [0.54, -0.08, -0.08]);
        addCortical(fibComp, new THREE.SphereGeometry(0.14, 14, 12), [0.54, 1.32, -0.08]);
        addCortical(fibComp, new THREE.SphereGeometry(0.13, 14, 12), [0.54, -1.48, -0.08]);
      }
      break;
    }

    case 'distal-humerus': {
      // Distal humeral shaft + medial/lateral columns + trochlea & capitellum
      const pLen = 1.45 - fy;
      addCortical(proximalGroup, makeSegment(0.24, 0.34, Math.max(0.55, pLen)), [0, fy + Math.max(0.55, pLen) / 2, 0], [0, 0, 0], [1.22, 1, 0.78]);
      addCore(proximalGroup, makeTrabecularCore(0.24, 0.34, Math.max(0.55, pLen)), [0, fy + Math.max(0.55, pLen) / 2, 0], [0, 0, 0], [1.22, 1, 0.78]);
      addFractureCap(proximalGroup, 0.42, 0.24, fy, fAng);

      // Distal condyles & articular spool
      addCortical(distalGroup, new THREE.BoxGeometry(1.18, 0.48, 0.34), [0, fy - 0.26, 0]);
      addCore(distalGroup, new THREE.BoxGeometry(0.84, 0.28, 0.22), [0, fy - 0.26, 0]);
      // Trochlea (medial)
      addCartilage(distalGroup, new THREE.CylinderGeometry(0.22, 0.22, 0.46, 18), [-0.26, fy - 0.56, 0.08], [0, 0, Math.PI / 2]);
      // Capitellum (lateral)
      addCartilage(distalGroup, new THREE.SphereGeometry(0.22, 18, 16), [0.28, fy - 0.56, 0.1]);
      // Medial & lateral epicondyles
      addCortical(distalGroup, new THREE.SphereGeometry(0.16, 12, 12), [-0.64, fy - 0.3, 0]);
      addCortical(distalGroup, new THREE.SphereGeometry(0.13, 12, 12), [0.6, fy - 0.34, 0]);
      addFractureCap(distalGroup, 0.44, 0.24, fy, fAng);

      if (isPediatric) addPhysis(distalGroup, 0.44, fy - 0.38, 0.075, 1.2, 0.65);

      if (profile.intraArticularSplit) {
        const splitLine = new THREE.Mesh(
          new THREE.BoxGeometry(0.045, 0.65, 0.38),
          materials.fractureEdge,
        );
        splitLine.position.set(0.02, fy - 0.34, 0);
        distalGroup.add(splitLine);
        fractureEdgeMeshes.push(splitLine);
      }

      // Faint proximal ulna/radius silhouette for elbow joint context
      addCortical(ensureCompanion('ulna'), makeSegment(0.18, 0.14, 0.85, 14), [-0.24, fy - 1.12, -0.02]);
      addCortical(ensureCompanion('radius'), makeSegment(0.15, 0.12, 0.78, 14), [0.28, fy - 1.1, 0.04]);
      break;
    }

    case 'radial-head': {
      // Proximal radius head + neck + shaft
      addCortical(proximalGroup, new THREE.CylinderGeometry(0.38, 0.34, 0.26, 24), [0, 0.72, 0]);
      addCartilage(proximalGroup, new THREE.CylinderGeometry(0.35, 0.35, 0.08, 22), [0, 0.86, 0]);
      addCore(proximalGroup, new THREE.CylinderGeometry(0.24, 0.22, 0.18, 18), [0, 0.72, 0]);
      addFractureCap(proximalGroup, 0.32, 0.32, fy, fAng);

      addCortical(distalGroup, makeSegment(0.21, 0.24, 1.45), [0, fy - 0.75, 0]);
      addCore(distalGroup, makeTrabecularCore(0.21, 0.24, 1.45), [0, fy - 0.75, 0]);
      addFractureCap(distalGroup, 0.22, 0.22, fy, fAng);

      // Capitellum above & proximal ulna beside
      addCartilage(companionGroup, new THREE.SphereGeometry(0.38, 20, 16), [0, 1.28, 0]);
      addCortical(ensureCompanion('ulna'), makeSegment(0.22, 0.18, 2.05, 16), [-0.72, -0.05, -0.1]);
      break;
    }

    case 'olecranon': {
      // Proximal olecranon tip + trochlear notch + ulnar shaft
      addCortical(proximalGroup, new THREE.BoxGeometry(0.46, 0.62, 0.44), [0, fy + 0.32, -0.08]);
      addCore(proximalGroup, new THREE.BoxGeometry(0.28, 0.42, 0.28), [0, fy + 0.32, -0.08]);
      addCartilage(proximalGroup, new THREE.CylinderGeometry(0.2, 0.2, 0.44, 16, 1, false, 0, Math.PI), [0, fy + 0.2, 0.16], [0, 0, Math.PI / 2]);
      addFractureCap(proximalGroup, 0.25, 0.23, fy, fAng);

      addCortical(distalGroup, makeSegment(0.23, 0.16, 1.75), [0, fy - 0.88, -0.04]);
      addCore(distalGroup, makeTrabecularCore(0.23, 0.16, 1.75), [0, fy - 0.88, -0.04]);
      addFractureCap(distalGroup, 0.23, 0.21, fy, fAng);

      // Distal humerus trochlea resting in notch
      addCartilage(companionGroup, new THREE.CylinderGeometry(0.34, 0.34, 0.56, 20), [0, fy + 0.08, 0.46], [0, 0, Math.PI / 2]);
      break;
    }

    case 'forearm': {
      // Paired radius (lateral, +X) & ulna (medial, -X)
      const pLen = 1.4 - fy;
      const dLen = fy + 1.4;
      if (isIntactPrimaryDislocation) {
        // Keep intact radius in distalGroup so it dislocates as a whole (e.g. Monteggia)
        addCortical(distalGroup, makeSegment(0.15, 0.24, 2.8), [0.37, 0, 0.02]);
        addCore(distalGroup, makeTrabecularCore(0.15, 0.24, 2.8), [0.37, 0, 0.02]);
        const ulnaComp = ensureCompanion('ulna');
        addCortical(ulnaComp, makeSegment(0.2, 0.12, 2.8), [-0.34, 0, -0.02]);
        addCore(ulnaComp, makeTrabecularCore(0.2, 0.12, 2.8), [-0.34, 0, -0.02]);
      } else if (isIncomplete) {
        // Keep greenstick / plastic / torus forearm shafts connected in proximalGroup
        const bend = profile.buckleOrGreenstick === 'plastic' ? 0.08 : profile.buckleOrGreenstick === 'greenstick' ? 0.1 : 0;
        const forearmGroup = new THREE.Group();
        forearmGroup.rotation.z = bend * 0.35;
        proximalGroup.add(forearmGroup);
        addCortical(forearmGroup, makeSegment(0.15, 0.24, 2.8), [0.37, 0, 0.02]);
        addCore(forearmGroup, makeTrabecularCore(0.15, 0.24, 2.8), [0.37, 0, 0.02]);
        addCortical(forearmGroup, makeSegment(0.2, 0.12, 2.8), [-0.34, 0, -0.02]);
        addCore(forearmGroup, makeTrabecularCore(0.2, 0.12, 2.8), [-0.34, 0, -0.02]);
        if (profile.buckleOrGreenstick === 'torus') {
          const t1 = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 10, 20), materials.cortical);
          t1.rotation.x = Math.PI / 2;
          t1.position.set(0.36, fy, 0.02);
          forearmGroup.add(t1);
          corticalMeshes.push(t1);
        } else if (profile.buckleOrGreenstick === 'greenstick') {
          const notch = new THREE.Mesh(
            new THREE.BoxGeometry(0.2, 0.05, 0.18),
            materials.fractureEdge,
          );
          notch.position.set(0.46, fy, 0.02);
          notch.rotation.z = fAng || 0.15;
          forearmGroup.add(notch);
          fractureEdgeMeshes.push(notch);
        }
      } else {
        // Radius
        addCortical(proximalGroup, makeSegment(0.15, 0.16, Math.max(0.45, pLen)), [0.36, fy + pLen / 2, 0.02]);
        addCore(proximalGroup, makeTrabecularCore(0.15, 0.16, Math.max(0.45, pLen)), [0.36, fy + pLen / 2, 0.02]);
        addCortical(distalGroup, makeSegment(0.16, 0.24, Math.max(0.45, dLen)), [0.38, fy - dLen / 2, 0.02]);
        addCore(distalGroup, makeTrabecularCore(0.16, 0.24, Math.max(0.45, dLen)), [0.38, fy - dLen / 2, 0.02]);
        // Ulna
        addCortical(proximalGroup, makeSegment(0.2, 0.16, Math.max(0.45, pLen)), [-0.34, fy + pLen / 2, -0.02]);
        addCore(proximalGroup, makeTrabecularCore(0.2, 0.16, Math.max(0.45, pLen)), [-0.34, fy + pLen / 2, -0.02]);
        addCortical(distalGroup, makeSegment(0.15, 0.12, Math.max(0.45, dLen)), [-0.34, fy - dLen / 2, -0.02]);
        addCore(distalGroup, makeTrabecularCore(0.15, 0.12, Math.max(0.45, dLen)), [-0.34, fy - dLen / 2, -0.02]);

        addFractureCap(proximalGroup, 0.17, 0.16, fy, fAng).position.x = 0.36;
        addFractureCap(distalGroup, 0.17, 0.16, fy, fAng).position.x = 0.38;
      }

      if (isPediatric && !isIntactPrimaryDislocation) {
        const physisTarget = isIncomplete ? proximalGroup : distalGroup;
        addPhysis(physisTarget, 0.24, -1.12, 0.075, 1.05, 0.85).position.x = 0.38;
        addPhysis(physisTarget, 0.14, -1.15, 0.075, 1.0, 0.9).position.x = -0.34;
      }
      break;
    }

    case 'distal-radius': {
      // Distal radial shaft flaring to broad metaphysis + carpal row + distal ulna
      const pLen = 1.4 - fy;
      addCortical(proximalGroup, makeSegment(0.22, 0.3, Math.max(0.6, pLen)), [0.1, fy + Math.max(0.6, pLen) / 2, 0], [0, 0, 0], [1.15, 1, 0.78]);
      addCore(proximalGroup, makeTrabecularCore(0.22, 0.3, Math.max(0.6, pLen)), [0.1, fy + Math.max(0.6, pLen) / 2, 0], [0, 0, 0], [1.15, 1, 0.78]);
      addFractureCap(proximalGroup, 0.34, 0.24, fy, fAng);

      // Distal articular fragment
      addCortical(distalGroup, makeSegment(0.33, 0.44, 0.62), [0.12, fy - 0.32, 0], [0, 0, 0], [1.22, 1, 0.82]);
      addCore(distalGroup, makeTrabecularCore(0.33, 0.44, 0.62), [0.12, fy - 0.32, 0], [0, 0, 0], [1.22, 1, 0.82]);
      addCartilage(distalGroup, new THREE.CylinderGeometry(0.45, 0.42, 0.1, 22), [0.12, fy - 0.64, 0], [0, 0, 0], [1.2, 1, 0.78]);
      addFractureCap(distalGroup, 0.36, 0.25, fy, fAng);

      if (isPediatric) addPhysis(distalGroup, 0.41, fy - 0.22, 0.08, 1.2, 0.82);

      // Companion distal ulna + subtle carpal row
      const drUlna = ensureCompanion('ulna');
      addCortical(drUlna, makeSegment(0.14, 0.15, 1.95, 16), [-0.62, 0.35, -0.02]);
      addCortical(drUlna, new THREE.SphereGeometry(0.18, 14, 12), [-0.62, -0.62, -0.02]);
      addCartilage(ensureCompanion('scaphoid'), new THREE.SphereGeometry(0.17, 14, 12), [0.32, fy - 0.96, 0], [0, 0, 0], [1.05, 0.82, 0.85]);
      addCartilage(ensureCompanion('lunate'), new THREE.SphereGeometry(0.17, 14, 12), [0.02, fy - 0.98, 0], [0, 0, 0], [1.05, 0.82, 0.85]);
      addCartilage(companionGroup, new THREE.SphereGeometry(0.17, 14, 12), [-0.28, fy - 0.96, 0], [0, 0, 0], [1.05, 0.82, 0.85]);
      break;
    }

    case 'scaphoid': {
      // Peanut-shaped scaphoid (proximal pole, waist, distal pole/tuberosity)
      addCortical(proximalGroup, new THREE.SphereGeometry(0.44, 22, 18), [-0.36, 0.36, 0], [0, 0, -0.5], [1.15, 0.92, 0.88]);
      addCore(proximalGroup, new THREE.SphereGeometry(0.28, 16, 14), [-0.36, 0.36, 0], [0, 0, -0.5]);
      addCartilage(proximalGroup, new THREE.SphereGeometry(0.41, 18, 16), [-0.42, 0.42, 0], [0, 0, -0.5], [1.1, 0.88, 0.86]);

      addCortical(distalGroup, new THREE.SphereGeometry(0.46, 22, 18), [0.36, -0.34, 0.04], [0, 0, -0.5], [1.22, 0.9, 0.92]);
      addCore(distalGroup, new THREE.SphereGeometry(0.29, 16, 14), [0.36, -0.34, 0.04], [0, 0, -0.5]);
      addCortical(distalGroup, new THREE.SphereGeometry(0.22, 14, 12), [0.58, -0.58, 0.22]); // tuberosity

      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 20), materials.fractureEdge);
      cap.position.set(fy * 0.4, fy * 0.35, 0.02);
      cap.rotation.z = 0.78 + fAng;
      proximalGroup.add(cap);
      fractureEdgeMeshes.push(cap);
      break;
    }

    case 'spine': {
      // 3-vertebra motion segment (superior, fractured index, inferior)
      addCortical(companionGroup, new THREE.CylinderGeometry(0.56, 0.56, 0.54, 24), [0, 0.92, 0], [0, 0, 0], [1.15, 1, 0.9]);
      addCartilage(companionGroup, new THREE.CylinderGeometry(0.54, 0.54, 0.14, 22), [0, 0.58, 0], [0, 0, 0], [1.12, 1, 0.88]);

      addCortical(proximalGroup, new THREE.CylinderGeometry(0.58, 0.56, 0.32, 24), [0, 0.22, 0], [0, 0, 0], [1.16, 1, 0.92]);
      addCore(proximalGroup, new THREE.CylinderGeometry(0.38, 0.38, 0.24, 18), [0, 0.22, 0], [0, 0, 0], [1.16, 1, 0.92]);
      // Posterior elements (spinous process + lamina)
      addCortical(proximalGroup, new THREE.BoxGeometry(0.22, 0.38, 0.75), [0, 0.2, -0.78]);

      addCortical(distalGroup, new THREE.CylinderGeometry(0.56, 0.58, 0.32, 24), [0, -0.18, 0], [0, 0, 0], [1.16, 1, 0.92]);
      addCore(distalGroup, new THREE.CylinderGeometry(0.38, 0.38, 0.24, 18), [0, -0.18, 0], [0, 0, 0], [1.16, 1, 0.92]);
      addFractureCap(proximalGroup, 0.56, 0.48, 0.04, fAng);

      addCartilage(companionGroup, new THREE.CylinderGeometry(0.54, 0.54, 0.14, 22), [0, -0.54, 0], [0, 0, 0], [1.12, 1, 0.88]);
      addCortical(companionGroup, new THREE.CylinderGeometry(0.58, 0.58, 0.54, 24), [0, -0.88, 0], [0, 0, 0], [1.15, 1, 0.9]);
      break;
    }

    case 'pelvic-ring':
    case 'acetabulum': {
      // Stylized true pelvic ring: left/right iliac wings, superior/inferior pubic rami, sacrum
      // Left hemipelvis (proximal / intact)
      addCortical(proximalGroup, new THREE.TorusGeometry(0.92, 0.18, 16, 36, Math.PI * 1.05), [0, 0, 0], [Math.PI * 0.12, 0, Math.PI * 0.48], [1.15, 0.88, 0.7]);
      addCortical(proximalGroup, new THREE.BoxGeometry(0.45, 0.95, 0.2), [-1.18, 0.52, -0.12], [0, 0.35, 0.38]);
      // Sacrum
      addCortical(companionGroup, new THREE.CylinderGeometry(0.42, 0.22, 0.92, 12), [0, 0.42, -0.45], [0.22, 0, 0], [1.15, 1, 0.68]);

      // Right hemipelvis (distal / injured side)
      addCortical(distalGroup, new THREE.TorusGeometry(0.92, 0.18, 16, 36, Math.PI * 0.95), [0, 0, 0], [Math.PI * 0.12, 0, -Math.PI * 0.48], [1.15, 0.88, 0.7]);
      addCortical(distalGroup, new THREE.BoxGeometry(0.45, 0.95, 0.2), [1.18, 0.52, -0.12], [0, -0.35, -0.38]);

      // Acetabular socket & femoral head cue
      addCartilage(distalGroup, new THREE.SphereGeometry(0.32, 18, 14), [0.95, -0.18, 0.08]);
      if (archetype === 'acetabulum') {
        addCartilage(companionGroup, new THREE.SphereGeometry(0.3, 18, 16), [1.15, -0.22, 0.12]);
      }

      const ringFx = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.45, 0.42), materials.fractureEdge);
      ringFx.position.set(archetype === 'acetabulum' ? 0.94 : 0.02, archetype === 'acetabulum' ? -0.14 : -0.78, 0.1);
      distalGroup.add(ringFx);
      fractureEdgeMeshes.push(ringFx);
      break;
    }

    case 'proximal-femur': {
      // Femoral head + neck + greater/lesser trochanter + proximal shaft
      addCortical(proximalGroup, new THREE.SphereGeometry(0.48, 24, 20), [-0.92, 0.88, 0]);
      addCartilage(proximalGroup, new THREE.SphereGeometry(0.46, 22, 18), [-0.94, 0.9, 0]);
      addCore(proximalGroup, new THREE.SphereGeometry(0.3, 16, 14), [-0.92, 0.88, 0]);
      // Neck
      addCortical(proximalGroup, new THREE.CylinderGeometry(0.24, 0.27, 0.92, 20), [-0.45, 0.48, 0], [0, 0, 0.84]);
      addCore(proximalGroup, new THREE.CylinderGeometry(0.15, 0.17, 0.85, 14), [-0.45, 0.48, 0], [0, 0, 0.84]);

      // Greater trochanter + shaft (distalGroup)
      addCortical(distalGroup, new THREE.SphereGeometry(0.34, 18, 14), [0.36, 0.44, -0.02], [0, 0, 0], [0.95, 1.25, 0.9]);
      addCortical(distalGroup, new THREE.SphereGeometry(0.17, 14, 12), [-0.08, -0.22, -0.16]); // lesser trochanter
      addCortical(distalGroup, makeSegment(0.31, 0.27, 1.75), [0.16, -0.68, 0]);
      addCore(distalGroup, makeTrabecularCore(0.31, 0.27, 1.75), [0.16, -0.68, 0]);

      const neckCap = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.04, 20), materials.fractureEdge);
      neckCap.position.set(fy > 0.25 ? -0.35 : 0.02, fy > 0.25 ? 0.42 : 0.08, 0);
      neckCap.rotation.z = fAng || (fy > 0.25 ? 0.85 : -0.65);
      proximalGroup.add(neckCap);
      fractureEdgeMeshes.push(neckCap);
      break;
    }

    case 'tibial-plateau': {
      // Broad proximal tibial plateau (medial & lateral condyles) + shaft
      addCortical(proximalGroup, new THREE.CylinderGeometry(0.68, 0.34, 0.68, 26), [0, fy + 0.34, 0], [0, 0, 0], [1.22, 1, 0.86]);
      addCore(proximalGroup, makeTrabecularCore(0.62, 0.3, 0.64), [0, fy + 0.34, 0], [0, 0, 0], [1.18, 1, 0.82]);
      addCartilage(proximalGroup, new THREE.CylinderGeometry(0.64, 0.64, 0.1, 24), [0, fy + 0.7, 0], [0, 0, 0], [1.2, 1, 0.84]);
      addFractureCap(proximalGroup, 0.42, 0.32, fy, fAng);

      if (profile.intraArticularSplit) {
        const split = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.82, 0.68), materials.fractureEdge);
        split.position.set(0.24, fy + 0.35, 0);
        split.rotation.z = 0.2;
        proximalGroup.add(split);
        fractureEdgeMeshes.push(split);
      }

      addCortical(distalGroup, makeSegment(0.29, 0.23, 1.65), [0, fy - 0.82, 0]);
      addCore(distalGroup, makeTrabecularCore(0.29, 0.23, 1.65), [0, fy - 0.82, 0]);
      addFractureCap(distalGroup, 0.3, 0.26, fy, fAng);

      // Fibular head companion
      addCortical(companionGroup, makeSegment(0.1, 0.085, 2.0, 14), [0.82, -0.35, -0.14]);
      addCortical(companionGroup, new THREE.SphereGeometry(0.16, 14, 12), [0.82, 0.62, -0.14]);
      break;
    }

    case 'ankle': {
      // Distal tibia plafond + medial malleolus + fibula lateral malleolus + talus dome
      addCortical(proximalGroup, makeSegment(0.24, 0.38, 1.55), [-0.14, 0.82, 0], [0, 0, 0], [1.1, 1, 0.92]);
      addCore(proximalGroup, makeTrabecularCore(0.24, 0.38, 1.55), [-0.14, 0.82, 0], [0, 0, 0], [1.1, 1, 0.92]);
      // Medial malleolus
      addCortical(proximalGroup, new THREE.BoxGeometry(0.24, 0.42, 0.36), [-0.56, -0.05, 0]);
      addCartilage(proximalGroup, new THREE.BoxGeometry(0.76, 0.1, 0.56), [-0.12, 0.02, 0]);

      // Lateral fibula (distalGroup moves with Weber displacement)
      addCortical(distalGroup, makeSegment(0.12, 0.16, 1.78, 16), [0.58, 0.62, -0.06]);
      addCore(distalGroup, makeTrabecularCore(0.12, 0.16, 1.78), [0.58, 0.62, -0.06]);
      addCortical(distalGroup, new THREE.SphereGeometry(0.18, 14, 12), [0.58, -0.26, -0.06], [0, 0, 0], [0.82, 1.35, 1.0]);

      const fibFx = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 16), materials.fractureEdge);
      fibFx.position.set(0.58, fy, -0.06);
      fibFx.rotation.z = fAng || 0.55;
      distalGroup.add(fibFx);
      fractureEdgeMeshes.push(fibFx);

      if (isPediatric) {
        addPhysis(proximalGroup, 0.38, 0.28, 0.08, 1.15, 0.9);
      }

      // Talus dome
      const talusComp = ensureCompanion('talus');
      addCartilage(talusComp, new THREE.BoxGeometry(0.68, 0.42, 0.58), [0.0, -0.28, 0]);
      addCortical(ensureCompanion('calcaneus'), new THREE.BoxGeometry(0.78, 0.32, 0.72), [0.0, -0.62, 0.08]);
      break;
    }

    case 'calcaneus': {
      // Horizontal calcaneal body + posterior tuberosity + subtalar facet
      addCortical(proximalGroup, new THREE.BoxGeometry(1.15, 0.68, 0.68), [-0.52, -0.08, 0]);
      addCore(proximalGroup, new THREE.BoxGeometry(0.78, 0.44, 0.44), [-0.52, -0.08, 0]);
      addCartilage(proximalGroup, new THREE.CylinderGeometry(0.32, 0.32, 0.62, 18), [-0.15, 0.28, 0], [Math.PI / 2, 0, 0]);

      addCortical(distalGroup, new THREE.BoxGeometry(1.02, 0.66, 0.64), [0.58, -0.04, 0]);
      addCore(distalGroup, new THREE.BoxGeometry(0.68, 0.42, 0.42), [0.58, -0.04, 0]);

      const fx = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.76, 0.72), materials.fractureEdge);
      fx.position.set(0.06, -0.06, 0);
      fx.rotation.z = fAng || -0.35;
      distalGroup.add(fx);
      fractureEdgeMeshes.push(fx);

      // Talus resting above
      addCartilage(ensureCompanion('talus'), new THREE.BoxGeometry(0.74, 0.38, 0.62), [-0.12, 0.58, 0]);
      break;
    }
  }

  // Optional comminution / butterfly fragments
  const commCount = Math.min(5, Math.max(0, profile.comminution ?? 0));
  for (let i = 0; i < commCount; i += 1) {
    const frag = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.11 + (i % 2) * 0.045, 0),
      materials.cortical,
    );
    const angle = (i / Math.max(1, commCount)) * Math.PI * 2;
    frag.position.set(
      Math.cos(angle) * 0.28,
      fy + ((i % 3) - 1) * 0.14,
      Math.sin(angle) * 0.24,
    );
    frag.scale.set(1.3, 0.65, 0.9);
    comminutionGroup.add(frag);
    corticalMeshes.push(frag);
  }

  // Set up intact primary dislocation pivot so Fracture3DScene translates/rotates the whole bone
  if (isIntactPrimaryDislocation && distalGroup.children.length > 0) {
    const box = new THREE.Box3().setFromObject(distalGroup);
    distalPivot = new THREE.Vector3();
    box.getCenter(distalPivot);
    for (const child of distalGroup.children) {
      child.position.sub(distalPivot);
    }
    distalGroup.position.copy(distalPivot);
    if (primaryDislocationLabel) {
      primaryDislocationAnchor = new THREE.Object3D();
      primaryDislocationAnchor.position.set(0, (box.max.y - box.min.y) * 0.45, 0);
      distalGroup.add(primaryDislocationAnchor);
    }
  }

  // Set up proximalPivot so Fracture3DScene can apply proximalDisplacement/proximalRotation
  if (
    (profile.proximalDisplacement || profile.proximalRotation) &&
    proximalGroup.children.length > 0
  ) {
    const box = new THREE.Box3().setFromObject(proximalGroup);
    proximalPivot = new THREE.Vector3();
    box.getCenter(proximalPivot);
    for (const child of proximalGroup.children) {
      child.position.sub(proximalPivot);
    }
    proximalGroup.position.copy(proximalPivot);
    if (primaryDislocationLabel && !primaryDislocationAnchor) {
      primaryDislocationAnchor = new THREE.Object3D();
      primaryDislocationAnchor.position.set(0, (box.max.y - box.min.y) * 0.45, 0);
      proximalGroup.add(primaryDislocationAnchor);
    }
  }

  // Build dislocatedCompanions rigs so companion dislocations animate in procedural fallback
  const dislocatedCompanions: DislocatedCompanionRig[] = [];
  if (profile.jointDislocations && profile.jointDislocations.length > 0) {
    for (const spec of profile.jointDislocations) {
      const needle = spec.meshMatch.toLowerCase();
      const matched = namedCompanions.find((c) =>
        c.name.toLowerCase().includes(needle),
      );
      if (!matched || matched.group.children.length === 0) continue;
      const box = new THREE.Box3().setFromObject(matched.group);
      const pivot = new THREE.Vector3();
      box.getCenter(pivot);
      if (spec.pivotY !== undefined) pivot.y = spec.pivotY;
      matched.group.position.set(0, 0, 0);
      for (const child of matched.group.children) {
        child.position.sub(pivot);
      }
      matched.group.position.copy(pivot);
      dislocatedCompanions.push({
        name: matched.name,
        group: matched.group,
        pivot,
        displacement: spec.displacement,
        rotation: spec.rotation ?? [0, 0, 0],
        jointLabel: spec.jointLabel,
      });
    }
  }

  const applyRenderMode = (mode: RenderMode, mats: AnatomyMaterials) => {
    for (const m of corticalMeshes) {
      if (mode === 'anatomical') m.material = mats.cortical;
      else if (mode === 'cutaway') m.material = mats.corticalCutaway;
      else m.material = mats.xray;
    }
    for (const m of cartilageMeshes) {
      if (mode === 'anatomical') m.material = mats.cartilage;
      else if (mode === 'cutaway') m.material = mats.corticalCutaway;
      else m.material = mats.xray;
    }
    for (const m of cutawayCoreMeshes) {
      m.visible = mode === 'cutaway';
      m.material = mats.trabecular;
    }
    for (const m of fractureEdgeMeshes) {
      m.material = mode === 'xray' ? mats.xrayEdge : mats.fractureEdge;
    }
    for (const m of physisMeshes) {
      m.material = mode === 'xray' ? mats.xrayEdge : mats.physis;
    }
  };

  return {
    root,
    proximalGroup,
    proximalPivot,
    distalGroup,
    distalPivot,
    primaryIntactDislocation: isIntactPrimaryDislocation || undefined,
    primaryDislocationAnchor,
    primaryDislocationLabel,
    dislocatedCompanions: dislocatedCompanions.length > 0 ? dislocatedCompanions : undefined,
    companionGroup,
    comminutionGroup,
    fractureEdgeMeshes,
    corticalMeshes,
    cutawayCoreMeshes,
    physisMeshes,
    cartilageMeshes,
    applyRenderMode,
  };
}
