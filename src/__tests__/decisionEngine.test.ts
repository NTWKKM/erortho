import { describe, expect, it } from 'vitest';
import type { DecisionCriterion } from '../types/fracture';
import { evaluateDecision } from '../utils/decisionEngine';

const SAMPLE_CRITERIA: DecisionCriterion[] = [
  {
    id: 'abs-open',
    label: 'Open fracture',
    category: 'absolute-op',
    rationale: 'Requires urgent irrigation, debridement, and stabilization.',
  },
  {
    id: 'abs-nv',
    label: 'Vascular compromise',
    category: 'absolute-op',
    rationale: 'Limb-threatening ischemia mandates emergent surgical exploration.',
  },
  {
    id: 'rel-displacement',
    label: 'Displacement > 2 cm',
    category: 'relative-op',
    rationale: 'Associated with higher nonunion or malunion risk in active patients.',
  },
  {
    id: 'rel-active',
    label: 'High-demand dominant extremity',
    category: 'relative-op',
    rationale: 'Early fixation may accelerate functional return.',
  },
  {
    id: 'nonop-aligned',
    label: 'Minimally displaced with acceptable alignment',
    category: 'non-op-favored',
    rationale: 'Predictably heals with immobilization.',
  },
  {
    id: 'nonop-low-demand',
    label: 'Low functional demand / high surgical risk',
    category: 'non-op-favored',
    rationale: 'Conservative care avoids perioperative morbidity.',
  },
];

describe('evaluateDecision', () => {
  it('returns insufficient-data for an empty selection', () => {
    const result = evaluateDecision(SAMPLE_CRITERIA, new Set());

    expect(result.recommendation).toBe('insufficient-data');
    expect(result.counts).toEqual({
      absoluteOp: 0,
      relativeOp: 0,
      nonOpFavored: 0,
    });
    expect(result.triggeredAbsolute).toEqual([]);
    expect(result.triggeredRelative).toEqual([]);
    expect(result.triggeredNonOp).toEqual([]);
  });

  it('returns non-operative when only non-op-favored criteria are checked', () => {
    const result = evaluateDecision(
      SAMPLE_CRITERIA,
      new Set(['nonop-aligned', 'nonop-low-demand']),
    );

    expect(result.recommendation).toBe('non-operative');
    expect(result.counts).toEqual({
      absoluteOp: 0,
      relativeOp: 0,
      nonOpFavored: 2,
    });
    expect(result.triggeredAbsolute).toEqual([]);
    expect(result.triggeredRelative).toEqual([]);
    expect(result.triggeredNonOp.map((c) => c.id)).toEqual(['nonop-aligned', 'nonop-low-demand']);
  });

  it('returns relative-op when relative-op and non-op-favored criteria are checked', () => {
    const result = evaluateDecision(
      SAMPLE_CRITERIA,
      new Set(['rel-displacement', 'nonop-aligned']),
    );

    expect(result.recommendation).toBe('relative-op');
    expect(result.counts).toEqual({
      absoluteOp: 0,
      relativeOp: 1,
      nonOpFavored: 1,
    });
    expect(result.triggeredAbsolute).toEqual([]);
    expect(result.triggeredRelative.map((c) => c.id)).toEqual(['rel-displacement']);
    expect(result.triggeredNonOp.map((c) => c.id)).toEqual(['nonop-aligned']);
    expect(result.summary).toContain('Weighed against 1 non-operative factor');
  });

  it('returns operative when absolute-op, relative-op, and non-op-favored are all checked (absolute overrides)', () => {
    const result = evaluateDecision(
      SAMPLE_CRITERIA,
      new Set(['abs-open', 'rel-displacement', 'rel-active', 'nonop-aligned']),
    );

    expect(result.recommendation).toBe('operative');
    expect(result.counts).toEqual({
      absoluteOp: 1,
      relativeOp: 2,
      nonOpFavored: 1,
    });
    expect(result.triggeredAbsolute.map((c) => c.id)).toEqual(['abs-open']);
    expect(result.triggeredRelative.map((c) => c.id)).toEqual(['rel-displacement', 'rel-active']);
    expect(result.triggeredNonOp.map((c) => c.id)).toEqual(['nonop-aligned']);
  });

  it('tracks plural counts accurately across multiple absolute triggers', () => {
    const result = evaluateDecision(SAMPLE_CRITERIA, new Set(['abs-open', 'abs-nv']));

    expect(result.recommendation).toBe('operative');
    expect(result.counts).toEqual({
      absoluteOp: 2,
      relativeOp: 0,
      nonOpFavored: 0,
    });
    expect(result.triggeredAbsolute.map((c) => c.id)).toEqual(['abs-open', 'abs-nv']);
    expect(result.summary).toContain('2 absolute operative criteria selected');
  });

  it('ignores unknown checked IDs gracefully', () => {
    const onlyUnknown = evaluateDecision(
      SAMPLE_CRITERIA,
      new Set(['does-not-exist', 'stale-criterion-id']),
    );
    expect(onlyUnknown.recommendation).toBe('insufficient-data');
    expect(onlyUnknown.counts).toEqual({
      absoluteOp: 0,
      relativeOp: 0,
      nonOpFavored: 0,
    });

    const mixedWithUnknown = evaluateDecision(
      SAMPLE_CRITERIA,
      new Set(['does-not-exist', 'nonop-aligned']),
    );
    expect(mixedWithUnknown.recommendation).toBe('non-operative');
    expect(mixedWithUnknown.counts).toEqual({
      absoluteOp: 0,
      relativeOp: 0,
      nonOpFavored: 1,
    });
    expect(mixedWithUnknown.triggeredNonOp.map((c) => c.id)).toEqual(['nonop-aligned']);
  });
});
