import type { DecisionCriterion } from '../types/fracture';

export type DecisionRecommendation =
  | 'operative'
  | 'relative-op'
  | 'non-operative'
  | 'insufficient-data';

export interface DecisionEvaluation {
  recommendation: DecisionRecommendation;
  headline: string;
  summary: string;
  counts: {
    absoluteOp: number;
    relativeOp: number;
    nonOpFavored: number;
  };
  triggeredAbsolute: DecisionCriterion[];
  triggeredRelative: DecisionCriterion[];
  triggeredNonOp: DecisionCriterion[];
}

export function evaluateDecision(
  criteria: DecisionCriterion[],
  checkedIds: ReadonlySet<string>,
): DecisionEvaluation {
  const triggeredAbsolute: DecisionCriterion[] = [];
  const triggeredRelative: DecisionCriterion[] = [];
  const triggeredNonOp: DecisionCriterion[] = [];

  for (const criterion of criteria) {
    if (!checkedIds.has(criterion.id)) continue;
    if (criterion.category === 'absolute-op') {
      triggeredAbsolute.push(criterion);
    } else if (criterion.category === 'relative-op') {
      triggeredRelative.push(criterion);
    } else {
      triggeredNonOp.push(criterion);
    }
  }

  const counts = {
    absoluteOp: triggeredAbsolute.length,
    relativeOp: triggeredRelative.length,
    nonOpFavored: triggeredNonOp.length,
  };

  if (counts.absoluteOp > 0) {
    return {
      recommendation: 'operative',
      headline: 'Operative Management Strongly Indicated',
      summary: `${counts.absoluteOp} absolute operative ${counts.absoluteOp === 1 ? 'criterion' : 'criteria'} selected. Urgent or definitive orthopedic surgical consultation is recommended.`,
      counts,
      triggeredAbsolute,
      triggeredRelative,
      triggeredNonOp,
    };
  }

  if (counts.relativeOp > 0) {
    const nonOpNote =
      counts.nonOpFavored > 0
        ? ` Weighed against ${counts.nonOpFavored} non-operative ${counts.nonOpFavored === 1 ? 'factor' : 'factors'}.`
        : '';
    return {
      recommendation: 'relative-op',
      headline: 'Consider Operative Fixation (Shared Decision)',
      summary: `${counts.relativeOp} relative operative ${counts.relativeOp === 1 ? 'criterion' : 'criteria'} present with no absolute triggers.${nonOpNote} Individualize based on baseline function, comorbidities, and orthopedic review.`,
      counts,
      triggeredAbsolute,
      triggeredRelative,
      triggeredNonOp,
    };
  }

  if (counts.nonOpFavored > 0) {
    return {
      recommendation: 'non-operative',
      headline: 'Non-Operative Management Favored',
      summary: `${counts.nonOpFavored} non-operative ${counts.nonOpFavored === 1 ? 'criterion' : 'criteria'} met with no operative triggers selected. Proceed with appropriate immobilization and close orthopedic follow-up.`,
      counts,
      triggeredAbsolute,
      triggeredRelative,
      triggeredNonOp,
    };
  }

  return {
    recommendation: 'insufficient-data',
    headline: 'Select Findings to Evaluate Management',
    summary:
      'Check applicable clinical and radiographic findings below to generate a real-time operative vs. non-operative guidance summary.',
    counts,
    triggeredAbsolute,
    triggeredRelative,
    triggeredNonOp,
  };
}
