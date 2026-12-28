import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { splitGeometryByPlane } from '../components/anatomy3d/meshSplitter';

describe('splitGeometryByPlane', () => {
  it('splits a cylinder cleanly across a horizontal fracture plane', () => {
    const cyl = new THREE.CylinderGeometry(0.4, 0.4, 2.0, 16, 4);
    const result = splitGeometryByPlane(cyl, 0.0, 0);

    const proxPos = result.proximal.getAttribute('position');
    const distPos = result.distal.getAttribute('position');

    expect(proxPos.count).toBeGreaterThan(0);
    expect(distPos.count).toBeGreaterThan(0);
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
  });
});
