import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import type { DecisionCriterion } from '../types/fracture';
import { evaluateDecision } from '../utils/decisionEngine';

interface DecisionCheckerProps {
  fractureId: string;
  criteria: DecisionCriterion[];
}

const CATEGORY_META: Record<
  DecisionCriterion['category'],
  { title: string; subtitle: string; countClass: string; accent: string }
> = {
  'absolute-op': {
    title: 'Absolute operative triggers',
    subtitle: 'Any single positive item strongly favors urgent or definitive surgical management.',
    countClass: 'text-status-op',
    accent: 'accent-status-op',
  },
  'relative-op': {
    title: 'Relative operative factors',
    subtitle: 'Weigh against patient baseline function, activity demands, and comorbidities.',
    countClass: 'text-status-relative',
    accent: 'accent-status-relative',
  },
  'non-op-favored': {
    title: 'Non-operative / stable features',
    subtitle: 'Findings supportive of closed immobilization and close radiographic follow-up.',
    countClass: 'text-status-nonop',
    accent: 'accent-status-nonop',
  },
};

export function DecisionChecker({ fractureId, criteria }: DecisionCheckerProps) {
  const [checkedIds, setCheckedIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    setCheckedIds(new Set());
  }, [fractureId]);

  const evaluation = useMemo(
    () => evaluateDecision(criteria, checkedIds),
    [criteria, checkedIds],
  );

  const grouped = useMemo(() => {
    const absolute: DecisionCriterion[] = [];
    const relative: DecisionCriterion[] = [];
    const nonOp: DecisionCriterion[] = [];
    for (const item of criteria) {
      if (item.category === 'absolute-op') absolute.push(item);
      else if (item.category === 'relative-op') relative.push(item);
      else nonOp.push(item);
    }
    return [
      { key: 'absolute-op' as const, items: absolute },
      { key: 'relative-op' as const, items: relative },
      { key: 'non-op-favored' as const, items: nonOp },
    ].filter((group) => group.items.length > 0);
  }, [criteria]);

  function toggle(id: string) {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function reset() {
    setCheckedIds(new Set());
  }

  const bannerStyle =
    evaluation.recommendation === 'operative'
      ? {
          container: 'border-status-op/40 bg-status-op-bg',
          icon: <ShieldAlert className="h-5 w-5 shrink-0 text-status-op" aria-hidden="true" />,
          text: 'text-status-op',
        }
      : evaluation.recommendation === 'relative-op'
        ? {
            container: 'border-status-relative/40 bg-status-relative-bg',
            icon: (
              <AlertTriangle className="h-5 w-5 shrink-0 text-status-relative" aria-hidden="true" />
            ),
            text: 'text-status-relative',
          }
        : evaluation.recommendation === 'non-operative'
          ? {
              container: 'border-status-nonop/40 bg-status-nonop-bg',
              icon: (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-status-nonop" aria-hidden="true" />
              ),
              text: 'text-status-nonop',
            }
          : {
              container: 'border-rule bg-paper-2',
              icon: <HelpCircle className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />,
              text: 'text-ink',
            };

  return (
    <div className="space-y-5">
      {/* Live Recommendation Strip */}
      <div
        role="status"
        aria-live="polite"
        className={`flex flex-wrap items-start justify-between gap-4 rounded-card border p-4 transition-colors ${bannerStyle.container}`}
      >
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <div className="mt-0.5">{bannerStyle.icon}</div>
          <div className="min-w-0 flex-1 space-y-1.5">
            <h4 className={`text-sm font-medium ${bannerStyle.text}`}>{evaluation.headline}</h4>
            <p className="max-w-[76ch] text-xs leading-relaxed text-ink-2">
              {evaluation.summary}
            </p>
            {(evaluation.counts.absoluteOp > 0 ||
              evaluation.counts.relativeOp > 0 ||
              evaluation.counts.nonOpFavored > 0) && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs font-medium">
                <span className="num text-status-op">
                  Absolute op: {evaluation.counts.absoluteOp}
                </span>
                <span className="num text-status-relative">
                  Relative op: {evaluation.counts.relativeOp}
                </span>
                <span className="num text-status-nonop">
                  Non-op favored: {evaluation.counts.nonOpFavored}
                </span>
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={reset}
          disabled={checkedIds.size === 0}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control border border-rule-2 bg-paper-2 px-3 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-45"
        >
          <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      {/* Grouped Criteria Lists */}
      <div className="space-y-5">
        {grouped.map((group) => {
          const meta = CATEGORY_META[group.key];
          return (
            <section
              key={group.key}
              className="overflow-hidden rounded-card border border-rule bg-paper-2"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-rule px-4 py-3">
                <div className="min-w-0 flex-1">
                  <h5 className="text-sm font-medium text-ink">{meta.title}</h5>
                  <p className="mt-0.5 text-xs text-muted">{meta.subtitle}</p>
                </div>
                <span className={`num shrink-0 whitespace-nowrap text-xs font-medium ${meta.countClass}`}>
                  {group.items.length} {group.items.length === 1 ? 'item' : 'items'}
                </span>
              </div>

              <div className="divide-y divide-rule">
                {group.items.map((criterion) => {
                  const checked = checkedIds.has(criterion.id);
                  return (
                    <label
                      key={criterion.id}
                      className={`flex cursor-pointer items-start gap-3 px-4 py-3 transition-colors hover:bg-paper-3/60 ${
                        checked ? 'bg-accent-soft/60' : ''
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggle(criterion.id)}
                        className={`mt-0.5 h-4 w-4 shrink-0 rounded-card border-rule-2 ${meta.accent}`}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-ink break-words">
                          {criterion.label}
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-ink-2 break-words">
                          {criterion.rationale}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <p className="text-xs text-muted">
        Clinical decision support aid only: confirm all operative plans with the attending
        orthopedic surgeon and institutional trauma protocols.
      </p>
    </div>
  );
}
