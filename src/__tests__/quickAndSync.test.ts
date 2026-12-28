import { describe, expect, it } from 'vitest';
import { MOBILE_QUICK_BREAKPOINT, resolveInitialAppMode } from '../utils/viewMode';
import { mapXrayViewToCameraPreset } from '../utils/xrayCameraSync';

describe('resolveInitialAppMode', () => {
  it('defaults to ER Quick on mobile viewports (<768px) and Full Atlas on desktop', () => {
    expect(resolveInitialAppMode(390, null, null)).toBe('quick');
    expect(resolveInitialAppMode(MOBILE_QUICK_BREAKPOINT - 1, null, null)).toBe('quick');
    expect(resolveInitialAppMode(MOBILE_QUICK_BREAKPOINT, null, null)).toBe('atlas');
    expect(resolveInitialAppMode(1440, null, null)).toBe('atlas');
  });

  it('respects saved preference over viewport default', () => {
    expect(resolveInitialAppMode(390, null, 'atlas')).toBe('atlas');
    expect(resolveInitialAppMode(1440, null, 'quick')).toBe('quick');
  });

  it('gives URL query override top priority over saved preference and viewport', () => {
    expect(resolveInitialAppMode(1440, 'quick', 'atlas')).toBe('quick');
    expect(resolveInitialAppMode(390, 'atlas', 'quick')).toBe('atlas');
  });

  it('ignores invalid query or storage values cleanly', () => {
    expect(resolveInitialAppMode(390, 'invalid', 'bogus')).toBe('quick');
    expect(resolveInitialAppMode(1280, 'invalid', '')).toBe('atlas');
  });
});

describe('mapXrayViewToCameraPreset', () => {
  it('maps AP, PA, Grashey, and pelvis projections to ap', () => {
    expect(mapXrayViewToCameraPreset('AP')).toBe('ap');
    expect(mapXrayViewToCameraPreset('PA Wrist')).toBe('ap');
    expect(mapXrayViewToCameraPreset('Grashey True AP')).toBe('ap');
    expect(mapXrayViewToCameraPreset('AP Pelvis')).toBe('ap');
  });

  it('maps Lateral, Scapular Y, and Cross-Table projections to lateral', () => {
    expect(mapXrayViewToCameraPreset('Lateral')).toBe('lateral');
    expect(mapXrayViewToCameraPreset('Lat')).toBe('lateral');
    expect(mapXrayViewToCameraPreset('Scapular Y')).toBe('lateral');
    expect(mapXrayViewToCameraPreset('Cross-table lateral')).toBe('lateral');
  });

  it('maps Mortise, Oblique, Judet, and Inlet/Outlet views to oblique', () => {
    expect(mapXrayViewToCameraPreset('Mortise')).toBe('oblique');
    expect(mapXrayViewToCameraPreset('Internal Oblique')).toBe('oblique');
    expect(mapXrayViewToCameraPreset('Judet Obturator Oblique')).toBe('oblique');
    expect(mapXrayViewToCameraPreset('Pelvic Inlet')).toBe('oblique');
  });

  it('maps combined AP & Lateral composite views to primary AP projection and missing views to orbit', () => {
    expect(mapXrayViewToCameraPreset('AP & Lateral')).toBe('ap');
    expect(mapXrayViewToCameraPreset('PA and Lateral')).toBe('ap');
    expect(mapXrayViewToCameraPreset(undefined)).toBe('orbit');
    expect(mapXrayViewToCameraPreset('')).toBe('orbit');
  });
});
