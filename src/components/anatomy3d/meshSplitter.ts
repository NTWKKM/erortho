import * as THREE from 'three';

export interface SplitPlaneOptions {
  /** X origin for the fracture plane (allows oblique/vertical cuts through neck or horizontal clavicle) */
  planeX?: number;
  /** Deterministic cortical serration amplitude orthogonal to the cut plane (0 = flat mathematical plane) */
  jaggedness?: number;
  /** Deterministic frequency multiplier for cortical serration */
  jaggedFreq?: number;
  /** Deterministic phase seed so each fracture subtype has a consistent organic break line */
  seed?: number;
  /** Whether to generate solid cross-sectional end-caps for proximal & distal faces */
  buildCaps?: boolean;
}

export interface SplitMeshResult {
  /** Geometry on the >= 0 side of the fracture surface (proximal / anchored) */
  proximal: THREE.BufferGeometry;
  /** Geometry on the < 0 side of the fracture surface (distal / displaced) */
  distal: THREE.BufferGeometry;
  /** Solid cross-sectional cancellous cap on the proximal fragment */
  proximalCap: THREE.BufferGeometry;
  /** Solid cross-sectional cancellous cap on the distal fragment */
  distalCap: THREE.BufferGeometry;
  /** Line-segment pairs [x1,y1,z1, x2,y2,z2, ...] tracing the cortical break */
  cutSegments: Float32Array;
  /** Centroid of the cut line (useful for placing comminution shards, physis, and rotation pivot) */
  cutCenter: THREE.Vector3;
}

interface Vertex {
  px: number;
  py: number;
  pz: number;
  nx: number;
  ny: number;
  nz: number;
  u: number;
  v: number;
}

interface MeshAccumulator {
  pos: number[];
  norm: number[];
  uv: number[];
}

function pushTri(acc: MeshAccumulator, a: Vertex, b: Vertex, c: Vertex): void {
  acc.pos.push(a.px, a.py, a.pz, b.px, b.py, b.pz, c.px, c.py, c.pz);
  acc.norm.push(a.nx, a.ny, a.nz, b.nx, b.ny, b.nz, c.nx, c.ny, c.nz);
  acc.uv.push(a.u, a.v, b.u, b.v, c.u, c.v);
}

function lerpVertex(a: Vertex, b: Vertex, t: number): Vertex {
  const nx = a.nx + (b.nx - a.nx) * t;
  const ny = a.ny + (b.ny - a.ny) * t;
  const nz = a.nz + (b.nz - a.nz) * t;
  const len = Math.hypot(nx, ny, nz) || 1;
  return {
    px: a.px + (b.px - a.px) * t,
    py: a.py + (b.py - a.py) * t,
    pz: a.pz + (b.pz - a.pz) * t,
    nx: nx / len,
    ny: ny / len,
    nz: nz / len,
    u: a.u + (b.u - a.u) * t,
    v: a.v + (b.v - a.v) * t,
  };
}

function finalizeGeometry(acc: MeshAccumulator): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(acc.pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(acc.norm, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(acc.uv, 2));
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Deterministic, C0-continuous multi-harmonic cortical crack displacement.
 * Depends strictly on 3D position (x, y, z) so shared edges between adjacent
 * triangles evaluate to the exact same signed distance with zero cracks/holes.
 */
function fractureJitter(
  x: number,
  y: number,
  z: number,
  amp: number,
  freq: number,
  seed: number,
): number {
  if (amp <= 0) return 0;
  const s1 = Math.sin(x * 7.4 * freq + z * 5.9 * freq + seed * 1.7);
  const s2 = Math.cos(z * 11.3 * freq - y * 6.2 * freq + seed * 3.1) * 0.55;
  const s3 = Math.sin((x - z) * 16.5 * freq + y * 9.1 * freq + seed * 5.3) * 0.28;
  return (s1 + s2 + s3) * (amp / 1.83);
}

/**
 * Builds solid cross-sectional fracture end-caps from cutSegments around cutCenter.
 * Uses tangent basis (uAxis, vAxis) orthogonal to the fracture plane normal so
 * every cut segment fans cleanly to the centroid with outward-facing normals
 * (proximalCap faces -planeNormal; distalCap faces +planeNormal).
 */
function buildEndCaps3D(
  segs: number[],
  cutCenter: THREE.Vector3,
  normalX: number,
  normalY: number,
  normalZ: number,
  jaggedness: number,
): { proximalCap: THREE.BufferGeometry; distalCap: THREE.BufferGeometry } {
  const proxCap: MeshAccumulator = { pos: [], norm: [], uv: [] };
  const distCap: MeshAccumulator = { pos: [], norm: [], uv: [] };

  if (segs.length < 18) {
    return {
      proximalCap: finalizeGeometry(proxCap),
      distalCap: finalizeGeometry(distCap),
    };
  }

  // Orthonormal right-handed tangent basis (uAxis, vAxis) on the 3D cut plane
  // such that uAxis x vAxis = normal.
  const refX = Math.abs(normalZ) < 0.9 ? 0 : 1;
  const refY = 0;
  const refZ = Math.abs(normalZ) < 0.9 ? 1 : 0;

  let uX = refY * normalZ - refZ * normalY;
  let uY = refZ * normalX - refX * normalZ;
  let uZ = refX * normalY - refY * normalX;
  const uLen = Math.hypot(uX, uY, uZ) || 1;
  uX /= uLen;
  uY /= uLen;
  uZ /= uLen;

  const vX = normalY * uZ - normalZ * uY;
  const vY = normalZ * uX - normalX * uZ;
  const vZ = normalX * uY - normalY * uX;

  // Slight organic recession/relief at the cancellous center so the interior reads textured
  const centerRelief = Math.min(0.018, jaggedness * 0.45);
  const uvScale = 2.4;

  // Chain cut segments into closed 2D loops in the cut-plane tangent basis (u, v)
  interface LoopPoint {
    u: number;
    v: number;
    px: number;
    py: number;
    pz: number;
  }

  const quantizeKey = (u: number, v: number) => `${Math.round(u * 1000)},${Math.round(v * 1000)}`;
  const toPoint = (x: number, y: number, z: number): LoopPoint => {
    const dx = x - cutCenter.x;
    const dy = y - cutCenter.y;
    const dz = z - cutCenter.z;
    return {
      u: dx * uX + dy * uY + dz * uZ,
      v: dx * vX + dy * vY + dz * vZ,
      px: x,
      py: y,
      pz: z,
    };
  };

  interface Edge {
    a: LoopPoint;
    b: LoopPoint;
    aKey: string;
    bKey: string;
    used: boolean;
  }

  const edges: Edge[] = [];
  const adj = new Map<string, number[]>();
  const addAdj = (k: string, idx: number) => {
    let list = adj.get(k);
    if (!list) {
      list = [];
      adj.set(k, list);
    }
    list.push(idx);
  };

  for (let i = 0; i < segs.length; i += 6) {
    const x1 = segs[i];
    const y1 = segs[i + 1];
    const z1 = segs[i + 2];
    const x2 = segs[i + 3];
    const y2 = segs[i + 4];
    const z2 = segs[i + 5];
    const segLenSq = (x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1) + (z2 - z1) * (z2 - z1);
    if (segLenSq < 1e-9) continue;

    const a = toPoint(x1, y1, z1);
    const b = toPoint(x2, y2, z2);
    const aKey = quantizeKey(a.u, a.v);
    const bKey = quantizeKey(b.u, b.v);
    if (aKey === bKey) continue;

    const idx = edges.length;
    edges.push({ a, b, aKey, bKey, used: false });
    addAdj(aKey, idx);
    addAdj(bKey, idx);
  }

  const loops: LoopPoint[][] = [];
  for (let i = 0; i < edges.length; i++) {
    if (edges[i].used) continue;
    const startEdge = edges[i];
    startEdge.used = true;
    const loop: LoopPoint[] = [startEdge.a];
    let curPt = startEdge.b;
    let curKey = startEdge.bKey;
    const startKey = startEdge.aKey;

    while (curKey !== startKey) {
      loop.push(curPt);
      const candidates = adj.get(curKey);
      if (!candidates) break;
      let nextIdx = -1;
      for (const ci of candidates) {
        if (!edges[ci].used) {
          nextIdx = ci;
          break;
        }
      }
      if (nextIdx < 0) break;
      const e = edges[nextIdx];
      e.used = true;
      if (e.aKey === curKey) {
        curPt = e.b;
        curKey = e.bKey;
      } else {
        curPt = e.a;
        curKey = e.aKey;
      }
    }

    if (loop.length >= 3 && curKey === startKey) {
      loops.push(loop);
    }
  }

  const signedArea = (loop: LoopPoint[]): number => {
    let sum = 0;
    for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
      sum += loop[j].u * loop[i].v - loop[i].u * loop[j].v;
    }
    return sum * 0.5;
  };

  const pointInLoop = (pt: LoopPoint, loop: LoopPoint[]): boolean => {
    let inside = false;
    for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
      const xi = loop[i].u;
      const yi = loop[i].v;
      const xj = loop[j].u;
      const yj = loop[j].v;
      const intersect =
        yi > pt.v !== yj > pt.v &&
        pt.u < ((xj - xi) * (pt.v - yi)) / (yj - yi + 1e-12) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  };

  // Fallback to simple centroid fan only if no closed loops could be chained
  if (loops.length === 0) {
    const proxCenterX = cutCenter.x + normalX * centerRelief;
    const proxCenterY = cutCenter.y + normalY * centerRelief;
    const proxCenterZ = cutCenter.z + normalZ * centerRelief;
    const distCenterX = cutCenter.x - normalX * centerRelief;
    const distCenterY = cutCenter.y - normalY * centerRelief;
    const distCenterZ = cutCenter.z - normalZ * centerRelief;

    for (const e of edges) {
      const cross2d = e.a.u * e.b.v - e.a.v * e.b.u;
      if (Math.abs(cross2d) < 1e-8) continue;
      const a = cross2d > 0 ? e.a : e.b;
      const b = cross2d > 0 ? e.b : e.a;
      const dC: Vertex = { px: distCenterX, py: distCenterY, pz: distCenterZ, nx: normalX, ny: normalY, nz: normalZ, u: 0.5, v: 0.5 };
      const dA: Vertex = { px: a.px, py: a.py, pz: a.pz, nx: normalX, ny: normalY, nz: normalZ, u: a.u * uvScale + 0.5, v: a.v * uvScale + 0.5 };
      const dB: Vertex = { px: b.px, py: b.py, pz: b.pz, nx: normalX, ny: normalY, nz: normalZ, u: b.u * uvScale + 0.5, v: b.v * uvScale + 0.5 };
      pushTri(distCap, dC, dA, dB);
      const pC: Vertex = { px: proxCenterX, py: proxCenterY, pz: proxCenterZ, nx: -normalX, ny: -normalY, nz: -normalZ, u: 0.5, v: 0.5 };
      const pA: Vertex = { px: a.px, py: a.py, pz: a.pz, nx: -normalX, ny: -normalY, nz: -normalZ, u: a.u * uvScale + 0.5, v: a.v * uvScale + 0.5 };
      const pB: Vertex = { px: b.px, py: b.py, pz: b.pz, nx: -normalX, ny: -normalY, nz: -normalZ, u: b.u * uvScale + 0.5, v: b.v * uvScale + 0.5 };
      pushTri(proxCap, pC, pB, pA);
    }

    return {
      proximalCap: finalizeGeometry(proxCap),
      distalCap: finalizeGeometry(distCap),
    };
  }

  // Classify outer loops vs holes by nesting depth (even = outer, odd = hole)
  const sortedLoops = loops
    .map((pts) => ({ pts, absArea: Math.abs(signedArea(pts)) }))
    .sort((a, b) => b.absArea - a.absArea);

  const depths = sortedLoops.map((_, idx) => {
    let depth = 0;
    const sample = sortedLoops[idx].pts[0];
    for (let j = 0; j < sortedLoops.length; j++) {
      if (j === idx) continue;
      if (sortedLoops[j].absArea > sortedLoops[idx].absArea && pointInLoop(sample, sortedLoops[j].pts)) {
        depth++;
      }
    }
    return depth;
  });

  // Ensure CCW winding for outers and CW for holes before triangulation
  const toVec2 = (loop: LoopPoint[], wantCCW: boolean): THREE.Vector2[] => {
    const area = signedArea(loop);
    const ordered = (wantCCW ? area >= 0 : area <= 0) ? loop : [...loop].reverse();
    return ordered.map((p) => new THREE.Vector2(p.u, p.v));
  };

  for (let i = 0; i < sortedLoops.length; i++) {
    if (depths[i] % 2 !== 0) continue; // hole handled with its direct parent outer loop
    const outerPts = signedArea(sortedLoops[i].pts) >= 0 ? sortedLoops[i].pts : [...sortedLoops[i].pts].reverse();
    const outerContour = toVec2(outerPts, true);
    const holeLoops: LoopPoint[][] = [];
    const holeContours: THREE.Vector2[][] = [];

    for (let h = 0; h < sortedLoops.length; h++) {
      if (depths[h] === depths[i] + 1 && pointInLoop(sortedLoops[h].pts[0], outerPts)) {
        const holePts = signedArea(sortedLoops[h].pts) <= 0 ? sortedLoops[h].pts : [...sortedLoops[h].pts].reverse();
        holeLoops.push(holePts);
        holeContours.push(toVec2(holePts, true).reverse());
      }
    }

    const allPts: LoopPoint[] = [...outerPts];
    for (const hl of holeLoops) {
      allPts.push(...hl);
    }

    const faces = THREE.ShapeUtils.triangulateShape(outerContour, holeContours);
    for (const [ia, ib, ic] of faces) {
      const a = allPts[ia];
      const b = allPts[ib];
      const c = allPts[ic];
      if (!a || !b || !c) continue;

      const dA: Vertex = { px: a.px, py: a.py, pz: a.pz, nx: normalX, ny: normalY, nz: normalZ, u: a.u * uvScale + 0.5, v: a.v * uvScale + 0.5 };
      const dB: Vertex = { px: b.px, py: b.py, pz: b.pz, nx: normalX, ny: normalY, nz: normalZ, u: b.u * uvScale + 0.5, v: b.v * uvScale + 0.5 };
      const dC: Vertex = { px: c.px, py: c.py, pz: c.pz, nx: normalX, ny: normalY, nz: normalZ, u: c.u * uvScale + 0.5, v: c.v * uvScale + 0.5 };
      pushTri(distCap, dA, dB, dC);

      const pA: Vertex = { px: a.px, py: a.py, pz: a.pz, nx: -normalX, ny: -normalY, nz: -normalZ, u: a.u * uvScale + 0.5, v: a.v * uvScale + 0.5 };
      const pB: Vertex = { px: b.px, py: b.py, pz: b.pz, nx: -normalX, ny: -normalY, nz: -normalZ, u: b.u * uvScale + 0.5, v: b.v * uvScale + 0.5 };
      const pC: Vertex = { px: c.px, py: c.py, pz: c.pz, nx: -normalX, ny: -normalY, nz: -normalZ, u: c.u * uvScale + 0.5, v: c.v * uvScale + 0.5 };
      pushTri(proxCap, pA, pC, pB);
    }
  }

  return {
    proximalCap: finalizeGeometry(proxCap),
    distalCap: finalizeGeometry(distCap),
  };
}

/**
 * Splits a BufferGeometry along an arbitrary 3D fracture plane defined by (origin, normal):
 *   signedDist(x, y, z) = dot(p - origin, normalize(normal)) + jitter(x, y, z)
 *
 * Triangles with signedDist >= 0 go into `proximal`; triangles with signedDist < 0
 * go into `distal`. Supports coronal, sagittal, transverse, and 3D oblique fracture cuts.
 */
export function splitGeometryByPlane3D(
  source: THREE.BufferGeometry,
  origin: [number, number, number],
  normal: [number, number, number],
  options: Omit<SplitPlaneOptions, 'planeX'> = {},
): SplitMeshResult {
  const posAttr = source.getAttribute('position');
  if (!posAttr || posAttr.count === 0) {
    return {
      proximal: new THREE.BufferGeometry(),
      distal: new THREE.BufferGeometry(),
      proximalCap: new THREE.BufferGeometry(),
      distalCap: new THREE.BufferGeometry(),
      cutSegments: new Float32Array(0),
      cutCenter: new THREE.Vector3(origin[0], origin[1], origin[2]),
    };
  }

  let normAttr = source.getAttribute('normal');
  if (!normAttr) {
    source.computeVertexNormals();
    normAttr = source.getAttribute('normal');
  }
  const uvAttr = source.getAttribute('uv');
  const indexAttr = source.getIndex();

  const [ox, oy, oz] = origin;
  const nLen = Math.hypot(normal[0], normal[1], normal[2]) || 1;
  const normalX = normal[0] / nLen;
  const normalY = normal[1] / nLen;
  const normalZ = normal[2] / nLen;

  const jaggedness = options.jaggedness ?? 0;
  const jaggedFreq = options.jaggedFreq ?? 1.0;
  const seed = options.seed ?? 1.37;
  const shouldBuildCaps = options.buildCaps ?? true;

  const signedDist = (v: Vertex) =>
    (v.px - ox) * normalX +
    (v.py - oy) * normalY +
    (v.pz - oz) * normalZ +
    fractureJitter(v.px, v.py, v.pz, jaggedness, jaggedFreq, seed);

  const readVertex = (idx: number): Vertex => ({
    px: posAttr.getX(idx),
    py: posAttr.getY(idx),
    pz: posAttr.getZ(idx),
    nx: normAttr ? normAttr.getX(idx) : 0,
    ny: normAttr ? normAttr.getY(idx) : 1,
    nz: normAttr ? normAttr.getZ(idx) : 0,
    u: uvAttr ? uvAttr.getX(idx) : 0,
    v: uvAttr ? uvAttr.getY(idx) : 0,
  });

  const prox: MeshAccumulator = { pos: [], norm: [], uv: [] };
  const dist: MeshAccumulator = { pos: [], norm: [], uv: [] };
  const segs: number[] = [];

  const triCount = indexAttr ? Math.floor(indexAttr.count / 3) : Math.floor(posAttr.count / 3);

  for (let t = 0; t < triCount; t++) {
    const i0 = indexAttr ? indexAttr.getX(t * 3) : t * 3;
    const i1 = indexAttr ? indexAttr.getX(t * 3 + 1) : t * 3 + 1;
    const i2 = indexAttr ? indexAttr.getX(t * 3 + 2) : t * 3 + 2;

    const verts: [Vertex, Vertex, Vertex] = [readVertex(i0), readVertex(i1), readVertex(i2)];
    const d: [number, number, number] = [
      signedDist(verts[0]),
      signedDist(verts[1]),
      signedDist(verts[2]),
    ];

    const posCount = (d[0] >= 0 ? 1 : 0) + (d[1] >= 0 ? 1 : 0) + (d[2] >= 0 ? 1 : 0);

    if (posCount === 3) {
      pushTri(prox, verts[0], verts[1], verts[2]);
      continue;
    }
    if (posCount === 0) {
      pushTri(dist, verts[0], verts[1], verts[2]);
      continue;
    }

    // Rotate indices so vertex `a` is the lone vertex on its side,
    // preserving original counter-clockwise winding (a -> b -> c).
    const loneIsProx = posCount === 1;
    let loneIdx = 0;
    for (let k = 0; k < 3; k++) {
      if ((d[k] >= 0) === loneIsProx) {
        loneIdx = k;
        break;
      }
    }

    const a = verts[loneIdx];
    const b = verts[(loneIdx + 1) % 3];
    const c = verts[(loneIdx + 2) % 3];
    const da = d[loneIdx];
    const db = d[(loneIdx + 1) % 3];
    const dc = d[(loneIdx + 2) % 3];

    const tAB = da / (da - db || 1e-8);
    const tAC = da / (da - dc || 1e-8);
    const pAB = lerpVertex(a, b, Math.max(0, Math.min(1, tAB)));
    const pAC = lerpVertex(a, c, Math.max(0, Math.min(1, tAC)));

    const loneAcc = loneIsProx ? prox : dist;
    const pairAcc = loneIsProx ? dist : prox;

    pushTri(loneAcc, a, pAB, pAC);
    pushTri(pairAcc, pAB, b, c);
    pushTri(pairAcc, pAB, c, pAC);

    segs.push(pAB.px, pAB.py, pAB.pz, pAC.px, pAC.py, pAC.pz);
  }

  const cutCenter = new THREE.Vector3(ox, oy, oz);
  if (segs.length >= 6) {
    let sx = 0;
    let sy = 0;
    let sz = 0;
    const pts = segs.length / 3;
    for (let i = 0; i < segs.length; i += 3) {
      sx += segs[i];
      sy += segs[i + 1];
      sz += segs[i + 2];
    }
    cutCenter.set(sx / pts, sy / pts, sz / pts);
  }

  const caps = shouldBuildCaps
    ? buildEndCaps3D(segs, cutCenter, normalX, normalY, normalZ, jaggedness)
    : {
        proximalCap: new THREE.BufferGeometry(),
        distalCap: new THREE.BufferGeometry(),
      };

  return {
    proximal: finalizeGeometry(prox),
    distal: finalizeGeometry(dist),
    proximalCap: caps.proximalCap,
    distalCap: caps.distalCap,
    cutSegments: new Float32Array(segs),
    cutCenter,
  };
}

/**
 * Splits a BufferGeometry along an oblique XY fracture plane:
 *   signedDist(x, y, z) = (y - planeY) * cos(angleZ) - (x - planeX) * sin(angleZ) + jitter(x, y, z)
 */
export function splitGeometryByPlane(
  source: THREE.BufferGeometry,
  planeY: number,
  angleZ = 0,
  options: SplitPlaneOptions = {},
): SplitMeshResult {
  const planeX = options.planeX ?? 0;
  return splitGeometryByPlane3D(
    source,
    [planeX, planeY, 0],
    [-Math.sin(angleZ), Math.cos(angleZ), 0],
    options,
  );
}

/**
 * Performs a secondary sagittal/vertical split on an articular fragment (e.g.,
 * Schatzker tibial plateau split, AO 13C T/Y distal humerus, Barton/Die-punch,
 * Salter-Harris III/IV) so the joint surface visibly separates with a step-off.
 */
export function splitArticularFragment(
  fragment: THREE.BufferGeometry,
  cutCenter: THREE.Vector3,
  jaggedness = 0.025,
  seed = 4.2,
): SplitMeshResult {
  // Near-vertical split passing through the articular fragment centroid along X
  const splitAngle = Math.PI / 2 - 0.14;
  return splitGeometryByPlane(fragment, cutCenter.y, splitAngle, {
    planeX: cutCenter.x,
    jaggedness,
    jaggedFreq: 1.35,
    seed,
    buildCaps: true,
  });
}

/**
 * Applies authentic pediatric cortical deformations (torus/buckle, greenstick bend,
 * or plastic bowing) directly to a cloned real bone BufferGeometry without severing
 * it into floating detached halves.
 */
export function deformBoneGeometry(
  source: THREE.BufferGeometry,
  mode: 'torus' | 'greenstick' | 'plastic',
  planeY: number,
  bendDirX = 1,
): THREE.BufferGeometry {
  const geo = source.clone();
  const pos = geo.getAttribute('position');
  if (!pos || pos.count === 0) return geo;

  geo.computeBoundingBox();
  const box = geo.boundingBox ?? new THREE.Box3();
  const centerX = (box.min.x + box.max.x) * 0.5;
  const centerZ = (box.min.z + box.max.z) * 0.5;
  const spanY = Math.max(0.4, box.max.y - box.min.y);
  const dir = bendDirX >= 0 ? 1 : -1;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const dy = y - planeY;

    if (mode === 'torus') {
      // Circumferential localized cortical impaction bulge + subtle compression
      const band = Math.exp(-(dy * dy) / 0.018);
      const radialBoost = 1 + 0.28 * band;
      x = centerX + (x - centerX) * radialBoost;
      z = centerZ + (z - centerZ) * radialBoost;
      y -= Math.tanh(dy * 5) * 0.03 * band;
    } else if (mode === 'greenstick') {
      // Hinge bend below planeY around intact compression cortex; tension cortex opens
      if (dy < 0) {
        const bendAngle = 0.24 * dir * Math.min(1, Math.abs(dy) / 0.25);
        const rx = x - centerX;
        const ry = dy;
        const cosB = Math.cos(bendAngle);
        const sinB = Math.sin(bendAngle);
        x = centerX + rx * cosB - ry * sinB;
        y = planeY + rx * sinB + ry * cosB;
      }
    } else if (mode === 'plastic') {
      // Smooth global diaphyseal bow peaking at planeY
      const normY = Math.max(-1, Math.min(1, dy / (spanY * 0.5)));
      const bow = (1 - normY * normY) * 0.19 * dir;
      x += bow;
    }

    pos.setXYZ(i, x, y, z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Builds an irregular, faceted cortical bone wedge/butterfly fragment rather than
 * a regular geometric primitive, for believable comminuted fracture rendering.
 */
export function buildCorticalWedgeGeometry(radius = 0.11, seed = 1): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(radius, 1);
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n =
      0.72 +
      0.32 * Math.sin(x * 19 + seed * 2.1) * Math.cos(y * 17 - seed * 1.3) +
      0.18 * Math.sin(z * 23 + seed * 3.7);
    // Flatten slightly into a cortical splinter/wedge shape
    pos.setXYZ(i, x * n * 1.25, y * n * 0.58, z * n * 0.72);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Applies authentic anterior vertebral body wedge compression (AO A1):
 * Posterior vertebral wall & posterior elements (z <= zHinge) keep 100% height,
 * while the anterior superior vertebral body (z > zHinge) collapses downward
 * into a radiographic wedge deformity with subtle anterior cortical buckling.
 */
export function deformVertebraWedge(
  source: THREE.BufferGeometry,
  compressionRatio = 0.42,
): THREE.BufferGeometry {
  const geo = source.clone();
  const pos = geo.getAttribute('position');
  if (!pos || pos.count === 0) return geo;

  geo.computeBoundingBox();
  const box = geo.boundingBox ?? new THREE.Box3();
  const minY = box.min.y;
  const maxY = box.max.y;
  const maxZ = box.max.z;
  // Vertebral body sits anteriorly (+Z); pedicles/posterior wall sit near z ~ 0
  const zHinge = 0.05;
  const zSpan = Math.max(0.2, maxZ - zHinge);
  const bodyMinY = minY + (maxY - minY) * 0.35;
  const bodyHeight = Math.max(0.2, maxY - bodyMinY);
  const ratio = Math.max(0.08, Math.min(0.65, compressionRatio));

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    if (z > zHinge && y > bodyMinY) {
      const zFrac = Math.min(1, (z - zHinge) / zSpan);
      const yFrac = Math.min(1, (y - bodyMinY) / bodyHeight);
      // Superior anterior endplate drops proportionally to anterior lever arm
      const drop = bodyHeight * ratio * zFrac * yFrac;
      y -= drop;
      // Subtle anterior cortical crush bulge near the compressed superior rim
      const bulge = Math.sin(yFrac * Math.PI) * 0.055 * ratio * zFrac;
      z += bulge;
    }

    pos.setXYZ(i, x, y, z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

