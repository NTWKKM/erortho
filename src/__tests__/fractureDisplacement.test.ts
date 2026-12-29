import { describe, expect, it } from 'vitest';
import {
  clampDisplacementScale,
  clampFractureGap,
  computeFragmentOffset,
  computeJointDislocationScale,
  computeJointDislocationTransform,
  computeRotationScale,
  MAX_DISPLACEMENT_SCALE,
  MAX_FRACTURE_GAP_WORLD,
} from '../utils/fractureDisplacement';

describe('fractureDisplacement', () => {
  it('clamps displacement scale to [0, 2.0] and gap to [0, 1.0]', () => {
    expect(clampDisplacementScale(-0.5)).toBe(0);
    expect(clampDisplacementScale(1.5)).toBe(1.5);
    expect(clampDisplacementScale(5.0)).toBe(MAX_DISPLACEMENT_SCALE);
    expect(clampFractureGap(-0.2)).toBe(0);
    expect(clampFractureGap(0.6)).toBe(0.6);
    expect(clampFractureGap(2.0)).toBe(1);
  });

  it('amplifies displacement smoothly up to 200% while damping excessive rotation', () => {
    expect(computeFragmentOffset([0.2, 0.1, -0.15], 0, 1.0, 0)).toEqual([0.2, 0.1, -0.15]);
    expect(computeFragmentOffset([0.2, 0.1, -0.15], 0, 2.0, 0)).toEqual([0.4, 0.2, -0.3]);
    expect(computeRotationScale(1.0)).toBe(1.0);
    expect(computeRotationScale(2.0)).toBeCloseTo(1.55, 5);
  });

  it('separates even nondisplaced fractures cleanly along the distal plane normal when gap > 0', () => {
    // Horizontal cut (angleZ = 0) separates distal fragment straight down (-Y)
    const [dx, dy, dz] = computeFragmentOffset([0, 0, 0], 0, 1.0, 1.0);
    expect(dx).toBeCloseTo(0, 5);
    expect(dy).toBeCloseTo(-MAX_FRACTURE_GAP_WORLD, 5);
    expect(dz).toBe(0);

    // Horizontal clavicle cut (angleZ = -1.35) separates lateral distal fragment laterally (-X)
    const [cx, cy] = computeFragmentOffset([0, 0, 0], -1.35, 1.0, 1.0);
    expect(cx).toBeLessThan(-0.35);
    expect(cy).toBeLessThan(0);
  });

  it('returns exact zero offset when reduced (displacement=0, gap=0)', () => {
    expect(computeFragmentOffset([0.3, -0.2, 0.25], 0.4, 0, 0)).toEqual([0, 0, 0]);
  });

  it('scales joint dislocation smoothly and snaps cleanly to anatomic reduction at 0%', () => {
    const reduced = computeJointDislocationTransform([-0.3, 0.35, -0.6], [-0.2, 0.2, 0.1], 0);
    expect(reduced.offset).toEqual([0, 0, 0]);
    expect(reduced.rotation).toEqual([0, 0, 0]);

    const mid = computeJointDislocationTransform([-0.3, 0.4, -0.6], [0.2, 0, 0], 0.6);
    expect(mid.offset[0]).toBeCloseTo(-0.18, 5);
    expect(mid.offset[1]).toBeCloseTo(0.24, 5);
    expect(mid.offset[2]).toBeCloseTo(-0.36, 5);
    expect(mid.rotation[0]).toBeCloseTo(0.12, 5);

    expect(computeJointDislocationScale(2.0)).toBeCloseTo(1.45, 5);
  });
});
