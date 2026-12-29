// @ts-expect-error @types/node is not installed in this browser-focused tsconfig
import fs from 'node:fs';
// @ts-expect-error @types/node is not installed in this browser-focused tsconfig
import path from 'node:path';
// @ts-expect-error @types/node is not installed in this browser-focused tsconfig
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { FRACTURE_3D_CONFIGS } from '../components/anatomy3d/fractureConfigs';
import {
  deformVertebraWedge,
  splitGeometryByPlane,
  splitGeometryByPlane3D,
} from '../components/anatomy3d/meshSplitter';

const MODELS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../public/models/anatomy');

function loadPrimaryGlbGeometry(archetype: string): THREE.BufferGeometry {
  const glbPath = path.resolve(MODELS_DIR, `${archetype}.glb`);
  const buf = fs.readFileSync(glbPath);
  const jsonLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
  const binStart = 20 + jsonLen + 8;

  for (const node of gltf.nodes ?? []) {
    if (node.mesh === undefined || !String(node.name).startsWith('bone_primary')) continue;
    const prim = gltf.meshes[node.mesh].primitives[0];
    const posAcc = gltf.accessors[prim.attributes.POSITION];
    const posBv = gltf.bufferViews[posAcc.bufferView];
    const posOff = binStart + (posBv.byteOffset ?? 0) + (posAcc.byteOffset ?? 0);
    const positions = new Float32Array(posAcc.count * 3);
    for (let i = 0; i < posAcc.count * 3; i++) {
      positions[i] = buf.readFloatLE(posOff + i * 4);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    if (prim.indices !== undefined) {
      const idxAcc = gltf.accessors[prim.indices];
      const idxBv = gltf.bufferViews[idxAcc.bufferView];
      const idxOff = binStart + (idxBv.byteOffset ?? 0) + (idxAcc.byteOffset ?? 0);
      const indices: number[] = [];
      for (let i = 0; i < idxAcc.count; i++) {
        if (idxAcc.componentType === 5123) {
          indices.push(buf.readUInt16LE(idxOff + i * 2));
        } else {
          indices.push(buf.readUInt32LE(idxOff + i * 4));
        }
      }
      geo.setIndex(indices);
    }
    geo.computeVertexNormals();
    geo.computeBoundingBox();
    return geo;
  }
  throw new Error(`No bone_primary mesh found in ${archetype}.glb`);
}

describe('Multi-plane 3D fracture splits & vertebral wedge deformation', () => {
  it('splits every configured 3D primary plane and extraFragment into non-empty bone meshes on real GLBs', () => {
    const cache = new Map<string, THREE.BufferGeometry>();
    const failures: string[] = [];
    let primary3dCuts = 0;
    let extraFragmentCuts = 0;

    for (const [topicId, cfg] of Object.entries(FRACTURE_3D_CONFIGS)) {
      for (const [subId, profile] of Object.entries(cfg.subtypes)) {
        const uses3D = Boolean(profile.primaryCutOrigin && profile.primaryCutNormal);
        const hasExtra = (profile.extraFragments?.length ?? 0) > 0;
        if (!uses3D && !hasExtra) continue;
        if (uses3D) primary3dCuts += 1;

        let primary = cache.get(cfg.archetype);
        if (!primary) {
          primary = loadPrimaryGlbGeometry(cfg.archetype);
          cache.set(cfg.archetype, primary);
        }

        const primarySplit = uses3D
          ? splitGeometryByPlane3D(primary, profile.primaryCutOrigin!, profile.primaryCutNormal!, {
              jaggedness: 0.02,
              buildCaps: false,
            })
          : splitGeometryByPlane(primary, profile.fracturePlaneY, profile.fractureAngleZ ?? 0, {
              planeX: profile.fracturePlaneX ?? 0,
              jaggedness: 0.02,
              buildCaps: false,
            });

        let prox = primarySplit.proximal;
        let dist = primarySplit.distal;
        const proxVerts = prox.getAttribute('position')?.count ?? 0;
        const distVerts = dist.getAttribute('position')?.count ?? 0;

        if (proxVerts < 18 || distVerts < 18) {
          failures.push(
            `${topicId}/${subId} primary split degenerate: prox=${proxVerts}, dist=${distVerts}`,
          );
          continue;
        }

        for (let i = 0; i < (profile.extraFragments?.length ?? 0); i++) {
          extraFragmentCuts += 1;
          const spec = profile.extraFragments![i];
          const target = spec.from === 'proximal' ? prox : dist;
          const subSplit = splitGeometryByPlane3D(target, spec.origin, spec.normal, {
            jaggedness: 0.015,
            buildCaps: false,
          });
          const fragVerts = subSplit.proximal.getAttribute('position')?.count ?? 0;
          const remVerts = subSplit.distal.getAttribute('position')?.count ?? 0;
          if (fragVerts < 12 || remVerts < 12) {
            failures.push(
              `${topicId}/${subId} extraFragment[${i}] (${spec.label ?? 'unnamed'}) degenerate: frag=${fragVerts}, rem=${remVerts}`,
            );
          } else if (spec.from === 'proximal') {
            prox = subSplit.distal;
          } else {
            dist = subSplit.distal;
          }
        }
      }
    }

    expect(primary3dCuts).toBeGreaterThan(0);
    expect(extraFragmentCuts).toBeGreaterThan(0);
    expect(failures).toEqual([]);
  });

  it('deformVertebraWedge collapses anterior vertebral body height while preserving posterior wall height', () => {
    const l1 = loadPrimaryGlbGeometry('spine');
    const wedged = deformVertebraWedge(l1, 0.44);

    const origPos = l1.getAttribute('position');
    const wedgedPos = wedged.getAttribute('position');
    let maxAnteriorDrop = 0;
    let maxPosteriorDelta = 0;

    for (let i = 0; i < origPos.count; i++) {
      const z = origPos.getZ(i);
      const dy = origPos.getY(i) - wedgedPos.getY(i);
      if (z > 0.6) maxAnteriorDrop = Math.max(maxAnteriorDrop, dy);
      if (z <= 0.0) maxPosteriorDelta = Math.max(maxPosteriorDelta, Math.abs(dy));
    }

    expect(maxAnteriorDrop).toBeGreaterThan(0.18);
    expect(maxPosteriorDelta).toBeLessThan(1e-6);
  });
});
