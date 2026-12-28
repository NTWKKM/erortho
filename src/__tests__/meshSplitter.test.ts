import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  buildCorticalWedgeGeometry,
  deformBoneGeometry,
  splitArticularFragment,
  splitGeometryByPlane,
} from '../components/anatomy3d/meshSplitter';

describe('splitGeometryByPlane', () => {
  it('splits a cylinder cleanly across a horizontal fracture plane and generates solid end-caps', () => {
    const cyl = new THREE.CylinderGeometry(0.4, 0.4, 2.0, 16, 4);
    const result = splitGeometryByPlane(cyl, 0.0, 0);

    const proxPos = result.proximal.getAttribute('position');
    const distPos = result.distal.getAttribute('position');

    expect(proxPos.count).toBeGreaterThan(0);
    expect(distPos.count).toBeGreaterThan(0);
    expect(result.proximalCap.getAttribute('position').count).toBeGreaterThan(0);
    expect(result.distalCap.getAttribute('position').count).toBeGreaterThan(0);
    expect(result.cutSegments.length).toBeGreaterThan(0);
    expect(result.cutSegments.length % 6).toBe(0);

    // Every proximal vertex must be >= -1e-4, every distal vertex <= 1e-4
    for (let i = 0; i < proxPos.count; i++) {
      expect(proxPos.getY(i)).toBeGreaterThanOrEqual(-1e-4);
    }
    for (let i = 0; i < distPos.count; i++) {
      expect(distPos.getY(i)).toBeLessThanOrEqual(1e-4);
    }

    // Cut center should lie near (0, 0, 0)
    expect(Math.abs(result.cutCenter.x)).toBeLessThan(0.05);
    expect(Math.abs(result.cutCenter.y)).toBeLessThan(1e-3);
    expect(Math.abs(result.cutCenter.z)).toBeLessThan(0.05);

    cyl.dispose();
    result.proximal.dispose();
    result.distal.dispose();
    result.proximalCap.dispose();
    result.distalCap.dispose();
  });

  it('supports oblique fracture angles (angleZ != 0) with unit normals', () => {
    const box = new THREE.BoxGeometry(1.0, 2.0, 1.0, 2, 4, 2);
    const angleZ = Math.PI / 6; // 30 degrees
    const result = splitGeometryByPlane(box, 0.2, angleZ);

    const proxPos = result.proximal.getAttribute('position');
    const proxNorm = result.proximal.getAttribute('normal');
    const distPos = result.distal.getAttribute('position');

    expect(proxPos.count).toBeGreaterThan(0);
    expect(distPos.count).toBeGreaterThan(0);
    expect(result.cutSegments.length).toBeGreaterThan(0);

    const cosA = Math.cos(angleZ);
    const sinA = Math.sin(angleZ);
    for (let i = 0; i < proxPos.count; i++) {
      const sd = (proxPos.getY(i) - 0.2) * cosA - proxPos.getX(i) * sinA;
      expect(sd).toBeGreaterThanOrEqual(-1e-4);
      const len = Math.hypot(proxNorm.getX(i), proxNorm.getY(i), proxNorm.getZ(i));
      expect(len).toBeCloseTo(1, 3);
    }

    box.dispose();
    result.proximal.dispose();
    result.distal.dispose();
    result.proximalCap.dispose();
    result.distalCap.dispose();
  });

  it('produces deterministic jagged cortical break lines when jaggedness > 0', () => {
    const cyl = new THREE.CylinderGeometry(0.4, 0.4, 2.0, 24, 6);
    const a = splitGeometryByPlane(cyl, 0.0, 0.2, { jaggedness: 0.04, seed: 42 });
    const b = splitGeometryByPlane(cyl, 0.0, 0.2, { jaggedness: 0.04, seed: 42 });
    const flat = splitGeometryByPlane(cyl, 0.0, 0.2, { jaggedness: 0 });

    expect(a.cutSegments.length).toBeGreaterThan(0);
    expect(Array.from(a.cutSegments)).toEqual(Array.from(b.cutSegments));

    // Jagged cut segments should deviate from a perfectly flat plane
    let maxDiff = 0;
    const len = Math.min(a.cutSegments.length, flat.cutSegments.length);
    for (let i = 0; i < len; i++) {
      maxDiff = Math.max(maxDiff, Math.abs(a.cutSegments[i] - flat.cutSegments[i]));
    }
    expect(maxDiff).toBeGreaterThan(0.002);

    cyl.dispose();
    for (const r of [a, b, flat]) {
      r.proximal.dispose();
      r.distal.dispose();
      r.proximalCap.dispose();
      r.distalCap.dispose();
    }
  });

  it('supports horizontal-bone splitting via planeX and near-vertical angleZ (clavicle)', () => {
    const rod = new THREE.BoxGeometry(2.0, 0.3, 0.3, 8, 2, 2);
    const result = splitGeometryByPlane(rod, 0.0, -1.45, { planeX: 0.1, jaggedness: 0.015 });

    expect(result.proximal.getAttribute('position').count).toBeGreaterThan(0);
    expect(result.distal.getAttribute('position').count).toBeGreaterThan(0);
    expect(result.cutSegments.length).toBeGreaterThan(0);
    expect(Math.abs(result.cutCenter.x - 0.1)).toBeLessThan(0.15);

    rod.dispose();
    result.proximal.dispose();
    result.distal.dispose();
    result.proximalCap.dispose();
    result.distalCap.dispose();
  });

  it('handles a plane completely outside the mesh without crashing', () => {
    const sphere = new THREE.SphereGeometry(0.5, 12, 8);
    const result = splitGeometryByPlane(sphere, 5.0, 0);

    expect(result.proximal.getAttribute('position').count).toBe(0);
    expect(result.distal.getAttribute('position').count).toBeGreaterThan(0);
    expect(result.cutSegments.length).toBe(0);

    sphere.dispose();
    result.proximal.dispose();
    result.distal.dispose();
    result.proximalCap.dispose();
    result.distalCap.dispose();
  });
});

describe('realistic fracture helpers', () => {
  it('splits an articular fragment cleanly along a sagittal plane', () => {
    const block = new THREE.BoxGeometry(1.0, 1.0, 1.0, 4, 4, 4);
    const res = splitArticularFragment(block, new THREE.Vector3(0, 0, 0), 0.01);

    expect(res.proximal.getAttribute('position').count).toBeGreaterThan(0);
    expect(res.distal.getAttribute('position').count).toBeGreaterThan(0);
    expect(res.cutSegments.length).toBeGreaterThan(0);

    block.dispose();
    res.proximal.dispose();
    res.distal.dispose();
    res.proximalCap.dispose();
    res.distalCap.dispose();
  });

  it('deforms pediatric bone geometry for torus, greenstick, and plastic styles', () => {
    const cyl = new THREE.CylinderGeometry(0.25, 0.25, 2.0, 16, 12);
    const basePos = cyl.getAttribute('position');

    for (const style of ['torus', 'greenstick', 'plastic'] as const) {
      const deformed = deformBoneGeometry(cyl, style, 0.0, 1);
      const pos = deformed.getAttribute('position');
      expect(pos.count).toBe(basePos.count);

      let totalDelta = 0;
      for (let i = 0; i < pos.count; i++) {
        totalDelta += Math.hypot(
          pos.getX(i) - basePos.getX(i),
          pos.getY(i) - basePos.getY(i),
          pos.getZ(i) - basePos.getZ(i),
        );
      }
      expect(totalDelta).toBeGreaterThan(0.1);
      deformed.dispose();
    }

    cyl.dispose();
  });

  it('builds a non-degenerate cortical wedge comminution shard', () => {
    const shard = buildCorticalWedgeGeometry(0.14, 7);
    const pos = shard.getAttribute('position');
    expect(pos.count).toBeGreaterThanOrEqual(12);
    expect(shard.getAttribute('normal').count).toBe(pos.count);
    shard.dispose();
  });
});
