import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { BoneAssembly, DislocatedCompanionRig, ExtraFragmentRig } from './boneGeometry';
import type { AnatomyMaterials } from './materials';
import {
  buildCorticalWedgeGeometry,
  deformBoneGeometry,
  deformVertebraWedge,
  splitArticularFragment,
  splitGeometryByPlane,
  splitGeometryByPlane3D,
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
function buildCutRimGeometry3D(
  cutSegments: Float32Array,
  halfWidth = 0.01,
  normal: [number, number, number] = [0, 1, 0],
): THREE.BufferGeometry | null {
  if (cutSegments.length < 6) return null;
  const positions: number[] = [];
  const normals: number[] = [];

  const nLen = Math.hypot(normal[0], normal[1], normal[2]) || 1;
  const nx = (normal[0] / nLen) * halfWidth;
  const ny = (normal[1] / nLen) * halfWidth;
  const nz = (normal[2] / nLen) * halfWidth;

  for (let i = 0; i < cutSegments.length; i += 6) {
    const x1 = cutSegments[i];
    const y1 = cutSegments[i + 1];
    const z1 = cutSegments[i + 2];
    const x2 = cutSegments[i + 3];
    const y2 = cutSegments[i + 4];
    const z2 = cutSegments[i + 5];

    positions.push(
      x1 - nx, y1 - ny, z1 - nz,
      x2 - nx, y2 - ny, z2 - nz,
      x2 + nx, y2 + ny, z2 + nz,
      x1 - nx, y1 - ny, z1 - nz,
      x2 + nx, y2 + ny, z2 + nz,
      x1 + nx, y1 + ny, z1 + nz,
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

function buildCutRimGeometry(
  cutSegments: Float32Array,
  halfWidth = 0.01,
  angleZ = 0,
): THREE.BufferGeometry | null {
  return buildCutRimGeometry3D(cutSegments, halfWidth, [-Math.sin(angleZ), Math.cos(angleZ), 0]);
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
  const cutawayCoreMeshes: THREE.Mesh[] = [];
  const fractureEdgeMeshes: THREE.Mesh[] = [];
  const fractureCapMeshes: THREE.Mesh[] = [];
  const physisMeshes: THREE.Mesh[] = [];
  const cartilageMeshes: THREE.Mesh[] = [];

  let primaryGeo = loaded.primaryGeometry;
  let primaryBounds = loaded.primaryBounds;
  let companionGeos = loaded.companionGeometries;
  if (profile.primaryMeshMatch) {
    const needle = profile.primaryMeshMatch.toLowerCase();
    const matchIdx = loaded.companionGeometries.findIndex((c) =>
      c.name.toLowerCase().includes(needle),
    );
    if (matchIdx >= 0) {
      const matched = loaded.companionGeometries[matchIdx];
      primaryGeo = matched.geometry;
      matched.geometry.computeBoundingBox();
      primaryBounds = matched.geometry.boundingBox
        ? matched.geometry.boundingBox.clone()
        : loaded.primaryBounds;
      companionGeos = [
        { name: `bone_primary_${archetype}`, geometry: loaded.primaryGeometry },
        ...loaded.companionGeometries.filter((_, i) => i !== matchIdx),
      ];
    }
  }

  const boundsSize = new THREE.Vector3();
  const boundsCenter = new THREE.Vector3();
  primaryBounds.getSize(boundsSize);
  primaryBounds.getCenter(boundsCenter);

  const minY = primaryBounds.min.y;
  const maxY = primaryBounds.max.y;
  const spanY = Math.max(0.2, maxY - minY);
  const minX = primaryBounds.min.x;
  const maxX = primaryBounds.max.x;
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

  let proximalPivot: THREE.Vector3 | undefined;
  let distalPivot: THREE.Vector3 | undefined;
  let primaryCutNormal: [number, number, number] | undefined;
  let primaryDislocationAnchor: THREE.Object3D | undefined;
  const extraFragments: ExtraFragmentRig[] = [];
  let articularSplitGroup: THREE.Group | undefined;
  let articularSplitPivot: THREE.Vector3 | undefined;
  let articularSplitOffset: [number, number, number] | undefined;
  let articularSplitRotation: [number, number, number] | undefined;
  let cutCenter = new THREE.Vector3(effectivePlaneX, effectivePlaneY, boundsCenter.z);

  const buckleMode = profile.buckleOrGreenstick;

  if (profile.primaryIntactDislocation) {
    // Keep primary bone 100% intact and dislocate it as a whole (e.g. Monteggia intact radial head dislocation)
    const intactGeo = primaryGeo.clone();
    distalPivot = new THREE.Vector3(
      boundsCenter.x,
      profile.primaryPivotY ?? boundsCenter.y,
      boundsCenter.z,
    );
    distalGroup.position.copy(distalPivot);
    translateGeo(intactGeo, distalPivot);

    const mesh = new THREE.Mesh(intactGeo, materials.cortical);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    distalGroup.add(mesh);
    corticalMeshes.push(mesh);

    const core = new THREE.Mesh(intactGeo.clone(), materials.trabecular);
    core.scale.set(0.84, 0.96, 0.84);
    core.visible = false;
    distalGroup.add(core);
    cutawayCoreMeshes.push(core);

    if (profile.dislocationLabel) {
      // Anchor label at the dislocating joint end opposite the pivot
      const anchorY =
        profile.primaryPivotY !== undefined && profile.primaryPivotY < boundsCenter.y
          ? maxY - 0.14
          : minY + 0.14;
      primaryDislocationAnchor = new THREE.Object3D();
      primaryDislocationAnchor.position.set(
        boundsCenter.x - distalPivot.x,
        anchorY - distalPivot.y,
        boundsCenter.z - distalPivot.z,
      );
      distalGroup.add(primaryDislocationAnchor);
    }
  } else if (buckleMode && buckleMode !== 'none') {
    // Authentic pediatric torus (buckle), greenstick hinge, or plastic bowing deformation
    const bendDir = (profile.rotation[2] ?? 0) <= 0 ? 1 : -1;
    const deformed = deformBoneGeometry(
      primaryGeo,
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
  } else if (profile.wedgeCompression && profile.wedgeCompression > 0) {
    // Authentic anterior vertebral body wedge compression (AO A1) without detaching posterior wall
    const wedged = deformVertebraWedge(primaryGeo, profile.wedgeCompression);
    const mesh = new THREE.Mesh(wedged, materials.cortical);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    proximalGroup.add(mesh);
    corticalMeshes.push(mesh);

    const core = new THREE.Mesh(wedged.clone(), materials.trabecular);
    core.scale.set(0.84, 0.94, 0.84);
    core.visible = false;
    proximalGroup.add(core);
    cutawayCoreMeshes.push(core);

    // Localized anterior cortical impaction crack line across the wedged anterior body (z > 0.12)
    const wedgeProbe = splitGeometryByPlane3D(
      wedged,
      [boundsCenter.x, boundsCenter.y + spanY * 0.24, boundsCenter.z + 0.3],
      [0, 0.94, -0.34],
      { jaggedness: 0.018, seed, buildCaps: false },
    );
    cutCenter = wedgeProbe.cutCenter.clone();
    const antSegs: number[] = [];
    for (let i = 0; i < wedgeProbe.cutSegments.length; i += 6) {
      const midZ = (wedgeProbe.cutSegments[i + 2] + wedgeProbe.cutSegments[i + 5]) * 0.5;
      if (midZ > 0.12) {
        antSegs.push(
          wedgeProbe.cutSegments[i], wedgeProbe.cutSegments[i + 1], wedgeProbe.cutSegments[i + 2],
          wedgeProbe.cutSegments[i + 3], wedgeProbe.cutSegments[i + 4], wedgeProbe.cutSegments[i + 5],
        );
      }
    }
    const antRim = buildCutRimGeometry3D(new Float32Array(antSegs), 0.011, [0, 0.94, -0.34]);
    if (antRim) {
      const rim = new THREE.Mesh(antRim, materials.fractureEdge);
      proximalGroup.add(rim);
      fractureEdgeMeshes.push(rim);
    }
    wedgeProbe.proximal.dispose();
    wedgeProbe.distal.dispose();
    wedgeProbe.proximalCap.dispose();
    wedgeProbe.distalCap.dispose();
  } else {
    // Full cortical fracture with jagged 3D break plane + solid cancellous cross-section end-caps
    const use3DPlane = Boolean(profile.primaryCutOrigin && profile.primaryCutNormal);
    let splitNormal: [number, number, number] = [-Math.sin(angleZ), Math.cos(angleZ), 0];
    if (use3DPlane && profile.primaryCutNormal) {
      const nLen = Math.hypot(...profile.primaryCutNormal) || 1;
      splitNormal = [
        profile.primaryCutNormal[0] / nLen,
        profile.primaryCutNormal[1] / nLen,
        profile.primaryCutNormal[2] / nLen,
      ];
      primaryCutNormal = splitNormal;
    }

    const split = use3DPlane
      ? splitGeometryByPlane3D(primaryGeo, profile.primaryCutOrigin!, splitNormal, {
          jaggedness,
          jaggedFreq: profile.fractureStyle === 'spiral' ? 0.85 : 1.15,
          seed,
          buildCaps: true,
        })
      : splitGeometryByPlane(primaryGeo, effectivePlaneY, angleZ, {
          planeX: effectivePlaneX,
          jaggedness,
          jaggedFreq: profile.fractureStyle === 'spiral' ? 0.85 : 1.15,
          seed,
          buildCaps: true,
        });

    cutCenter = split.cutCenter.clone();
    distalPivot = cutCenter.clone();
    distalGroup.position.copy(distalPivot);

    let proxGeo = split.proximal;
    let distGeo = split.distal;
    let proxCapGeo = split.proximalCap;
    let distCapGeo = split.distalCap;
    const extraProxCaps: THREE.BufferGeometry[] = [];
    const extraDistCaps: THREE.BufferGeometry[] = [];
    const extraProxRims: THREE.BufferGeometry[] = [];
    const extraDistRims: THREE.BufferGeometry[] = [];

    // Multi-fragment 3D anatomical carving (e.g., Greater/Lesser Tuberosity, Lesser Trochanter,
    // Retropulsed Burst corner, Calcaneus posterior facet, Acetabulum both-column/T-stem, Tibial plateau)
    if (profile.extraFragments && profile.extraFragments.length > 0) {
      for (let fi = 0; fi < profile.extraFragments.length; fi++) {
        const spec = profile.extraFragments[fi];
        const target = spec.from === 'proximal' ? proxGeo : distGeo;
        if (target.getAttribute('position').count === 0) continue;

        const fnLen = Math.hypot(spec.normal[0], spec.normal[1], spec.normal[2]) || 1;
        const unitN: [number, number, number] = [
          spec.normal[0] / fnLen,
          spec.normal[1] / fnLen,
          spec.normal[2] / fnLen,
        ];
        const fragJag = spec.jaggedness ?? Math.max(0.015, jaggedness * 0.72);
        const sub = splitGeometryByPlane3D(target, spec.origin, unitN, {
          jaggedness: fragJag,
          jaggedFreq: 1.25,
          seed: seed + 3.1 + fi * 1.9,
          buildCaps: true,
        });

        if (
          sub.proximal.getAttribute('position').count > 0 &&
          sub.distal.getAttribute('position').count > 0
        ) {
          target.dispose();
          if (spec.from === 'proximal') {
            proxGeo = sub.distal;
            // Clip existing primary proximal cap so it never overhangs past the carved-out piece
            if (proxCapGeo.getAttribute('position').count > 0) {
              const clippedCap = splitGeometryByPlane3D(proxCapGeo, spec.origin, unitN, {
                jaggedness: fragJag,
                jaggedFreq: 1.25,
                seed: seed + 3.1 + fi * 1.9,
                buildCaps: false,
              });
              proxCapGeo.dispose();
              proxCapGeo = clippedCap.distal;
              clippedCap.proximal.dispose();
              clippedCap.proximalCap.dispose();
              clippedCap.distalCap.dispose();
            }
          } else {
            distGeo = sub.distal;
            if (distCapGeo.getAttribute('position').count > 0) {
              const clippedCap = splitGeometryByPlane3D(distCapGeo, spec.origin, unitN, {
                jaggedness: fragJag,
                jaggedFreq: 1.25,
                seed: seed + 3.1 + fi * 1.9,
                buildCaps: false,
              });
              distCapGeo.dispose();
              distCapGeo = clippedCap.distal;
              clippedCap.proximal.dispose();
              clippedCap.proximalCap.dispose();
              clippedCap.distalCap.dispose();
            }
          }

          // Parent's newly exposed cancellous cap & cortical rim
          if (sub.distalCap.getAttribute('position').count > 0) {
            (spec.from === 'proximal' ? extraProxCaps : extraDistCaps).push(sub.distalCap);
          } else {
            sub.distalCap.dispose();
          }

          const fragRim = buildCutRimGeometry3D(sub.cutSegments, 0.0085, unitN);
          if (fragRim) {
            (spec.from === 'proximal' ? extraProxRims : extraDistRims).push(fragRim.clone());
          }

          // Mount carved-out bone piece as its own independently animated anatomical rig
          sub.proximal.computeBoundingBox();
          const fragPivot = new THREE.Vector3();
          (sub.proximal.boundingBox ?? new THREE.Box3()).getCenter(fragPivot);
          const fragGroup = new THREE.Group();
          fragGroup.position.copy(fragPivot);
          root.add(fragGroup);

          translateGeo(sub.proximal, fragPivot);
          const fragMesh = new THREE.Mesh(sub.proximal, materials.cortical);
          fragMesh.castShadow = true;
          fragMesh.receiveShadow = true;
          fragGroup.add(fragMesh);
          corticalMeshes.push(fragMesh);

          const fragCore = new THREE.Mesh(sub.proximal.clone(), materials.trabecular);
          fragCore.scale.set(0.84, 0.94, 0.84);
          fragCore.visible = false;
          fragGroup.add(fragCore);
          cutawayCoreMeshes.push(fragCore);

          if (sub.proximalCap.getAttribute('position').count > 0) {
            translateGeo(sub.proximalCap, fragPivot);
            const fragCapMesh = new THREE.Mesh(sub.proximalCap, materials.fractureCore);
            fragGroup.add(fragCapMesh);
            fractureCapMeshes.push(fragCapMesh);
          } else {
            sub.proximalCap.dispose();
          }

          if (fragRim) {
            translateGeo(fragRim, fragPivot);
            const fragRimMesh = new THREE.Mesh(fragRim, materials.fractureEdge);
            fragGroup.add(fragRimMesh);
            fractureEdgeMeshes.push(fragRimMesh);
          }

          extraFragments.push({
            group: fragGroup,
            pivot: fragPivot,
            displacement: spec.displacement,
            rotation: spec.rotation ?? [0, 0, 0],
            normal: unitN,
            label: spec.label,
          });
        } else {
          sub.proximal.dispose();
          sub.distal.dispose();
          sub.proximalCap.dispose();
          sub.distalCap.dispose();
        }
      }
    }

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

    // Optional pivot on proximalGroup when the proximal fragment itself dislocates (e.g. humeral head, hemipelvis)
    const hasProxDisloc = Boolean(profile.proximalDisplacement || profile.proximalRotation);
    if (hasProxDisloc && proxGeo.getAttribute('position').count > 0) {
      proxGeo.computeBoundingBox();
      const proxCenter = new THREE.Vector3();
      (proxGeo.boundingBox ?? primaryBounds).getCenter(proxCenter);
      proximalPivot = proxCenter;
      proximalGroup.position.copy(proximalPivot);
      translateGeo(proxGeo, proximalPivot);
      if (proxCapGeo.getAttribute('position').count > 0) {
        translateGeo(proxCapGeo, proximalPivot);
      }
      if (profile.dislocationLabel) {
        primaryDislocationAnchor = new THREE.Object3D();
        primaryDislocationAnchor.position.set(0, 0, 0);
        proximalGroup.add(primaryDislocationAnchor);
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

    // Mount any extra parent caps & rims generated by multi-fragment carving
    for (const cGeo of extraProxCaps) {
      if (proximalPivot) translateGeo(cGeo, proximalPivot);
      const m = new THREE.Mesh(cGeo, materials.fractureCore);
      proximalGroup.add(m);
      fractureCapMeshes.push(m);
    }
    for (const rGeo of extraProxRims) {
      if (proximalPivot) translateGeo(rGeo, proximalPivot);
      const m = new THREE.Mesh(rGeo, materials.fractureEdge);
      proximalGroup.add(m);
      fractureEdgeMeshes.push(m);
    }
    for (const cGeo of extraDistCaps) {
      translateGeo(cGeo, distalPivot);
      const m = new THREE.Mesh(cGeo, materials.fractureCore);
      distalGroup.add(m);
      fractureCapMeshes.push(m);
    }
    for (const rGeo of extraDistRims) {
      translateGeo(rGeo, distalPivot);
      const m = new THREE.Mesh(rGeo, materials.fractureEdge);
      distalGroup.add(m);
      fractureEdgeMeshes.push(m);
    }

    // Crisp jagged cortical fracture seam on both sides of the primary cut
    const rimGeo = buildCutRimGeometry3D(split.cutSegments, 0.009, splitNormal);
    if (rimGeo) {
      const distRimGeo = rimGeo.clone();
      if (proximalPivot) translateGeo(rimGeo, proximalPivot);
      translateGeo(distRimGeo, distalPivot);
      const proxRim = new THREE.Mesh(rimGeo, materials.fractureEdge);
      const distRim = new THREE.Mesh(distRimGeo, materials.fractureEdge);
      proximalGroup.add(proxRim);
      distalGroup.add(distRim);
      fractureEdgeMeshes.push(proxRim, distRim);
    }
  }

  // Companion articulating / adjacent bones (with optional secondary fracture OR real joint dislocation!)
  let companionDisplacedGroup: THREE.Group | undefined;
  let companionPivot: THREE.Vector3 | undefined;
  let companionDisplacement: [number, number, number] | undefined;
  let companionRotation: [number, number, number] | undefined;
  const dislocatedCompanions: DislocatedCompanionRig[] = [];

  const compFx = profile.companionFracture;
  const jointDislocs = profile.jointDislocations ?? [];

  for (const comp of companionGeos) {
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

    const dislocSpec = jointDislocs.find((spec) =>
      comp.name.toLowerCase().includes(spec.meshMatch.toLowerCase()),
    );
    if (dislocSpec) {
      const clonedGeo = comp.geometry.clone();
      clonedGeo.computeBoundingBox();
      const compCenter = new THREE.Vector3();
      (clonedGeo.boundingBox ?? new THREE.Box3()).getCenter(compCenter);
      const pivot = new THREE.Vector3(
        compCenter.x,
        dislocSpec.pivotY ?? compCenter.y,
        compCenter.z,
      );
      translateGeo(clonedGeo, pivot);

      const dislocGroup = new THREE.Group();
      dislocGroup.name = `dislocated_${comp.name}`;
      dislocGroup.position.copy(pivot);
      root.add(dislocGroup);

      const mesh = new THREE.Mesh(clonedGeo, materials.cortical);
      mesh.name = comp.name;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      dislocGroup.add(mesh);
      corticalMeshes.push(mesh);

      dislocatedCompanions.push({
        name: comp.name,
        group: dislocGroup,
        pivot,
        displacement: dislocSpec.displacement,
        rotation: dislocSpec.rotation ?? [0, 0, 0],
        jointLabel: dislocSpec.jointLabel,
      });
      continue;
    }

    const mesh = new THREE.Mesh(comp.geometry.clone(), materials.cortical);
    mesh.name = comp.name;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    companionGroup.add(mesh);
    corticalMeshes.push(mesh);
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
  };

  return {
    assembly: {
      root,
      proximalGroup,
      proximalPivot,
      distalGroup,
      distalPivot,
      primaryCutNormal,
      primaryIntactDislocation: Boolean(profile.primaryIntactDislocation),
      extraFragments: extraFragments.length > 0 ? extraFragments : undefined,
      articularSplitGroup,
      articularSplitPivot,
      articularSplitOffset,
      articularSplitRotation,
      companionDisplacedGroup,
      companionPivot,
      companionDisplacement,
      companionRotation,
      dislocatedCompanions: dislocatedCompanions.length > 0 ? dislocatedCompanions : undefined,
      primaryDislocationAnchor,
      primaryDislocationLabel: profile.dislocationLabel,
      companionGroup,
      comminutionGroup,
      fractureEdgeMeshes,
      corticalMeshes,
      cutawayCoreMeshes,
      physisMeshes,
      cartilageMeshes,
      applyRenderMode,
    },
    arteryMeshes,
    nerveMeshes,
  };
}
