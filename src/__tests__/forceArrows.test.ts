// @ts-expect-error @types/node is not installed in this browser-focused tsconfig
import fs from 'node:fs';
// @ts-expect-error @types/node is not installed in this browser-focused tsconfig
import path from 'node:path';
// @ts-expect-error @types/node is not installed in this browser-focused tsconfig
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  FRACTURE_3D_CONFIGS,
  getFracture3DConfig,
} from '../components/anatomy3d/fractureConfigs';
import type { BoneArchetype, DeformingForce, Vec3 } from '../components/anatomy3d/types';
import { FRACTURE_TOPICS } from '../data/index';
import { computeForceArrowLayout } from '../utils/forceArrowMath';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MODELS_DIR = path.resolve(__dirname, '../../public/models/anatomy');

interface RawGlbJson {
  nodes?: Array<{
    name?: string;
    mesh?: number;
    translation?: [number, number, number];
    scale?: [number, number, number];
  }>;
  meshes?: Array<{
    name?: string;
    primitives?: Array<{ attributes?: { POSITION?: number } }>;
  }>;
  accessors?: Array<{
    bufferView: number;
    byteOffset?: number;
    count: number;
  }>;
  bufferViews?: Array<{
    byteOffset?: number;
    byteStride?: number;
  }>;
}

const vertexCache = new Map<BoneArchetype, Vec3[]>();

function readGlbBoneVertices(archetype: BoneArchetype): Vec3[] {
  const cached = vertexCache.get(archetype);
  if (cached) return cached;

  const filePath = path.join(MODELS_DIR, `${archetype}.glb`);
  const buf = fs.readFileSync(filePath) as {
    readUInt32LE: (offset: number) => number;
    readFloatLE: (offset: number) => number;
    subarray: (start: number, end: number) => { toString: (enc: string) => string };
  };

  const jsonLen = buf.readUInt32LE(12);
  const jsonText = buf.subarray(20, 20 + jsonLen).toString('utf8');
  const gltf = JSON.parse(jsonText) as RawGlbJson;
  const binStart = 20 + jsonLen + 8;

  const verts: Vec3[] = [];
  const meshes = gltf.meshes ?? [];
  const accessors = gltf.accessors ?? [];
  const bufferViews = gltf.bufferViews ?? [];
  const nodes = gltf.nodes ?? [];

  const includeMesh = (
    meshIdx: number,
    translation: [number, number, number] = [0, 0, 0],
    scale: [number, number, number] = [1, 1, 1],
  ) => {
    const mesh = meshes[meshIdx];
    if (!mesh) return;
    const meshName = (mesh.name ?? '').toLowerCase();
    if (meshName.includes('artery') || meshName.includes('nerve') || meshName.includes('vein')) {
      return;
    }
    for (const prim of mesh.primitives ?? []) {
      const posIdx = prim.attributes?.POSITION;
      if (posIdx === undefined) continue;
      const acc = accessors[posIdx];
      if (!acc) continue;
      const bv = bufferViews[acc.bufferView];
      if (!bv) continue;
      const startOff = binStart + (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
      const stride = bv.byteStride ?? 12;
      for (let i = 0; i < acc.count; i++) {
        const off = startOff + i * stride;
        verts.push([
          buf.readFloatLE(off) * scale[0] + translation[0],
          buf.readFloatLE(off + 4) * scale[1] + translation[1],
          buf.readFloatLE(off + 8) * scale[2] + translation[2],
        ]);
      }
    }
  };

  for (const node of nodes) {
    if (typeof node.mesh !== 'number') continue;
    const nodeName = (node.name ?? '').toLowerCase();
    if (nodeName.includes('artery') || nodeName.includes('nerve') || nodeName.includes('vein')) {
      continue;
    }
    includeMesh(node.mesh, node.translation ?? [0, 0, 0], node.scale ?? [1, 1, 1]);
  }

  vertexCache.set(archetype, verts);
  return verts;
}

function nearestBoneVertexDistance(point: Vec3, vertices: Vec3[]): number {
  let minSq = Infinity;
  for (let i = 0; i < vertices.length; i++) {
    const v = vertices[i];
    const dx = v[0] - point[0];
    const dy = v[1] - point[1];
    const dz = v[2] - point[2];
    const dSq = dx * dx + dy * dy + dz * dz;
    if (dSq < minSq) minSq = dSq;
  }
  return Math.sqrt(minSq);
}

function assertValidForce(force: DeformingForce, vertices: Vec3[], context: string) {
  expect(force.label.trim().length, `${context} label empty`).toBeGreaterThan(0);
  const mag = Math.hypot(force.direction[0], force.direction[1], force.direction[2]);
  expect(Number.isFinite(mag) && mag > 0.05, `${context} direction zero/invalid`).toBe(true);

  const layout = computeForceArrowLayout(force);
  expect(layout.shortLabel.length, `${context} shortLabel empty`).toBeGreaterThan(0);

  const dist = nearestBoneVertexDistance(force.origin, vertices);
  expect(
    dist,
    `${context} origin [${force.origin.join(', ')}] is ${dist.toFixed(3)} units from nearest real GLB bone vertex`,
  ).toBeLessThanOrEqual(0.16);
}

describe('3D deforming force vector calibration against BodyParts3D GLBs', () => {
  it('anchors every force vector across all 29 topics and 133 subtypes directly onto real GLB bone cortex', () => {
    let totalVectorsChecked = 0;

    for (const topic of FRACTURE_TOPICS) {
      const cfg = FRACTURE_3D_CONFIGS[topic.id];
      const vertices = readGlbBoneVertices(cfg.archetype);
      expect(vertices.length, `${cfg.archetype}.glb has bone vertices`).toBeGreaterThan(50);

      expect(
        cfg.defaultDeformingForces.length,
        `[${topic.id}] must define >= 1 defaultDeformingForce`,
      ).toBeGreaterThanOrEqual(1);

      cfg.defaultDeformingForces.forEach((force, idx) => {
        totalVectorsChecked += 1;
        assertValidForce(force, vertices, `[${topic.id} default #${idx} "${force.label}"]`);
      });

      for (const subtype of topic.subtypes) {
        const resolved = getFracture3DConfig(topic.id, subtype.id);
        const forces = resolved.subtypeProfile.deformingForces ?? cfg.defaultDeformingForces;
        expect(
          forces.length,
          `[${topic.id}/${subtype.id}] resolved forces must be non-empty`,
        ).toBeGreaterThanOrEqual(1);

        forces.forEach((force, idx) => {
          totalVectorsChecked += 1;
          assertValidForce(force, vertices, `[${topic.id}/${subtype.id} #${idx} "${force.label}"]`);
        });
      }
    }

    expect(totalVectorsChecked).toBeGreaterThan(200);
  });

  it('enforces anatomical right-sided orientation and subtype biomechanical inversions', () => {
    // 1. Clavicle: SCM pulls medial fragment (+X) superiorly (+Y); arm weight pulls lateral fragment (-X) inferiorly (-Y)
    const clavicle = getFracture3DConfig('adult-clavicle', 'allman-1-displaced');
    const clavForces = clavicle.subtypeProfile.deformingForces ?? clavicle.topicConfig.defaultDeformingForces;
    const scm = clavForces.find((f) => /SCM/i.test(f.label));
    const armWeight = clavForces.find((f) => /Weight of arm|Arm Weight|Pectoralis/i.test(f.label));
    expect(scm, 'Clavicle SCM force missing').toBeDefined();
    expect(armWeight, 'Clavicle Arm Weight force missing').toBeDefined();
    expect(scm!.origin[0]).toBeGreaterThan(0);
    expect(scm!.direction[1]).toBeGreaterThan(0);
    expect(armWeight!.origin[0]).toBeLessThan(0);
    expect(armWeight!.direction[1]).toBeLessThan(0);

    // 2. Distal Radius: Colles tilts dorsally (-Z), Smith tilts volarly (+Z); Brachioradialis on lateral styloid (-X)
    const colles = getFracture3DConfig('adult-distal-radius', 'dr-colles');
    const collesForces = colles.subtypeProfile.deformingForces ?? colles.topicConfig.defaultDeformingForces;
    const br = collesForces.find((f) => /Brachioradialis/i.test(f.label));
    const dorsal = collesForces.find((f) => /Dorsal/i.test(f.label));
    expect(br!.origin[0]).toBeLessThan(0);
    expect(dorsal!.direction[2]).toBeLessThan(0);

    const smith = getFracture3DConfig('adult-distal-radius', 'dr-smith');
    const smithForces = smith.subtypeProfile.deformingForces ?? smith.topicConfig.defaultDeformingForces;
    const volar = smithForces.find((f) => /Volar/i.test(f.label));
    expect(volar, 'Smith volar tilt force missing').toBeDefined();
    expect(volar!.direction[2]).toBeGreaterThan(0);

    // 3. Supracondylar Humerus: Extension Gartland III posterior (-Z) vs Flexion anterior (+Z)
    const extGartland = getFracture3DConfig('peds-supracondylar', 'gartland-3');
    const extForces = extGartland.subtypeProfile.deformingForces ?? extGartland.topicConfig.defaultDeformingForces;
    expect(extForces.some((f) => f.direction[2] < -0.2)).toBe(true);

    const flexGartland = getFracture3DConfig('peds-supracondylar', 'gartland-flexion');
    const flexForces = flexGartland.subtypeProfile.deformingForces ?? flexGartland.topicConfig.defaultDeformingForces;
    expect(flexForces.some((f) => f.direction[2] > 0.2)).toBe(true);

    // 4. Calcaneus: Achilles attaches on posterior tuberosity (z < -0.5) and pulls superiorly (+Y)
    const calc = getFracture3DConfig('adult-calcaneus', 'sanders-3');
    const calcForces = calc.subtypeProfile.deformingForces ?? calc.topicConfig.defaultDeformingForces;
    const achilles = calcForces.find((f) => /Achilles/i.test(f.label));
    expect(achilles, 'Calcaneus Achilles force missing').toBeDefined();
    expect(achilles!.origin[2]).toBeLessThan(-0.5);
    expect(achilles!.direction[1]).toBeGreaterThan(0);
  });
});
