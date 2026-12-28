import { describe, expect, it } from 'vitest';
import {
  CORTEX_SURFACE_OFFSET,
  MAX_ARROW_LENGTH,
  MIN_ARROW_LENGTH,
  compute2DArrowSvgGeometry,
  computeForceArrowLayout,
  distancePointToBox,
  getForceShortLabel,
  normalizeVec3,
  toFragmentLocalPoint,
} from './forceArrowMath';

describe('forceArrowMath', () => {
  it('normalizes vectors and safely handles zero vectors', () => {
    const unit = normalizeVec3([3, 4, 0]);
    expect(unit.magnitude).toBeCloseTo(5, 6);
    expect(unit.unit[0]).toBeCloseTo(0.6, 6);
    expect(unit.unit[1]).toBeCloseTo(0.8, 6);

    const zero = normalizeVec3([0, 0, 0]);
    expect(zero.magnitude).toBe(0);
    expect(zero.unit).toEqual([0, 1, 0]);
  });

  it('places pull vectors starting outside cortex and pointing outward along direction', () => {
    const layout = computeForceArrowLayout({
      origin: [-0.5, -1.0, 0.2],
      direction: [0, 0.7, 0],
      label: 'Brachioradialis (pulls radial styloid)',
      kind: 'pull',
      attachTo: 'distal',
    });

    expect(layout.kind).toBe('pull');
    expect(layout.attachTo).toBe('distal');
    expect(layout.contactPoint).toEqual([-0.5, -1.0, 0.2]);
    expect(layout.tailPosition[1]).toBeCloseTo(-1.0 + CORTEX_SURFACE_OFFSET, 6);
    expect(layout.tipPosition[1]).toBeCloseTo(layout.tailPosition[1] + 0.7, 6);
    expect(layout.tipPosition[1]).toBeGreaterThan(layout.tailPosition[1]);
    expect(layout.shortLabel).toBe('Brachioradialis');
  });

  it('places impact vectors with tip kissing cortex from outside so shaft never buries in bone', () => {
    const layout = computeForceArrowLayout({
      origin: [0, 0.5, 0],
      direction: [0, -0.7, 0],
      label: 'Axial Load (FOOSH)',
      shortLabel: 'FOOSH Load',
      kind: 'impact',
      attachTo: 'world',
    });

    expect(layout.kind).toBe('impact');
    expect(layout.attachTo).toBe('world');
    expect(layout.tipPosition[1]).toBeCloseTo(0.5 + CORTEX_SURFACE_OFFSET, 6);
    expect(layout.tailPosition[1]).toBeCloseTo(layout.tipPosition[1] + 0.7, 6);
    expect(layout.tailPosition[1]).toBeGreaterThan(layout.tipPosition[1]);
    expect(layout.shortLabel).toBe('FOOSH Load');
  });

  it('clamps arrow length between MIN_ARROW_LENGTH and MAX_ARROW_LENGTH', () => {
    const tiny = computeForceArrowLayout({
      origin: [0, 0, 0],
      direction: [0.1, 0, 0],
      label: 'Small pull',
    });
    expect(tiny.length).toBe(MIN_ARROW_LENGTH);

    const huge = computeForceArrowLayout({
      origin: [0, 0, 0],
      direction: [5, 0, 0],
      label: 'Huge pull',
    });
    expect(huge.length).toBe(MAX_ARROW_LENGTH);
  });

  it('offsets points into fragment local space around distalPivot', () => {
    expect(toFragmentLocalPoint([1, 2, 3], [0.5, -1, 1])).toEqual([0.5, 3, 2]);
    expect(toFragmentLocalPoint([1, 2, 3], null)).toEqual([1, 2, 3]);
  });

  it('computes short labels and point-to-box distances accurately', () => {
    expect(getForceShortLabel({ label: 'Achilles Tendon (plantarflexes tuberosity)' })).toBe(
      'Achilles Tendon',
    );
    expect(distancePointToBox([0, 0, 0], [-1, -1, -1], [1, 1, 1])).toBe(0);
    expect(distancePointToBox([2, 0, 0], [-1, -1, -1], [1, 1, 1])).toBeCloseTo(1, 6);
  });

  it('computes slim 2D SVG arrow geometry and flags foreshortened vectors', () => {
    const horizontal = compute2DArrowSvgGeometry(10, 20, 60, 20);
    expect(horizontal.drawable).toBe(true);
    expect(horizontal.foreshortened).toBe(false);
    expect(horizontal.pixelLength).toBeCloseTo(50, 5);
    expect(horizontal.shaftX1).toBe(10);
    expect(horizontal.shaftX2).toBeLessThan(60);
    expect(horizontal.headPoints.startsWith('60.0,20.0 ')).toBe(true);

    const foreshortened = compute2DArrowSvgGeometry(50, 50, 52, 53);
    expect(foreshortened.drawable).toBe(false);
    expect(foreshortened.foreshortened).toBe(true);
    expect(foreshortened.headPoints).toBe('');
  });
});
