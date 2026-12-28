import * as THREE from 'three';

export interface SplitMeshResult {
  /** Geometry on the >= 0 side of the fracture plane (proximal / anchored) */
  proximal: THREE.BufferGeometry;
  /** Geometry on the < 0 side of the fracture plane (distal / displaced) */
  distal: THREE.BufferGeometry;
  /** Line-segment pairs [x1,y1,z1, x2,y2,z2, ...] tracing the cortical break */
  cutSegments: Float32Array;
  /** Centroid of the cut line (useful for placing comminution shards / physis) */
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
 * Splits a BufferGeometry along an oblique fracture plane defined by:
 *   signedDist(x, y) = (y - planeY) * cos(angleZ) - x * sin(angleZ)
 *
 * Triangles with signedDist >= 0 go into `proximal`; triangles with signedDist < 0
 * go into `distal`. Straddling triangles are cleanly subdivided preserving winding
 * order, interpolated normals, and UVs.
 */
export function splitGeometryByPlane(
  source: THREE.BufferGeometry,
  planeY: number,
  angleZ = 0,
): SplitMeshResult {
  const posAttr = source.getAttribute('position');
  if (!posAttr || posAttr.count === 0) {
    return {
      proximal: new THREE.BufferGeometry(),
      distal: new THREE.BufferGeometry(),
      cutSegments: new Float32Array(0),
      cutCenter: new THREE.Vector3(0, planeY, 0),
    };
  }

  let normAttr = source.getAttribute('normal');
  if (!normAttr) {
    source.computeVertexNormals();
    normAttr = source.getAttribute('normal');
  }
  const uvAttr = source.getAttribute('uv');
  const indexAttr = source.getIndex();

  const cosA = Math.cos(angleZ);
  const sinA = Math.sin(angleZ);
  const signedDist = (v: Vertex) => (v.py - planeY) * cosA - v.px * sinA;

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

    // 1 triangle on the lone side: (a, pAB, pAC)
    pushTri(loneAcc, a, pAB, pAC);
    // 2 triangles on the pair side: (pAB, b, c) and (pAB, c, pAC)
    pushTri(pairAcc, pAB, b, c);
    pushTri(pairAcc, pAB, c, pAC);

    segs.push(pAB.px, pAB.py, pAB.pz, pAC.px, pAC.py, pAC.pz);
  }

  const cutCenter = new THREE.Vector3(0, planeY, 0);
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

  return {
    proximal: finalizeGeometry(prox),
    distal: finalizeGeometry(dist),
    cutSegments: new Float32Array(segs),
    cutCenter,
  };
}
