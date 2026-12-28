#!/usr/bin/env node
/**
 * Extracts real 3D anatomical bone & arterial meshes from ashemag/human-atlas
 * (BodyParts3D 4.0, CC BY 4.0) into compact, normalized glTF 2.0 (.glb) files
 * for ER Ortho Trauma Atlas's Three.js Fracture3DViewer.
 *
 * Usage:
 *   node scripts/extract-anatomy-glb.mjs [--cache-dir <dir>]
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(REPO_ROOT, 'public', 'models', 'anatomy');
const RAW_BASE = 'https://raw.githubusercontent.com/ashemag/human-atlas/main/public/models';

const cacheArgIdx = process.argv.indexOf('--cache-dir');
const CACHE_DIR =
  cacheArgIdx !== -1 && process.argv[cacheArgIdx + 1]
    ? path.resolve(process.argv[cacheArgIdx + 1])
    : path.join(os.tmpdir(), 'erortho-human-atlas-cache');

/**
 * All 19 BoneArchetype recipes referencing exact BodyParts3D part IDs from
 * ashemag/human-atlas/public/models/atlas.json.
 *
 * Region cropping (in meters, BodyParts3D Y-up) is computed relative to the
 * primary bone's own bounding box [minY, maxY] so proportions remain accurate.
 */
const ARCHETYPE_RECIPES = [
  // ─── UPPER EXTREMITY (9 archetypes) ───────────────────────────────────────
  {
    archetype: 'clavicle',
    targetHeight: 2.3,
    primary: { id: 'FJ3362', name: 'bone_primary_clavicle' },
    companions: [
      { id: 'FJ3290', name: 'bone_companion_manubrium', cropToRegion: true },
      { id: 'FJ3384', name: 'bone_companion_scapula', cropToRegion: true },
    ],
    arteries: [
      { id: 'FJ3579', name: 'artery_subclavian' },
      { id: 'FJ2268', name: 'artery_axillary' },
    ],
    cropPadMeters: { x: 0.045, yLow: 0.06, yHigh: 0.04, z: 0.05 },
  },
  {
    archetype: 'proximal-humerus',
    targetHeight: 3.1,
    primary: { id: 'FJ3368', name: 'bone_primary_humerus', cropYFrac: [0.52, 1.0] },
    companions: [
      { id: 'FJ3384', name: 'bone_companion_scapula', cropToRegion: true },
      { id: 'FJ3362', name: 'bone_companion_clavicle', cropToRegion: true },
    ],
    arteries: [
      { id: 'FJ2268', name: 'artery_axillary' },
      { id: 'FJ2264', name: 'artery_anterior_circumflex_humeral' },
      { id: 'FJ2291', name: 'artery_posterior_circumflex_humeral' },
    ],
    cropPadMeters: { x: 0.055, yLow: 0.02, yHigh: 0.045, z: 0.055 },
  },
  {
    archetype: 'humeral-shaft',
    targetHeight: 3.2,
    primary: { id: 'FJ3368', name: 'bone_primary_humerus', cropYFrac: [0.06, 0.94] },
    companions: [],
    arteries: [
      { id: 'FJ2271', name: 'artery_brachial' },
      { id: 'FJ2277', name: 'artery_deep_brachial' },
    ],
    cropPadMeters: { x: 0.045, yLow: 0.015, yHigh: 0.015, z: 0.045 },
  },
  {
    archetype: 'distal-humerus',
    targetHeight: 3.1,
    primary: { id: 'FJ3368', name: 'bone_primary_humerus', cropYFrac: [0.0, 0.48] },
    companions: [
      { id: 'FJ3391', name: 'bone_companion_ulna', cropYFrac: [0.68, 1.0] },
      { id: 'FJ3349', name: 'bone_companion_radius', cropYFrac: [0.68, 1.0] },
    ],
    arteries: [
      { id: 'FJ2271', name: 'artery_brachial' },
      { id: 'FJ2294', name: 'artery_radial' },
      { id: 'FJ2310', name: 'artery_ulnar' },
    ],
    cropPadMeters: { x: 0.045, yLow: 0.075, yHigh: 0.02, z: 0.045 },
  },
  {
    archetype: 'radial-head',
    targetHeight: 3.0,
    primary: { id: 'FJ3349', name: 'bone_primary_radius', cropYFrac: [0.62, 1.0] },
    companions: [
      { id: 'FJ3368', name: 'bone_companion_humerus', cropYFrac: [0.0, 0.28] },
      { id: 'FJ3391', name: 'bone_companion_ulna', cropYFrac: [0.62, 1.0] },
    ],
    arteries: [
      { id: 'FJ2271', name: 'artery_brachial' },
      { id: 'FJ2294', name: 'artery_radial' },
    ],
    cropPadMeters: { x: 0.045, yLow: 0.02, yHigh: 0.065, z: 0.045 },
  },
  {
    archetype: 'olecranon',
    targetHeight: 3.0,
    primary: { id: 'FJ3391', name: 'bone_primary_ulna', cropYFrac: [0.6, 1.0] },
    companions: [
      { id: 'FJ3368', name: 'bone_companion_humerus', cropYFrac: [0.0, 0.28] },
      { id: 'FJ3349', name: 'bone_companion_radius', cropYFrac: [0.64, 1.0] },
    ],
    arteries: [
      { id: 'FJ2271', name: 'artery_brachial' },
      { id: 'FJ2310', name: 'artery_ulnar' },
    ],
    cropPadMeters: { x: 0.045, yLow: 0.02, yHigh: 0.065, z: 0.045 },
  },
  {
    archetype: 'forearm',
    targetHeight: 3.2,
    primary: { id: 'FJ3349', name: 'bone_primary_radius', cropYFrac: [0.04, 0.96] },
    companions: [
      { id: 'FJ3391', name: 'bone_companion_ulna', cropYFrac: [0.04, 0.96] },
    ],
    arteries: [
      { id: 'FJ2294', name: 'artery_radial' },
      { id: 'FJ2310', name: 'artery_ulnar' },
    ],
    cropPadMeters: { x: 0.04, yLow: 0.015, yHigh: 0.015, z: 0.04 },
  },
  {
    archetype: 'distal-radius',
    targetHeight: 3.1,
    primary: { id: 'FJ3349', name: 'bone_primary_radius', cropYFrac: [0.0, 0.44] },
    companions: [
      { id: 'FJ3391', name: 'bone_companion_ulna', cropYFrac: [0.0, 0.44] },
      { id: 'FJ3383', name: 'bone_companion_scaphoid' },
      { id: 'FJ3374', name: 'bone_companion_lunate' },
    ],
    arteries: [
      { id: 'FJ2294', name: 'artery_radial' },
      { id: 'FJ2310', name: 'artery_ulnar' },
    ],
    cropPadMeters: { x: 0.035, yLow: 0.035, yHigh: 0.015, z: 0.035 },
  },
  {
    archetype: 'scaphoid',
    targetHeight: 2.35,
    primary: { id: 'FJ3383', name: 'bone_primary_scaphoid' },
    companions: [
      { id: 'FJ3374', name: 'bone_companion_lunate' },
      { id: 'FJ3388', name: 'bone_companion_trapezium' },
      { id: 'FJ3361', name: 'bone_companion_capitate' },
      { id: 'FJ3349', name: 'bone_companion_distal_radius', cropYFrac: [0.0, 0.14] },
    ],
    arteries: [
      { id: 'FJ2283', name: 'artery_dorsal_carpal_branch' },
      { id: 'FJ2294', name: 'artery_radial' },
    ],
    cropPadMeters: { x: 0.032, yLow: 0.028, yHigh: 0.028, z: 0.032 },
  },

  // ─── SPINE & PELVIS (3 archetypes) ────────────────────────────────────────
  {
    archetype: 'spine',
    targetHeight: 3.0,
    primary: { id: 'FJ3157', name: 'bone_primary_l1_vertebra' },
    companions: [
      { id: 'FJ3155', name: 'bone_companion_t11_vertebra' },
      { id: 'FJ3156', name: 'bone_companion_t12_vertebra' },
      { id: 'FJ3159', name: 'bone_companion_l2_vertebra' },
    ],
    arteries: [
      { id: 'FJ1932', name: 'artery_abdominal_aorta' },
    ],
    cropPadMeters: { x: 0.06, yLow: 0.085, yHigh: 0.095, z: 0.075 },
  },
  {
    archetype: 'pelvic-ring',
    targetHeight: 2.85,
    primary: { id: 'FJ3152', name: 'bone_primary_right_hip' },
    companions: [
      { id: 'FJ3288', name: 'bone_companion_left_hip' },
      { id: 'FJ3393', name: 'bone_companion_sacrum' },
    ],
    arteries: [
      { id: 'FJ3565', name: 'artery_common_iliac' },
      { id: 'FJ3569', name: 'artery_internal_iliac' },
      { id: 'FJ3567', name: 'artery_external_iliac' },
    ],
    cropPadMeters: { x: 0.08, yLow: 0.04, yHigh: 0.05, z: 0.06 },
  },
  {
    archetype: 'acetabulum',
    targetHeight: 3.0,
    primary: { id: 'FJ3152', name: 'bone_primary_acetabulum', cropYFrac: [0.05, 0.78] },
    companions: [
      { id: 'FJ3365', name: 'bone_companion_femoral_head', cropYFrac: [0.72, 1.0] },
    ],
    arteries: [
      { id: 'FJ3569', name: 'artery_internal_iliac' },
      { id: 'FJ2143', name: 'artery_femoral' },
    ],
    cropPadMeters: { x: 0.055, yLow: 0.04, yHigh: 0.035, z: 0.055 },
  },

  // ─── LOWER EXTREMITY & PHYSIS (7 archetypes) ──────────────────────────────
  {
    archetype: 'proximal-femur',
    targetHeight: 3.15,
    primary: { id: 'FJ3365', name: 'bone_primary_femur', cropYFrac: [0.56, 1.0] },
    companions: [
      { id: 'FJ3152', name: 'bone_companion_acetabulum', cropToRegion: true },
    ],
    arteries: [
      { id: 'FJ2143', name: 'artery_femoral' },
      { id: 'FJ2158', name: 'artery_lateral_circumflex_femoral' },
    ],
    cropPadMeters: { x: 0.045, yLow: 0.015, yHigh: 0.045, z: 0.05 },
  },
  {
    archetype: 'femoral-shaft',
    targetHeight: 3.25,
    primary: { id: 'FJ3365', name: 'bone_primary_femur', cropYFrac: [0.06, 0.94] },
    companions: [],
    arteries: [
      { id: 'FJ2143', name: 'artery_femoral' },
    ],
    cropPadMeters: { x: 0.055, yLow: 0.015, yHigh: 0.015, z: 0.055 },
  },
  {
    archetype: 'tibial-plateau',
    targetHeight: 3.1,
    primary: { id: 'FJ3387', name: 'bone_primary_tibia', cropYFrac: [0.56, 1.0] },
    companions: [
      { id: 'FJ3366', name: 'bone_companion_fibula', cropYFrac: [0.58, 1.0] },
      { id: 'FJ3365', name: 'bone_companion_distal_femur', cropYFrac: [0.0, 0.24] },
      { id: 'FJ3381', name: 'bone_companion_patella' },
    ],
    arteries: [
      { id: 'FJ2170', name: 'artery_popliteal' },
      { id: 'FJ2130', name: 'artery_anterior_tibial' },
    ],
    cropPadMeters: { x: 0.05, yLow: 0.02, yHigh: 0.085, z: 0.06 },
  },
  {
    archetype: 'tibial-shaft',
    targetHeight: 3.25,
    primary: { id: 'FJ3387', name: 'bone_primary_tibia', cropYFrac: [0.05, 0.95] },
    companions: [
      { id: 'FJ3366', name: 'bone_companion_fibula', cropYFrac: [0.05, 0.95] },
    ],
    arteries: [
      { id: 'FJ2130', name: 'artery_anterior_tibial' },
      { id: 'FJ2172', name: 'artery_posterior_tibial' },
    ],
    cropPadMeters: { x: 0.045, yLow: 0.015, yHigh: 0.015, z: 0.045 },
  },
  {
    archetype: 'ankle',
    targetHeight: 3.1,
    primary: { id: 'FJ3366', name: 'bone_primary_fibula', cropYFrac: [0.0, 0.42] },
    companions: [
      { id: 'FJ3387', name: 'bone_companion_tibia', cropYFrac: [0.0, 0.42] },
      { id: 'FJ3385', name: 'bone_companion_talus' },
      { id: 'FJ3360', name: 'bone_companion_calcaneus' },
    ],
    arteries: [
      { id: 'FJ2172', name: 'artery_posterior_tibial' },
      { id: 'FJ2130', name: 'artery_anterior_tibial' },
      { id: 'FJ2055', name: 'artery_dorsalis_pedis' },
    ],
    cropPadMeters: { x: 0.045, yLow: 0.075, yHigh: 0.015, z: 0.075 },
  },
  {
    archetype: 'calcaneus',
    targetHeight: 2.55,
    primary: { id: 'FJ3360', name: 'bone_primary_calcaneus' },
    companions: [
      { id: 'FJ3385', name: 'bone_companion_talus' },
      { id: 'FJ3364', name: 'bone_companion_cuboid' },
      { id: 'FJ3387', name: 'bone_companion_distal_tibia', cropYFrac: [0.0, 0.18] },
      { id: 'FJ3366', name: 'bone_companion_distal_fibula', cropYFrac: [0.0, 0.18] },
    ],
    arteries: [
      { id: 'FJ2172', name: 'artery_posterior_tibial' },
      { id: 'FJ2195', name: 'artery_calcaneal_branches' },
    ],
    cropPadMeters: { x: 0.045, yLow: 0.025, yHigh: 0.065, z: 0.045 },
  },
  {
    archetype: 'physeal-long-bone',
    targetHeight: 3.1,
    primary: { id: 'FJ3387', name: 'bone_primary_distal_tibia', cropYFrac: [0.0, 0.42] },
    companions: [
      { id: 'FJ3366', name: 'bone_companion_distal_fibula', cropYFrac: [0.0, 0.42] },
      { id: 'FJ3385', name: 'bone_companion_talus' },
    ],
    arteries: [
      { id: 'FJ2130', name: 'artery_anterior_tibial' },
      { id: 'FJ2172', name: 'artery_posterior_tibial' },
    ],
    cropPadMeters: { x: 0.045, yLow: 0.055, yHigh: 0.015, z: 0.055 },
  },
];

async function ensureFile(filename) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const localPath = path.join(CACHE_DIR, filename);
  if (fs.existsSync(localPath) && fs.statSync(localPath).size > 0) {
    return localPath;
  }
  const url = `${RAW_BASE}/${filename}`;
  process.stdout.write(`Downloading ${filename}... `);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} downloading ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(localPath, buf);
  console.log(`${(buf.length / 1024).toFixed(0)} KB`);
  return localPath;
}

const chunkBuffers = new Map();
async function getChunkBuffer(chunkIdx) {
  if (chunkBuffers.has(chunkIdx)) return chunkBuffers.get(chunkIdx);
  const gzPath = await ensureFile(`body-${chunkIdx}.bin.gz`);
  const raw = zlib.gunzipSync(fs.readFileSync(gzPath));
  chunkBuffers.set(chunkIdx, raw);
  return raw;
}

function readPartMesh(part, chunkBuf) {
  const pos = new Float32Array(
    chunkBuf.buffer,
    chunkBuf.byteOffset + part.positions,
    part.vertexCount * 3,
  );
  const normI16 = new Int16Array(
    chunkBuf.buffer,
    chunkBuf.byteOffset + part.normals,
    part.vertexCount * 3,
  );
  const norm = new Float32Array(part.vertexCount * 3);
  for (let i = 0; i < normI16.length; i += 3) {
    const nx = normI16[i] / 32767;
    const ny = normI16[i + 1] / 32767;
    const nz = normI16[i + 2] / 32767;
    const len = Math.hypot(nx, ny, nz) || 1;
    norm[i] = nx / len;
    norm[i + 1] = ny / len;
    norm[i + 2] = nz / len;
  }
  const indices = new Uint32Array(
    chunkBuf.buffer,
    chunkBuf.byteOffset + part.indices,
    part.indexCount,
  );
  return {
    positions: new Float32Array(pos),
    normals: norm,
    indices: new Uint32Array(indices),
  };
}

function computeBounds(positions) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    const y = positions[i + 1];
    const z = positions[i + 2];
    if (x < min[0]) min[0] = x;
    if (y < min[1]) min[1] = y;
    if (z < min[2]) min[2] = z;
    if (x > max[0]) max[0] = x;
    if (y > max[1]) max[1] = y;
    if (z > max[2]) max[2] = z;
  }
  return { min, max };
}

/**
 * Keeps triangles whose centroid lies within the given AABB [min, max].
 * Compacts vertices cleanly so no orphaned vertices remain.
 */
function cropMeshToBox(mesh, boxMin, boxMax) {
  const { positions, normals, indices } = mesh;
  const keepTris = [];
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i] * 3;
    const b = indices[i + 1] * 3;
    const c = indices[i + 2] * 3;
    const cx = (positions[a] + positions[b] + positions[c]) / 3;
    const cy = (positions[a + 1] + positions[b + 1] + positions[c + 1]) / 3;
    const cz = (positions[a + 2] + positions[b + 2] + positions[c + 2]) / 3;
    if (
      cx >= boxMin[0] && cx <= boxMax[0] &&
      cy >= boxMin[1] && cy <= boxMax[1] &&
      cz >= boxMin[2] && cz <= boxMax[2]
    ) {
      keepTris.push(indices[i], indices[i + 1], indices[i + 2]);
    }
  }
  if (keepTris.length === 0) return null;

  const remap = new Map();
  const outPos = [];
  const outNorm = [];
  const outIdx = new Uint32Array(keepTris.length);
  for (let i = 0; i < keepTris.length; i++) {
    const oldV = keepTris[i];
    let newV = remap.get(oldV);
    if (newV === undefined) {
      newV = outPos.length / 3;
      remap.set(oldV, newV);
      outPos.push(positions[oldV * 3], positions[oldV * 3 + 1], positions[oldV * 3 + 2]);
      outNorm.push(normals[oldV * 3], normals[oldV * 3 + 1], normals[oldV * 3 + 2]);
    }
    outIdx[i] = newV;
  }
  return {
    positions: new Float32Array(outPos),
    normals: new Float32Array(outNorm),
    indices: outIdx,
  };
}

function cropMeshByYFrac(mesh, [fMin, fMax]) {
  const b = computeBounds(mesh.positions);
  const span = b.max[1] - b.min[1];
  const yMin = b.min[1] + span * fMin;
  const yMax = b.min[1] + span * fMax;
  return cropMeshToBox(mesh, [-Infinity, yMin, -Infinity], [Infinity, yMax, Infinity]);
}

/**
 * Generates cylindrical UVs so procedural Haversian cortical bone textures
 * map cleanly onto anatomical meshes without stretching.
 */
function generateCylindricalUVs(positions) {
  const count = positions.length / 3;
  const uvs = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    const x = positions[i * 3];
    const y = positions[i * 3 + 1];
    const z = positions[i * 3 + 2];
    const u = Math.atan2(x, z) / (Math.PI * 2) + 0.5;
    const v = y * 0.55 + 0.5;
    uvs[i * 2] = u;
    uvs[i * 2 + 1] = v;
  }
  return uvs;
}

/**
 * Writes a valid, minimal glTF 2.0 binary (.glb) containing named meshes.
 */
function buildGLB(namedMeshes, metadata) {
  const binChunks = [];
  let binLength = 0;

  const bufferViews = [];
  const accessors = [];
  const meshes = [];
  const nodes = [];

  const pushBuffer = (typedArray, target) => {
    const pad = (4 - (binLength % 4)) % 4;
    if (pad) {
      binChunks.push(Buffer.alloc(pad));
      binLength += pad;
    }
    const byteOffset = binLength;
    const buf = Buffer.from(typedArray.buffer, typedArray.byteOffset, typedArray.byteLength);
    binChunks.push(buf);
    binLength += buf.length;
    const viewIndex = bufferViews.length;
    const view = { buffer: 0, byteOffset, byteLength: buf.length };
    if (target) view.target = target;
    bufferViews.push(view);
    return viewIndex;
  };

  for (const item of namedMeshes) {
    const { name, positions, normals, uvs, indices } = item;
    const vCount = positions.length / 3;
    const bounds = computeBounds(positions);

    const posView = pushBuffer(positions, 34962);
    const posAcc = accessors.length;
    accessors.push({
      bufferView: posView,
      componentType: 5126, // FLOAT
      count: vCount,
      type: 'VEC3',
      min: bounds.min,
      max: bounds.max,
    });

    const normView = pushBuffer(normals, 34962);
    const normAcc = accessors.length;
    accessors.push({
      bufferView: normView,
      componentType: 5126,
      count: vCount,
      type: 'VEC3',
    });

    const uvView = pushBuffer(uvs, 34962);
    const uvAcc = accessors.length;
    accessors.push({
      bufferView: uvView,
      componentType: 5126,
      count: vCount,
      type: 'VEC2',
    });

    const useU16 = vCount <= 65535;
    const idxArray = useU16 ? Uint16Array.from(indices) : indices;
    const idxView = pushBuffer(idxArray, 34963);
    const idxAcc = accessors.length;
    accessors.push({
      bufferView: idxView,
      componentType: useU16 ? 5123 : 5125, // UNSIGNED_SHORT or UNSIGNED_INT
      count: idxArray.length,
      type: 'SCALAR',
    });

    const meshIndex = meshes.length;
    meshes.push({
      name,
      primitives: [
        {
          attributes: {
            POSITION: posAcc,
            NORMAL: normAcc,
            TEXCOORD_0: uvAcc,
          },
          indices: idxAcc,
          mode: 4, // TRIANGLES
        },
      ],
    });
    nodes.push({ name, mesh: meshIndex });
  }

  const binPad = (4 - (binLength % 4)) % 4;
  if (binPad) {
    binChunks.push(Buffer.alloc(binPad));
    binLength += binPad;
  }
  const binBuffer = Buffer.concat(binChunks);

  const gltf = {
    asset: {
      version: '2.0',
      generator: 'erortho-extract-anatomy-glb',
      copyright:
        'BodyParts3D 4.0, (c) The Database Center for Life Science (DBCLS), CC BY 4.0; adapted from ashemag/human-atlas',
      extras: metadata,
    },
    scene: 0,
    scenes: [{ name: metadata.archetype, nodes: nodes.map((_, i) => i) }],
    nodes,
    meshes,
    buffers: [{ byteLength: binBuffer.length }],
    bufferViews,
    accessors,
  };

  let jsonBuf = Buffer.from(JSON.stringify(gltf), 'utf8');
  const jsonPad = (4 - (jsonBuf.length % 4)) % 4;
  if (jsonPad) {
    jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc(jsonPad, 0x20)]);
  }

  const totalLength = 12 + 8 + jsonBuf.length + 8 + binBuffer.length;
  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546c67, 0); // 'glTF'
  header.writeUInt32LE(2, 4); // version 2
  header.writeUInt32LE(totalLength, 8);

  const jsonHeader = Buffer.alloc(8);
  jsonHeader.writeUInt32LE(jsonBuf.length, 0);
  jsonHeader.writeUInt32LE(0x4e4f534a, 4); // 'JSON'

  const binHeader = Buffer.alloc(8);
  binHeader.writeUInt32LE(binBuffer.length, 0);
  binHeader.writeUInt32LE(0x004e4942, 4); // 'BIN\0'

  return Buffer.concat([header, jsonHeader, jsonBuf, binHeader, binBuffer]);
}

async function main() {
  const atlasPath = await ensureFile('atlas.json');
  const atlas = JSON.parse(fs.readFileSync(atlasPath, 'utf8'));
  const byId = new Map(atlas.parts.map((p) => [p.id, p]));

  fs.mkdirSync(OUT_DIR, { recursive: true });

  for (const recipe of ARCHETYPE_RECIPES) {
    const primaryPart = byId.get(recipe.primary.id);
    if (!primaryPart) throw new Error(`Missing primary part ${recipe.primary.id}`);
    const primaryChunk = await getChunkBuffer(primaryPart.chunk);
    let primaryMesh = readPartMesh(primaryPart, primaryChunk);
    if (recipe.primary.cropYFrac) {
      primaryMesh = cropMeshByYFrac(primaryMesh, recipe.primary.cropYFrac);
    }
    if (!primaryMesh) throw new Error(`Empty primary mesh for ${recipe.archetype}`);

    const pBounds = computeBounds(primaryMesh.positions);
    const pad = recipe.cropPadMeters;
    const regionMin = [
      pBounds.min[0] - pad.x,
      pBounds.min[1] - pad.yLow,
      pBounds.min[2] - pad.z,
    ];
    const regionMax = [
      pBounds.max[0] + pad.x,
      pBounds.max[1] + pad.yHigh,
      pBounds.max[2] + pad.z,
    ];

    const extracted = [{ name: recipe.primary.name, mesh: primaryMesh }];

    for (const comp of recipe.companions) {
      const part = byId.get(comp.id);
      if (!part) throw new Error(`Missing companion part ${comp.id}`);
      const buf = await getChunkBuffer(part.chunk);
      let m = readPartMesh(part, buf);
      if (comp.cropYFrac) m = cropMeshByYFrac(m, comp.cropYFrac);
      if (comp.cropToRegion && m) m = cropMeshToBox(m, regionMin, regionMax);
      if (m) extracted.push({ name: comp.name, mesh: m });
    }

    for (const art of recipe.arteries) {
      const part = byId.get(art.id);
      if (!part) continue;
      const buf = await getChunkBuffer(part.chunk);
      const m = cropMeshToBox(readPartMesh(part, buf), regionMin, regionMax);
      if (m) extracted.push({ name: art.name, mesh: m });
    }

    // Compute normalization transform from primary + companion bones (so vessels don't skew centering)
    const boneMin = [Infinity, Infinity, Infinity];
    const boneMax = [-Infinity, -Infinity, -Infinity];
    for (const item of extracted) {
      if (!item.name.startsWith('bone_')) continue;
      const b = computeBounds(item.mesh.positions);
      for (let a = 0; a < 3; a++) {
        if (b.min[a] < boneMin[a]) boneMin[a] = b.min[a];
        if (b.max[a] > boneMax[a]) boneMax[a] = b.max[a];
      }
    }

    const cx = (boneMin[0] + boneMax[0]) / 2;
    const cy = (boneMin[1] + boneMax[1]) / 2;
    const cz = (boneMin[2] + boneMax[2]) / 2;
    const maxExtent = Math.max(
      boneMax[1] - boneMin[1],
      (boneMax[0] - boneMin[0]) * 0.9,
      (boneMax[2] - boneMin[2]) * 0.9,
    );
    const scale = recipe.targetHeight / (maxExtent || 1);

    const glbMeshes = [];
    let totalTris = 0;
    for (const item of extracted) {
      const pos = item.mesh.positions;
      const outPos = new Float32Array(pos.length);
      for (let i = 0; i < pos.length; i += 3) {
        outPos[i] = (pos[i] - cx) * scale;
        outPos[i + 1] = (pos[i + 1] - cy) * scale;
        outPos[i + 2] = (pos[i + 2] - cz) * scale;
      }
      const uvs = generateCylindricalUVs(outPos);
      totalTris += item.mesh.indices.length / 3;
      glbMeshes.push({
        name: item.name,
        positions: outPos,
        normals: item.mesh.normals,
        uvs,
        indices: item.mesh.indices,
      });
    }

    const glb = buildGLB(glbMeshes, {
      archetype: recipe.archetype,
      source: 'BodyParts3D 4.0 (DBCLS) via ashemag/human-atlas',
      license: 'CC-BY-4.0',
      parts: extracted.map((e) => e.name),
    });

    const outPath = path.join(OUT_DIR, `${recipe.archetype}.glb`);
    fs.writeFileSync(outPath, glb);
    console.log(
      `✓ ${recipe.archetype}.glb — ${glbMeshes.length} meshes, ${totalTris} tris, ${(glb.length / 1024).toFixed(1)} KB`,
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
