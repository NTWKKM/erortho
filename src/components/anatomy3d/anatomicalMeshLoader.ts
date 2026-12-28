import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { BoneAssembly } from './boneGeometry';
import type { AnatomyMaterials } from './materials';
import { splitGeometryByPlane } from './meshSplitter';
import type { BoneArchetype, RenderMode, Subtype3DProfile } from './types';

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
 * Builds a thin ribbon mesh along the cortical fracture cut segments so the
 * fracture line glows cleanly under Bone, Cutaway, and X-ray materials.
 */
function buildCutRimGeometry(cutSegments: Float32Array, halfWidth = 0.018): THREE.BufferGeometry | null {
  if (cutSegments.length < 6) return null;
  const positions: number[] = [];
  const normals: number[] = [];

  for (let i = 0; i < cutSegments.length; i += 6) {
    const x1 = cutSegments[i];
    const y1 = cutSegments[i + 1];
    const z1 = cutSegments[i + 2];
    const x2 = cutSegments[i + 3];
    const y2 = cutSegments[i + 4];
    const z2 = cutSegments[i + 5];

    // Quad strip extruded slightly along Y around the cortical cut line
    positions.push(
      x1, y1 - halfWidth, z1,
      x2, y2 - halfWidth, z2,
      x2, y2 + halfWidth, z2,
      x1, y1 - halfWidth, z1,
      x2, y2 + halfWidth, z2,
      x1, y1 + halfWidth, z1,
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
  const physisMeshes: THREE.Mesh[] = [];
  const cartilageMeshes: THREE.Mesh[] = [];

  // Clamp fracture plane strictly inside the primary bone's actual Y span
  const minY = loaded.primaryBounds.min.y;
  const maxY = loaded.primaryBounds.max.y;
  const spanY = Math.max(0.2, maxY - minY);
  const effectivePlaneY = Math.max(
    minY + spanY * 0.14,
    Math.min(maxY - spanY * 0.14, profile.fracturePlaneY),
  );

  const split = splitGeometryByPlane(
    loaded.primaryGeometry,
    effectivePlaneY,
    profile.fractureAngleZ ?? 0,
  );

  // Proximal fragment
  if (split.proximal.getAttribute('position').count > 0) {
    const proxMesh = new THREE.Mesh(split.proximal, materials.cortical);
    proxMesh.castShadow = true;
    proxMesh.receiveShadow = true;
    proximalGroup.add(proxMesh);
    corticalMeshes.push(proxMesh);

    // Inset trabecular core revealed in Cutaway mode
    const proxCore = new THREE.Mesh(split.proximal.clone(), materials.trabecular);
    proxCore.scale.set(0.84, 0.96, 0.84);
    proxCore.visible = false;
    proximalGroup.add(proxCore);
    cutawayCoreMeshes.push(proxCore);
  } else {
    split.proximal.dispose();
  }

  // Distal fragment (moves with displacement / Reduce & Fix)
  if (split.distal.getAttribute('position').count > 0) {
    const distMesh = new THREE.Mesh(split.distal, materials.cortical);
    distMesh.castShadow = true;
    distMesh.receiveShadow = true;
    distalGroup.add(distMesh);
    corticalMeshes.push(distMesh);

    const distCore = new THREE.Mesh(split.distal.clone(), materials.trabecular);
    distCore.scale.set(0.84, 0.96, 0.84);
    distCore.visible = false;
    distalGroup.add(distCore);
    cutawayCoreMeshes.push(distCore);
  } else {
    split.distal.dispose();
  }

  // Glowing fracture edge rim on both sides of the cut
  const rimGeo = buildCutRimGeometry(split.cutSegments, 0.022);
  if (rimGeo) {
    const proxRim = new THREE.Mesh(rimGeo, materials.fractureEdge);
    const distRim = new THREE.Mesh(rimGeo.clone(), materials.fractureEdge);
    proximalGroup.add(proxRim);
    distalGroup.add(distRim);
    fractureEdgeMeshes.push(proxRim, distRim);
  }

  // Companion articulating / adjacent bones
  for (const comp of loaded.companionGeometries) {
    const mesh = new THREE.Mesh(comp.geometry.clone(), materials.cortical);
    mesh.name = comp.name;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    companionGroup.add(mesh);
    corticalMeshes.push(mesh);
  }

  // Comminution butterfly shards around cut centroid
  const shardCount = profile.comminution ?? 0;
  for (let i = 0; i < shardCount; i++) {
    const angle = (i / Math.max(1, shardCount)) * Math.PI * 2 + 0.5;
    const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), materials.cortical);
    shard.position.set(
      split.cutCenter.x + Math.cos(angle) * 0.28,
      split.cutCenter.y + (i % 2 === 0 ? 0.05 : -0.05),
      split.cutCenter.z + Math.sin(angle) * 0.24,
    );
    shard.scale.set(1.2, 0.55, 0.8);
    shard.rotation.set(angle, angle * 0.7, 0.4);
    comminutionGroup.add(shard);
    corticalMeshes.push(shard);
  }

  // Pediatric open physis band (procedural overlay aligned to primary bone)
  if (isPediatric || (profile.physisInvolvement && profile.physisInvolvement !== 'none')) {
    const size = new THREE.Vector3();
    loaded.primaryBounds.getSize(size);
    const physisY = Math.max(minY + spanY * 0.16, Math.min(maxY - spanY * 0.16, effectivePlaneY));
    const physisRadius = Math.max(0.18, Math.min(size.x, size.z) * 0.52);
    const physis = new THREE.Mesh(
      new THREE.CylinderGeometry(physisRadius, physisRadius, 0.085, 24),
      materials.physis,
    );
    physis.position.set(split.cutCenter.x, physisY, split.cutCenter.z);
    distalGroup.add(physis);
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
      distalGroup,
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
