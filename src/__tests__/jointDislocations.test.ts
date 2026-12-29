// @ts-expect-error @types/node is not installed in this browser-focused tsconfig
import fs from 'node:fs';
// @ts-expect-error @types/node is not installed in this browser-focused tsconfig
import path from 'node:path';
// @ts-expect-error @types/node is not installed in this browser-focused tsconfig
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { FRACTURE_3D_CONFIGS, getFracture3DConfig } from '../components/anatomy3d/fractureConfigs';
import type { BoneArchetype } from '../components/anatomy3d/types';
import { FRACTURE_TOPICS } from '../data/index';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MODELS_DIR = path.resolve(__dirname, '../../public/models/anatomy');

interface RawGlbJson {
  nodes?: Array<{ name?: string; mesh?: number }>;
  meshes?: Array<{ name?: string }>;
}

const companionNameCache = new Map<BoneArchetype, string[]>();

function getCompanionMeshNames(archetype: BoneArchetype): string[] {
  const cached = companionNameCache.get(archetype);
  if (cached) return cached;

  const filePath = path.join(MODELS_DIR, `${archetype}.glb`);
  const buf = fs.readFileSync(filePath) as {
    readUInt32LE: (offset: number) => number;
    subarray: (start: number, end: number) => { toString: (enc: string) => string };
  };
  const jsonLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8')) as RawGlbJson;
  const names: string[] = [];

  for (const node of gltf.nodes ?? []) {
    if (typeof node.mesh !== 'number') continue;
    const name = node.name ?? gltf.meshes?.[node.mesh]?.name ?? '';
    if (name.toLowerCase().startsWith('bone_companion')) {
      names.push(name);
    }
  }
  companionNameCache.set(archetype, names);
  return names;
}

describe('3D joint dislocation integrity across fracture-dislocation subtypes', () => {
  it('matches every configured jointDislocations meshMatch against a real companion mesh in the GLB', () => {
    let checkedSpecs = 0;

    for (const topic of FRACTURE_TOPICS) {
      const cfg = FRACTURE_3D_CONFIGS[topic.id];
      const companionNames = getCompanionMeshNames(cfg.archetype);

      for (const subtype of topic.subtypes) {
        const { subtypeProfile } = getFracture3DConfig(topic.id, subtype.id);
        for (const spec of subtypeProfile.jointDislocations ?? []) {
          checkedSpecs += 1;
          const matched = companionNames.some((n) =>
            n.toLowerCase().includes(spec.meshMatch.toLowerCase()),
          );
          expect(
            matched,
            `[${topic.id}/${subtype.id}] jointDislocation meshMatch "${spec.meshMatch}" did not match any companion mesh in ${cfg.archetype}.glb (${companionNames.join(', ')})`,
          ).toBe(true);

          const mag = Math.hypot(...spec.displacement);
          expect(
            mag,
            `[${topic.id}/${subtype.id}] jointDislocation "${spec.meshMatch}" must have non-zero displacement`,
          ).toBeGreaterThan(0.1);
        }
      }
    }

    expect(checkedSpecs).toBeGreaterThanOrEqual(20);
  });

  it('configures real joint dislocations for every major clinical fracture-dislocation subtype', () => {
    const requiredDislocations: Array<[Parameters<typeof getFracture3DConfig>[0], string]> = [
      ['adult-proximal-humerus', 'neer-fx-dislocation'],
      ['adult-radial-head', 'rh-mason-4'],
      ['adult-olecranon', 'olec-mayo-3'],
      ['adult-forearm', 'fa-monteggia'],
      ['adult-forearm', 'fa-galeazzi'],
      ['adult-distal-radius', 'dr-barton'],
      ['adult-spine', 'fracture-dislocation'],
      ['adult-spine', 'cervical-facet'],
      ['adult-pelvic-ring', 'apc-3'],
      ['adult-pelvic-ring', 'vs-cm'],
      ['adult-acetabulum', 'posterior-wall'],
      ['adult-acetabulum', 'transverse-pw-t-type'],
      ['adult-tibial-plateau', 'schatzker-4'],
      ['adult-ankle', 'weber-b-unstable'],
      ['adult-ankle', 'weber-c'],
      ['adult-ankle', 'maisonneuve'],
      ['peds-medial-epicondyle', 'me-dislocation'],
      ['peds-forearm', 'peds-fa-monteggia'],
    ];

    for (const [topicId, subtypeId] of requiredDislocations) {
      const { subtypeProfile } = getFracture3DConfig(topicId, subtypeId);
      const d = subtypeProfile.proximalDisplacement;
      const hasProximalDisp = Boolean(d && d[0] * d[0] + d[1] * d[1] + d[2] * d[2] > 0);
      const hasDislocation =
        (subtypeProfile.jointDislocations?.length ?? 0) > 0 ||
        hasProximalDisp ||
        Boolean(subtypeProfile.primaryIntactDislocation);
      expect(hasDislocation, `[${topicId}/${subtypeId}] missing real 3D joint dislocation`).toBe(
        true,
      );
    }
  });
});
