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
  { title: string; countClass: string; accent: string }
> = {
  'absolute-op': {
    title: 'Absolute operative',
    countClass: 'text-status-op',
    accent: 'accent-status-op',
  },
  'relative-op': {
    title: 'Relative operative',
    countClass: 'text-status-relative',
    accent: 'accent-status-relative',
  },
  'non-op-favored': {
    title: 'Non-operative favored',
    countClass: 'text-status-nonop',
    accent: 'accent-status-nonop',
  },
};

export function DecisionChecker({ fractureId, criteria }: DecisionCheckerProps) {
  const [checkedIds, setCheckedIds] = useState<Set<string>>(() => new Set());
  const [showRationale, setShowRationale] = useState(false);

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
          border: 'border-l-status-op',
          icon: <ShieldAlert className="h-4 w-4 shrink-0 text-status-op" aria-hidden="true" />,
          text: 'text-status-op',
        }
      : evaluation.recommendation === 'relative-op'
        ? {
            border: 'border-l-status-relative',
            icon: (
              <AlertTriangle className="h-4 w-4 shrink-0 text-status-relative" aria-hidden="true" />
            ),
            text: 'text-status-relative',
          }
        : evaluation.recommendation === 'non-operative'
          ? {
              border: 'border-l-status-nonop',
              icon: (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-status-nonop" aria-hidden="true" />
              ),
              text: 'text-status-nonop',
            }
          : {
              border: 'border-l-rule-2',
              icon: <HelpCircle className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />,
              text: 'text-ink',
            };

  return (
    <div className="space-y-3">
      {/* Compact Single-line Live Verdict Strip */}
      <div
        role="status"
        aria-live="polite"
        className={`flex flex-wrap items-center justify-between gap-2.5 border-y border-l-2 border-rule bg-paper-2/60 px-3 py-2 ${bannerStyle.border}`}
      >
        <div className="flex min-w-0 flex-1 items-start gap-2">
          <div className="mt-0.5">{bannerStyle.icon}</div>
          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <h4 className={`text-sm font-medium ${bannerStyle.text}`}>{evaluation.headline}</h4>
              {(evaluation.counts.absoluteOp > 0 ||
                evaluation.counts.relativeOp > 0 ||
                evaluation.counts.nonOpFavored > 0) && (
                <div className="num flex flex-wrap items-center gap-x-2.5 text-xs font-medium">
                  <span className="text-status-op">Abs {evaluation.counts.absoluteOp}</span>
                  <span className="text-status-relative">Rel {evaluation.counts.relativeOp}</span>
                  <span className="text-status-nonop">Non-op {evaluation.counts.nonOpFavored}</span>
                </div>
              )}
            </div>
            {showRationale && (
              <p className="max-w-[76ch] text-xs leading-relaxed text-ink-2">
                {evaluation.summary}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowRationale((prev) => !prev)}
            aria-pressed={showRationale}
            className={`inline-flex h-7 shrink-0 items-center whitespace-nowrap rounded-control border px-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              showRationale
                ? 'border-accent/50 bg-accent-soft text-accent'
                : 'border-rule bg-paper text-muted hover:text-ink'
            }`}
          >
            {showRationale ? 'Hide rationale' : 'Rationale'}
          </button>

          <button
            type="button"
            onClick={reset}
            disabled={checkedIds.size === 0}
            className="inline-flex h-7 shrink-0 items-center gap-1 whitespace-nowrap rounded-control border border-rule bg-paper px-2 text-xs font-medium text-ink-2 transition-colors hover:border-rule-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Flat Hairline-Divided Criteria Groups */}
      <div className="space-y-2.5">
        {grouped.map((group, groupIndex) => {
          const meta = CATEGORY_META[group.key];
          return (
            <section
              key={group.key}
              className={groupIndex > 0 ? 'border-t border-rule pt-2' : undefined}
            >
              <div className="mb-1 flex items-baseline justify-between gap-2">
                <h5 className={`text-xs font-medium ${meta.countClass}`}>{meta.title}</h5>
                <span className="num shrink-0 text-xs text-muted">{group.items.length}</span>
              </div>

              <div className="divide-y divide-rule">
                {group.items.map((criterion) => {
                  const checked = checkedIds.has(criterion.id);
                  return (
                    <label
                      key={criterion.id}
                      className={`flex cursor-pointer items-start gap-2.5 py-1.5 transition-colors hover:bg-paper-3/40 ${
                        checked ? 'bg-accent-soft/45 px-1.5 -mx-1.5 rounded-control' : ''
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggle(criterion.id)}
                        className={`mt-0.5 h-3.5 w-3.5 shrink-0 rounded border-rule-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${meta.accent}`}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm leading-snug text-ink break-words">
                          {criterion.label}
                        </span>
                        {showRationale && (
                          <span className="mt-0.5 block text-xs leading-relaxed text-ink-2 break-words">
                            {criterion.rationale}
                          </span>
                        )}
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
        Decision aid only: confirm operative plans with attending orthopedics and local protocol.
      </p>
    </div>
  );
}
