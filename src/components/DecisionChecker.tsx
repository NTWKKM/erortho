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
  { title: string; subtitle: string; badge: string; accent: string }
> = {
  'absolute-op': {
    title: 'Absolute Operative Triggers',
    subtitle: 'Any single positive item strongly favors urgent or definitive surgical management.',
    badge: 'border-[var(--status-op)]/35 bg-[var(--status-op-bg)] text-[var(--status-op)]',
    accent: 'accent-[var(--status-op)]',
  },
  'relative-op': {
    title: 'Relative Operative Factors',
    subtitle: 'Weigh against patient baseline function, activity demands, and comorbidities.',
    badge:
      'border-[var(--status-relative)]/35 bg-[var(--status-relative-bg)] text-[var(--status-relative)]',
    accent: 'accent-[var(--status-relative)]',
  },
  'non-op-favored': {
    title: 'Non-Operative / Stable Features',
    subtitle: 'Findings supportive of closed immobilization and close radiographic follow-up.',
    badge:
      'border-[var(--status-nonop)]/35 bg-[var(--status-nonop-bg)] text-[var(--status-nonop)]',
    accent: 'accent-[var(--status-nonop)]',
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
          container: 'border-[var(--status-op)]/40 bg-[var(--status-op-bg)]',
          icon: <ShieldAlert className="h-5 w-5 shrink-0 text-[var(--status-op)]" />,
          text: 'text-[var(--status-op)]',
        }
      : evaluation.recommendation === 'relative-op'
        ? {
            container: 'border-[var(--status-relative)]/40 bg-[var(--status-relative-bg)]',
            icon: <AlertTriangle className="h-5 w-5 shrink-0 text-[var(--status-relative)]" />,
            text: 'text-[var(--status-relative)]',
          }
        : evaluation.recommendation === 'non-operative'
          ? {
              container: 'border-[var(--status-nonop)]/40 bg-[var(--status-nonop-bg)]',
              icon: <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--status-nonop)]" />,
              text: 'text-[var(--status-nonop)]',
            }
          : {
              container: 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]',
              icon: <HelpCircle className="h-5 w-5 shrink-0 text-[var(--text-muted)]" />,
              text: 'text-[var(--text-primary)]',
            };

  return (
    <div className="space-y-4">
      {/* Live Recommendation Banner */}
      <div
        role="status"
        aria-live="polite"
        className={`flex flex-wrap items-start justify-between gap-3 rounded-xl border p-4 transition-colors ${bannerStyle.container}`}
      >
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <div className="mt-0.5">{bannerStyle.icon}</div>
          <div className="min-w-0">
            <h4 className={`text-sm font-bold ${bannerStyle.text}`}>{evaluation.headline}</h4>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              {evaluation.summary}
            </p>
            {(evaluation.counts.absoluteOp > 0 ||
              evaluation.counts.relativeOp > 0 ||
              evaluation.counts.nonOpFavored > 0) && (
              <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-semibold">
                <span className="rounded bg-[var(--bg-surface)]/80 px-2 py-0.5 text-[var(--status-op)]">
                  Absolute Op: {evaluation.counts.absoluteOp}
                </span>
                <span className="rounded bg-[var(--bg-surface)]/80 px-2 py-0.5 text-[var(--status-relative)]">
                  Relative Op: {evaluation.counts.relativeOp}
                </span>
                <span className="rounded bg-[var(--bg-surface)]/80 px-2 py-0.5 text-[var(--status-nonop)]">
                  Non-Op Favored: {evaluation.counts.nonOpFavored}
                </span>
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={reset}
          disabled={checkedIds.size === 0}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset
        </button>
      </div>

      {/* Grouped Criteria Checkboxes */}
      <div className="space-y-4">
        {grouped.map((group) => {
          const meta = CATEGORY_META[group.key];
          return (
            <div
              key={group.key}
              className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/60 px-4 py-2.5">
                <div>
                  <h5 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                    {meta.title}
                  </h5>
                  <p className="text-[11px] text-[var(--text-muted)]">{meta.subtitle}</p>
                </div>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${meta.badge}`}
                >
                  {group.items.length} {group.items.length === 1 ? 'item' : 'items'}
                </span>
              </div>

              <div className="divide-y divide-[var(--border-subtle)]">
                {group.items.map((criterion) => {
                  const checked = checkedIds.has(criterion.id);
                  return (
                    <label
                      key={criterion.id}
                      className={`flex cursor-pointer items-start gap-3 px-4 py-3 transition-colors hover:bg-[var(--bg-surface-muted)]/40 ${
                        checked ? 'bg-[var(--accent-soft)]/35' : ''
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggle(criterion.id)}
                        className={`mt-0.5 h-4 w-4 shrink-0 rounded border-[var(--border-strong)] ${meta.accent}`}
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[var(--text-primary)]">
                          {criterion.label}
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                          {criterion.rationale}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-[11px] italic text-[var(--text-muted)]">
        Clinical decision support aid only — confirm all operative plans with the attending
        orthopedic surgeon and institutional trauma protocols.
      </p>
    </div>
  );
}
