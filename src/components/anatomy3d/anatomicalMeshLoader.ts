import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { BoneAssembly } from './boneGeometry';
import type { AnatomyMaterials } from './materials';
import {
  buildCorticalWedgeGeometry,
  deformBoneGeometry,
  splitArticularFragment,
  splitGeometryByPlane,
} from './meshSplitter';
import type { BoneArchetype, FractureStyle, RenderMode, Subtype3DProfile } from './types';

export const PILOT_REAL_ARCHETYPES: readonly BoneArchetype[] = [
  'clavicle',
  'proximal-humerus',
  'humeral-shaft',
  'distal-humerus',
  'radial-head',
  'olecranon',
  'forearm',
  'distal-radius',
  'scaphoid',
  'spine',
  'pelvic-ring',
  'acetabulum',
  'proximal-femur',
  'femoral-shaft',
  'tibial-plateau',
  'tibial-shaft',
  'ankle',
  'calcaneus',
  'physeal-long-bone',
] as const;

export const REAL_ANATOMY_ARCHETYPES: ReadonlySet<BoneArchetype> = new Set(
  PILOT_REAL_ARCHETYPES,
);

const VESSEL_LABEL_MAP: Record<string, string> = {
  artery_radial: 'Radial a.',
  artery_ulnar: 'Ulnar a.',
  artery_brachial: 'Brachial a.',
  artery_deep_brachial: 'Profunda brachii a.',
  artery_subclavian: 'Subclavian a.',
  artery_axillary: 'Axillary a.',
  artery_anterior_circumflex_humeral: 'Ant. circumflex humeral a.',
  artery_posterior_circumflex_humeral: 'Post. circumflex humeral a.',
  artery_dorsal_carpal_branch: 'Dorsal carpal br. (Radial a.)',
  artery_femoral: 'Femoral a.',
  artery_lateral_circumflex_femoral: 'Lat. circumflex femoral a.',
  artery_popliteal: 'Popliteal a.',
  artery_anterior_tibial: 'Ant. tibial a.',
  artery_posterior_tibial: 'Post. tibial a.',
  artery_dorsalis_pedis: 'Dorsalis pedis a.',
  artery_calcaneal_branches: 'Calcaneal br. (Post. tibial a.)',
  artery_abdominal_aorta: 'Abdominal aorta',
  artery_common_iliac: 'Common iliac a.',
  artery_internal_iliac: 'Internal iliac a.',
  artery_external_iliac: 'External iliac a.',
};

export function formatVesselLabel(meshName: string): string {
  const key = meshName.toLowerCase();
  if (VESSEL_LABEL_MAP[key]) return VESSEL_LABEL_MAP[key];
  const cleaned = key
    .replace(/^artery_/, '')
    .replace(/^nerve_/, '')
    .replace(/_/g, ' ');
  const titled = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  return key.startsWith('nerve_') ? `${titled} n.` : `${titled} a.`;
}

export interface LoadedArchetype {
  archetype: BoneArchetype;
  primaryGeometry: THREE.BufferGeometry;
  primaryBounds: THREE.Box3;
  companionGeometries: Array<{ name: string; geometry: THREE.BufferGeometry }>;
  arteryGeometries: Array<{ name: string; geometry: THREE.BufferGeometry }>;
  nerveGeometries: Array<{ name: string; geometry: THREE.BufferGeometry }>;
}

export interface RealAnatomyBuildResult {
  assembly: BoneAssembly;
  arteryMeshes: THREE.Mesh[];
  nerveMeshes: THREE.Mesh[];
}

const loader = new GLTFLoader();
const archetypeCache = new Map<BoneArchetype, Promise<LoadedArchetype | null>>();

function resolveModelUrl(archetype: BoneArchetype): string {
  const base = (import.meta.env.BASE_URL || './').replace(/\/$/, '');
  return `${base}/models/anatomy/${archetype}.glb`;
}

export function loadAnatomicalArchetype(
  archetype: BoneArchetype,
): Promise<LoadedArchetype | null> {
  if (!REAL_ANATOMY_ARCHETYPES.has(archetype)) {
    return Promise.resolve(null);
  }
  const existing = archetypeCache.get(archetype);
  if (existing) return existing;

  const url = resolveModelUrl(archetype);
  const promise = new Promise<LoadedArchetype | null>((resolve) => {
    loader.load(
      url,
      (gltf) => {
        let primaryGeometry: THREE.BufferGeometry | null = null;
        const companionGeometries: Array<{ name: string; geometry: THREE.BufferGeometry }> = [];
        const arteryGeometries: Array<{ name: string; geometry: THREE.BufferGeometry }> = [];
        const nerveGeometries: Array<{ name: string; geometry: THREE.BufferGeometry }> = [];

        gltf.scene.traverse((obj) => {
          if (!(obj instanceof THREE.Mesh) || !obj.geometry) return;
          const name = (obj.name || '').toLowerCase();
          const cloned = obj.geometry.clone();
          cloned.computeBoundingBox();

          if (name.startsWith('bone_primary')) {
            primaryGeometry = cloned;
          } else if (name.startsWith('bone_companion')) {
            companionGeometries.push({ name: obj.name, geometry: cloned });
          } else if (name.startsWith('artery_')) {
            arteryGeometries.push({ name: obj.name, geometry: cloned });
          } else if (name.startsWith('nerve_')) {
            nerveGeometries.push({ name: obj.name, geometry: cloned });
          } else {
            cloned.dispose();
          }
        });

        if (!primaryGeometry) {
          resolve(null);
          return;
        }

        const primaryGeo = primaryGeometry as THREE.BufferGeometry;
        primaryGeo.computeBoundingBox();
        const primaryBounds = primaryGeo.boundingBox
          ? primaryGeo.boundingBox.clone()
          : new THREE.Box3(new THREE.Vector3(-1, -1.5, -1), new THREE.Vector3(1, 1.5, 1));

        resolve({
          archetype,
          primaryGeometry: primaryGeo,
          primaryBounds,
          companionGeometries,
          arteryGeometries,
          nerveGeometries,
        });
      },
      undefined,
      () => {
        // Network or parse failure: drop from cache so future retries can recover,
        // and resolve null to fall back seamlessly to procedural geometry.
        archetypeCache.delete(archetype);
        resolve(null);
      },
    );
  });

  archetypeCache.set(archetype, promise);
  return promise;
}

/**
 * Builds a crisp hairline ribbon along the jagged cortical fracture cut segments
 * oriented orthogonal to the fracture plane normal so it reads cleanly under
 * Bone, Cutaway, and X-ray views without looking like a thick synthetic band.
 */
function buildCutRimGeometry(
  cutSegments: Float32Array,
  halfWidth = 0.01,
  angleZ = 0,
): THREE.BufferGeometry | null {
  if (cutSegments.length < 6) return null;
  const positions: number[] = [];
  const normals: number[] = [];

  const nx = -Math.sin(angleZ) * halfWidth;
  const ny = Math.cos(angleZ) * halfWidth;

  for (let i = 0; i < cutSegments.length; i += 6) {
    const x1 = cutSegments[i];
    const y1 = cutSegments[i + 1];
    const z1 = cutSegments[i + 2];
    const x2 = cutSegments[i + 3];
    const y2 = cutSegments[i + 4];
    const z2 = cutSegments[i + 5];

    positions.push(
      x1 - nx, y1 - ny, z1,
      x2 - nx, y2 - ny, z2,
      x2 + nx, y2 + ny, z2,
      x1 - nx, y1 - ny, z1,
      x2 + nx, y2 + ny, z2,
      x1 + nx, y1 + ny, z1,
    );
    for (let k = 0; k < 6; k++) {
      normals.push(0, 0, 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.computeVertexNormals();
  return geo;
}

function resolveJaggedness(profile: Subtype3DProfile, boneDiameter: number): number {
  if (typeof profile.jaggedness === 'number') return profile.jaggedness;
  const style: FractureStyle =
    profile.fractureStyle ??
    (Math.abs(profile.fractureAngleZ ?? 0) > 0.55
      ? 'oblique'
      : (profile.comminution ?? 0) >= 2
        ? 'butterfly'
        : 'transverse');

  const baseByStyle: Record<FractureStyle, number> = {
    transverse: 0.032,
    oblique: 0.04,
    spiral: 0.056,
    butterfly: 0.048,
    impacted: 0.022,
  };
  // Scale modestly with local bone cross-section so small bones (scaphoid) stay crisp
  const scale = Math.max(0.55, Math.min(1.25, boneDiameter / 0.52));
  return baseByStyle[style] * scale;
}

function hashSeed(archetype: string, planeY: number, angleZ: number): number {
  let h = 17;
  for (let i = 0; i < archetype.length; i++) {
    h = (h * 31 + archetype.charCodeAt(i)) % 997;
  }
  return (h % 37) * 0.27 + Math.abs(planeY) * 2.1 + Math.abs(angleZ) * 1.3;
}

function translateGeo(geo: THREE.BufferGeometry, offset: THREE.Vector3): void {
  geo.translate(-offset.x, -offset.y, -offset.z);
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
}

export function buildRealBoneAssembly(
  loaded: LoadedArchetype,
  archetype: BoneArchetype,
  profile: Subtype3DProfile,
  isPediatric: boolean,
  materials: AnatomyMaterials,
): RealAnatomyBuildResult {
  const root = new THREE.Group();
  root.name = `real-archetype-${archetype}`;

  const proximalGroup = new THREE.Group();
  const distalGroup = new THREE.Group();
  const companionGroup = new THREE.Group();
  const comminutionGroup = new THREE.Group();
  root.add(proximalGroup, distalGroup, companionGroup, comminutionGroup);

  const corticalMeshes: THREE.Mesh[] = [];
  const intactCompanionMeshes: THREE.Mesh[] = [];
  const cutawayCoreMeshes: THREE.Mesh[] = [];
  const fractureEdgeMeshes: THREE.Mesh[] = [];
  const fractureCapMeshes: THREE.Mesh[] = [];
  const physisMeshes: THREE.Mesh[] = [];
  const cartilageMeshes: THREE.Mesh[] = [];

  const boundsSize = new THREE.Vector3();
  const boundsCenter = new THREE.Vector3();
  loaded.primaryBounds.getSize(boundsSize);
  loaded.primaryBounds.getCenter(boundsCenter);

  const minY = loaded.primaryBounds.min.y;
  const maxY = loaded.primaryBounds.max.y;
  const spanY = Math.max(0.2, maxY - minY);
  const minX = loaded.primaryBounds.min.x;
  const maxX = loaded.primaryBounds.max.x;
  const spanX = Math.max(0.2, maxX - minX);

  const angleZ = profile.fractureAngleZ ?? 0;
  const isNearVerticalCut = Math.abs(Math.sin(angleZ)) > 0.72;

  // Clamp plane inside primary bone bounds with tight 8% margin so true distal/metaphyseal
  // fractures (Colles, Weber A, supracondylar) sit right next to the joint line
  const effectivePlaneY = isNearVerticalCut
    ? Math.max(minY, Math.min(maxY, profile.fracturePlaneY))
    : Math.max(
        minY + spanY * 0.08,
        Math.min(maxY - spanY * 0.08, profile.fracturePlaneY),
      );

  const effectivePlaneX =
    profile.fracturePlaneX !== undefined
      ? Math.max(
          minX + spanX * 0.1,
          Math.min(maxX - spanX * 0.1, profile.fracturePlaneX),
        )
      : boundsCenter.x;

  const boneDiameter = Math.min(boundsSize.x, boundsSize.z);
  const jaggedness = resolveJaggedness(profile, boneDiameter);
  const seed = hashSeed(archetype, effectivePlaneY, angleZ);

  let distalPivot: THREE.Vector3 | undefined;
  let articularSplitGroup: THREE.Group | undefined;
  let articularSplitPivot: THREE.Vector3 | undefined;
  let articularSplitOffset: [number, number, number] | undefined;
  let articularSplitRotation: [number, number, number] | undefined;
  let cutCenter = new THREE.Vector3(effectivePlaneX, effectivePlaneY, boundsCenter.z);

  const buckleMode = profile.buckleOrGreenstick;

  if (buckleMode && buckleMode !== 'none') {
    // Authentic pediatric torus (buckle), greenstick hinge, or plastic bowing deformation
    const bendDir = (profile.rotation[2] ?? 0) <= 0 ? 1 : -1;
    const deformed = deformBoneGeometry(
      loaded.primaryGeometry,
      buckleMode,
      effectivePlaneY,
      bendDir,
    );
    const mesh = new THREE.Mesh(deformed, materials.cortical);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    proximalGroup.add(mesh);
    corticalMeshes.push(mesh);

    const core = new THREE.Mesh(deformed.clone(), materials.trabecular);
    core.scale.set(0.84, 0.96, 0.84);
    core.visible = false;
    proximalGroup.add(core);
    cutawayCoreMeshes.push(core);

    // Subtle localized cortical buckle/crack rim line (partial on greenstick, circumferential on torus)
    if (buckleMode !== 'plastic') {
      const probe = splitGeometryByPlane(deformed, effectivePlaneY, angleZ, {
        planeX: effectivePlaneX,
        jaggedness: 0.015,
        seed,
        buildCaps: false,
      });
      cutCenter = probe.cutCenter.clone();
      let segs = probe.cutSegments;
      if (buckleMode === 'greenstick' && segs.length >= 6) {
        // Only show cortical break on the tension side (one half of cortex)
        const tensionSegs: number[] = [];
        for (let i = 0; i < segs.length; i += 6) {
          const midX = (segs[i] + segs[i + 3]) * 0.5;
          if ((midX - cutCenter.x) * bendDir >= -0.01) {
            tensionSegs.push(
              segs[i], segs[i + 1], segs[i + 2],
              segs[i + 3], segs[i + 4], segs[i + 5],
            );
          }
        }
        segs = new Float32Array(tensionSegs);
      }
      const rimGeo = buildCutRimGeometry(segs, 0.011, angleZ);
      if (rimGeo) {
        const rim = new THREE.Mesh(rimGeo, materials.fractureEdge);
        proximalGroup.add(rim);
        fractureEdgeMeshes.push(rim);
      }
      probe.proximal.dispose();
      probe.distal.dispose();
      probe.proximalCap.dispose();
      probe.distalCap.dispose();
    }
  } else {
    // Full cortical fracture with jagged break plane + solid cancellous cross-section end-caps
    const split = splitGeometryByPlane(loaded.primaryGeometry, effectivePlaneY, angleZ, {
      planeX: effectivePlaneX,
      jaggedness,
      jaggedFreq: profile.fractureStyle === 'spiral' ? 0.85 : 1.15,
      seed,
      buildCaps: true,
    });
    cutCenter = split.cutCenter.clone();
    distalPivot = cutCenter.clone();
    distalGroup.position.copy(distalPivot);

    // Determine whether intra-articular split belongs to proximal or distal fragment
    // (smaller Y-span fragment is the periarticular/condylar end: e.g. tibial plateau = prox, distal radius = dist)
    let proxGeo = split.proximal;
    let distGeo = split.distal;
    const proxCapGeo = split.proximalCap;
    const distCapGeo = split.distalCap;

    if (
      profile.intraArticularSplit &&
      proxGeo.getAttribute('position').count > 0 &&
      distGeo.getAttribute('position').count > 0
    ) {
      const proxBox = proxGeo.boundingBox ?? new THREE.Box3();
      const distBox = distGeo.boundingBox ?? new THREE.Box3();
      const proxSpanY = proxBox.max.y - proxBox.min.y;
      const distSpanY = distBox.max.y - distBox.min.y;
      const splitProximalEnd = proxSpanY <= distSpanY;

      const targetGeo = splitProximalEnd ? proxGeo : distGeo;
      const targetCenter = new THREE.Vector3();
      (targetGeo.boundingBox ?? new THREE.Box3()).getCenter(targetCenter);

      const artSplit = splitArticularFragment(
        targetGeo,
        targetCenter,
        Math.max(0.018, jaggedness * 0.72),
        seed + 4.1,
      );

      if (
        artSplit.proximal.getAttribute('position').count > 0 &&
        artSplit.distal.getAttribute('position').count > 0
      ) {
        targetGeo.dispose();
        if (splitProximalEnd) {
          proxGeo = artSplit.proximal;
        } else {
          distGeo = artSplit.proximal;
        }

        // Mount the separated articular condyle/fragment so it steps off dynamically
        articularSplitPivot = targetCenter.clone();
        articularSplitGroup = new THREE.Group();
        articularSplitGroup.position.copy(articularSplitPivot);
        // Attach to distalGroup if distal end split, or root if proximal end (e.g. tibial plateau) split
        if (splitProximalEnd) {
          root.add(articularSplitGroup);
          articularSplitOffset = [
            profile.displacement[0] * 0.45 || -0.1,
            -Math.max(0.06, Math.abs(profile.displacement[1]) * 0.55),
            profile.displacement[2] * 0.35,
          ];
          articularSplitRotation = [0.05, 0, profile.rotation[2] * 0.45 || 0.12];
        } else {
          // Offset relative to distalGroup's local space (which is already pivoted at distalPivot)
          articularSplitPivot = targetCenter.clone().sub(distalPivot);
          articularSplitGroup.position.copy(articularSplitPivot);
          distalGroup.add(articularSplitGroup);
          articularSplitOffset = [0.09, -0.05, 0.04];
          articularSplitRotation = [0.06, 0.05, -0.12];
        }

        translateGeo(artSplit.distal, targetCenter);
        const splitMesh = new THREE.Mesh(artSplit.distal, materials.cortical);
        splitMesh.castShadow = true;
        splitMesh.receiveShadow = true;
        articularSplitGroup.add(splitMesh);
        corticalMeshes.push(splitMesh);

        if (artSplit.distalCap.getAttribute('position').count > 0) {
          translateGeo(artSplit.distalCap, targetCenter);
          const splitCap = new THREE.Mesh(artSplit.distalCap, materials.fractureCore);
          articularSplitGroup.add(splitCap);
          fractureCapMeshes.push(splitCap);
        } else {
          artSplit.distalCap.dispose();
        }

        // Exposed sagittal split face on the main articular half
        if (artSplit.proximalCap.getAttribute('position').count > 0) {
          const hostGroup = splitProximalEnd ? proximalGroup : distalGroup;
          if (!splitProximalEnd) translateGeo(artSplit.proximalCap, distalPivot);
          const mainSplitCap = new THREE.Mesh(artSplit.proximalCap, materials.fractureCore);
          hostGroup.add(mainSplitCap);
          fractureCapMeshes.push(mainSplitCap);
        } else {
          artSplit.proximalCap.dispose();
        }

        const artRim = buildCutRimGeometry(artSplit.cutSegments, 0.008, Math.PI / 2 - 0.14);
        if (artRim) {
          const hostGroup = splitProximalEnd ? proximalGroup : distalGroup;
          const rimA = new THREE.Mesh(artRim, materials.fractureEdge);
          if (!splitProximalEnd) translateGeo(artRim, distalPivot);
          hostGroup.add(rimA);
          fractureEdgeMeshes.push(rimA);
        }
      } else {
        artSplit.proximal.dispose();
        artSplit.distal.dispose();
        artSplit.proximalCap.dispose();
        artSplit.distalCap.dispose();
      }
    }

    // Proximal fragment + solid cancellous end-cap
    if (proxGeo.getAttribute('position').count > 0) {
      const proxMesh = new THREE.Mesh(proxGeo, materials.cortical);
      proxMesh.castShadow = true;
      proxMesh.receiveShadow = true;
      proximalGroup.add(proxMesh);
      corticalMeshes.push(proxMesh);

      const proxCore = new THREE.Mesh(proxGeo.clone(), materials.trabecular);
      proxCore.scale.set(0.84, 0.96, 0.84);
      proxCore.visible = false;
      proximalGroup.add(proxCore);
      cutawayCoreMeshes.push(proxCore);
    } else {
      proxGeo.dispose();
    }

    if (proxCapGeo.getAttribute('position').count > 0) {
      const proxCapMesh = new THREE.Mesh(proxCapGeo, materials.fractureCore);
      proximalGroup.add(proxCapMesh);
      fractureCapMeshes.push(proxCapMesh);
    } else {
      proxCapGeo.dispose();
    }

    // Distal fragment (translated into cutCenter pivot space so rotation hinges at the break!)
    if (distGeo.getAttribute('position').count > 0) {
      translateGeo(distGeo, distalPivot);
      const distMesh = new THREE.Mesh(distGeo, materials.cortical);
      distMesh.castShadow = true;
      distMesh.receiveShadow = true;
      distalGroup.add(distMesh);
      corticalMeshes.push(distMesh);

      const distCore = new THREE.Mesh(distGeo.clone(), materials.trabecular);
      distCore.scale.set(0.84, 0.96, 0.84);
      distCore.visible = false;
      distalGroup.add(distCore);
      cutawayCoreMeshes.push(distCore);
    } else {
      distGeo.dispose();
    }

    if (distCapGeo.getAttribute('position').count > 0) {
      translateGeo(distCapGeo, distalPivot);
      const distCapMesh = new THREE.Mesh(distCapGeo, materials.fractureCore);
      distalGroup.add(distCapMesh);
      fractureCapMeshes.push(distCapMesh);
    } else {
      distCapGeo.dispose();
    }

    // Crisp jagged cortical fracture seam on both sides of the cut
    const rimGeo = buildCutRimGeometry(split.cutSegments, 0.009, angleZ);
    if (rimGeo) {
      const proxRim = new THREE.Mesh(rimGeo, materials.fractureEdge);
      const distRimGeo = rimGeo.clone();
      translateGeo(distRimGeo, distalPivot);
      const distRim = new THREE.Mesh(distRimGeo, materials.fractureEdge);
      proximalGroup.add(proxRim);
      distalGroup.add(distRim);
      fractureEdgeMeshes.push(proxRim, distRim);
    }
  }

  // Companion articulating / adjacent bones (with optional real secondary bone fracture!)
  let companionDisplacedGroup: THREE.Group | undefined;
  let companionPivot: THREE.Vector3 | undefined;
  let companionDisplacement: [number, number, number] | undefined;
  let companionRotation: [number, number, number] | undefined;

  const compFx = profile.companionFracture;
  for (const comp of loaded.companionGeometries) {
    const matchesFx =
      compFx &&
      !companionDisplacedGroup &&
      comp.name.toLowerCase().includes(compFx.meshMatch.toLowerCase());

    if (matchesFx && compFx) {
      const compBox = comp.geometry.boundingBox ?? new THREE.Box3();
      const compCenter = new THREE.Vector3();
      compBox.getCenter(compCenter);
      const compSplit = splitGeometryByPlane(
        comp.geometry,
        compFx.fracturePlaneY,
        compFx.fractureAngleZ ?? 0,
        {
          planeX: compFx.fracturePlaneX ?? compCenter.x,
          jaggedness: 0.024,
          seed: seed + 7.3,
          buildCaps: true,
        },
      );

      if (
        compSplit.proximal.getAttribute('position').count > 0 &&
        compSplit.distal.getAttribute('position').count > 0
      ) {
        const compProx = new THREE.Mesh(compSplit.proximal, materials.cortical);
        compProx.name = comp.name;
        compProx.castShadow = true;
        compProx.receiveShadow = true;
        companionGroup.add(compProx);
        corticalMeshes.push(compProx);

        if (compSplit.proximalCap.getAttribute('position').count > 0) {
          const capP = new THREE.Mesh(compSplit.proximalCap, materials.fractureCore);
          companionGroup.add(capP);
          fractureCapMeshes.push(capP);
        } else {
          compSplit.proximalCap.dispose();
        }

        companionPivot = compSplit.cutCenter.clone();
        companionDisplacement = compFx.displacement;
        companionRotation = compFx.rotation;
        companionDisplacedGroup = new THREE.Group();
        companionDisplacedGroup.position.copy(companionPivot);
        root.add(companionDisplacedGroup);

        translateGeo(compSplit.distal, companionPivot);
        const compDist = new THREE.Mesh(compSplit.distal, materials.cortical);
        compDist.castShadow = true;
        compDist.receiveShadow = true;
        companionDisplacedGroup.add(compDist);
        corticalMeshes.push(compDist);

        if (compSplit.distalCap.getAttribute('position').count > 0) {
          translateGeo(compSplit.distalCap, companionPivot);
          const capD = new THREE.Mesh(compSplit.distalCap, materials.fractureCore);
          companionDisplacedGroup.add(capD);
          fractureCapMeshes.push(capD);
        } else {
          compSplit.distalCap.dispose();
        }

        const cRim = buildCutRimGeometry(compSplit.cutSegments, 0.008, compFx.fractureAngleZ ?? 0);
        if (cRim) {
          const cRimProx = new THREE.Mesh(cRim, materials.fractureEdge);
          const cRimDistGeo = cRim.clone();
          translateGeo(cRimDistGeo, companionPivot);
          const cRimDist = new THREE.Mesh(cRimDistGeo, materials.fractureEdge);
          companionGroup.add(cRimProx);
          companionDisplacedGroup.add(cRimDist);
          fractureEdgeMeshes.push(cRimProx, cRimDist);
        }
        continue;
      } else {
        compSplit.proximal.dispose();
        compSplit.distal.dispose();
        compSplit.proximalCap.dispose();
        compSplit.distalCap.dispose();
      }
    }

    // Non-fractured companion bone -> translucent ghost silhouette outline so fractured bone(s) stand out
    const mesh = new THREE.Mesh(comp.geometry.clone(), materials.intactGhost);
    mesh.name = comp.name;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.renderOrder = 2;
    companionGroup.add(mesh);
    intactCompanionMeshes.push(mesh);
  }

  // Comminution butterfly / cortical wedge shards tucked close to the fracture zone
  const shardCount = profile.comminution ?? 0;
  const shardOrbit = Math.max(0.11, Math.min(0.24, boneDiameter * 0.42));
  for (let i = 0; i < shardCount; i++) {
    const angle = (i / Math.max(1, shardCount)) * Math.PI * 2 + 0.65;
    const shardRadius = Math.max(0.055, Math.min(0.105, boneDiameter * 0.2));
    const shardGeo = buildCorticalWedgeGeometry(shardRadius, seed + i * 1.9);
    const shard = new THREE.Mesh(shardGeo, materials.cortical);
    shard.position.set(
      cutCenter.x + Math.cos(angle) * shardOrbit,
      cutCenter.y + (i % 2 === 0 ? 0.035 : -0.035),
      cutCenter.z + Math.sin(angle) * shardOrbit * 0.85,
    );
    shard.rotation.set(angle * 0.4, angle, angleZ * 0.5 + (i % 2 === 0 ? 0.25 : -0.25));
    shard.castShadow = true;
    comminutionGroup.add(shard);
    corticalMeshes.push(shard);
  }

  // Pediatric open physis band (procedural overlay aligned to primary bone)
  if (isPediatric || (profile.physisInvolvement && profile.physisInvolvement !== 'none')) {
    const physisY = Math.max(minY + spanY * 0.14, Math.min(maxY - spanY * 0.14, effectivePlaneY));
    const physisRadius = Math.max(0.16, Math.min(boundsSize.x, boundsSize.z) * 0.5);
    const physis = new THREE.Mesh(
      new THREE.CylinderGeometry(physisRadius, physisRadius, 0.072, 24),
      materials.physis,
    );
    if (distalPivot) {
      physis.position.set(
        cutCenter.x - distalPivot.x,
        physisY - distalPivot.y,
        cutCenter.z - distalPivot.z,
      );
      distalGroup.add(physis);
    } else {
      physis.position.set(cutCenter.x, physisY, cutCenter.z);
      proximalGroup.add(physis);
    }
    physisMeshes.push(physis);
  }

  // Real BodyParts3D arterial meshes (wired to 68 bpm pulsation in Fracture3DScene)
  const arteryMeshes: THREE.Mesh[] = [];
  for (const art of loaded.arteryGeometries) {
    const mesh = new THREE.Mesh(art.geometry.clone(), materials.artery);
    mesh.name = art.name;
    arteryMeshes.push(mesh);
  }

  const nerveMeshes: THREE.Mesh[] = [];
  for (const nrv of loaded.nerveGeometries) {
    const mesh = new THREE.Mesh(nrv.geometry.clone(), materials.nerve);
    mesh.name = nrv.name;
    nerveMeshes.push(mesh);
  }

  const applyRenderMode = (mode: RenderMode, mats: AnatomyMaterials) => {
    for (const m of corticalMeshes) {
      m.material =
        mode === 'xray'
          ? mats.xray
          : mode === 'cutaway'
            ? mats.corticalCutaway
            : mats.cortical;
    }
    for (const m of cutawayCoreMeshes) {
      m.visible = mode === 'cutaway';
      m.material = mats.trabecular;
    }
    for (const m of fractureCapMeshes) {
      // Hide solid end-caps in X-ray mode so the radiolucent fracture line reads authentically
      m.visible = mode !== 'xray';
      m.material = mats.fractureCore;
    }
    for (const m of fractureEdgeMeshes) {
      m.material = mode === 'xray' ? mats.xrayEdge : mats.fractureEdge;
    }
    for (const m of physisMeshes) {
      m.material = mode === 'xray' ? mats.xrayEdge : mats.physis;
    }
    for (const m of cartilageMeshes) {
      m.material = mode === 'xray' ? mats.xray : mats.cartilage;
    }
    for (const m of intactCompanionMeshes) {
      m.material = mats.intactGhost;
    }
  };

  return {
    assembly: {
      root,
      proximalGroup,
      distalGroup,
      distalPivot,
      articularSplitGroup,
      articularSplitPivot,
      articularSplitOffset,
      articularSplitRotation,
      companionDisplacedGroup,
      companionPivot,
      companionDisplacement,
      companionRotation,
      companionGroup,
      comminutionGroup,
      fractureEdgeMeshes,
      corticalMeshes,
      intactCompanionMeshes,
      cutawayCoreMeshes,
      physisMeshes,
      cartilageMeshes,
      applyRenderMode,
    },
    arteryMeshes,
    nerveMeshes,
  };
}
