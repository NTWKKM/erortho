import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Layers,
  RotateCcw,
  Scale,
  ScanLine,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import type { DecisionCriterion, FractureTopic } from '../types/fracture';
import { evaluateDecision } from '../utils/decisionEngine';

export type AtlasJumpTab = 'types' | 'imaging' | 'decision' | 'management';

interface ERQuickViewProps {
  topic: FractureTopic;
  onOpenAtlas: (tab?: AtlasJumpTab) => void;
}

const COMPARTMENT_META: Record<
  FractureTopic['redFlags']['compartmentRisk'],
  { label: string; className: string }
> = {
  high: {
    label: 'HIGH Compartment Risk',
    className:
      'border-[var(--status-op)]/40 bg-[var(--status-op-bg)] text-[var(--status-op)]',
  },
  moderate: {
    label: 'MOD Compartment Risk',
    className:
      'border-[var(--status-relative)]/40 bg-[var(--status-relative-bg)] text-[var(--status-relative)]',
  },
  low: {
    label: 'LOW Compartment Risk',
    className:
      'border-[var(--status-nonop)]/35 bg-[var(--status-nonop-bg)] text-[var(--status-nonop)]',
  },
};

const GROUP_SECTIONS: {
  category: DecisionCriterion['category'];
  title: string;
  accentClass: string;
  checkBgClass: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    category: 'absolute-op',
    title: 'Absolute Operative / Urgent Consult',
    accentClass: 'text-[var(--status-op)]',
    checkBgClass: 'border-[var(--status-op)]/45 bg-[var(--status-op-bg)]',
    Icon: AlertOctagon,
  },
  {
    category: 'relative-op',
    title: 'Relative Operative — Discuss Ortho',
    accentClass: 'text-[var(--status-relative)]',
    checkBgClass: 'border-[var(--status-relative)]/45 bg-[var(--status-relative-bg)]',
    Icon: Scale,
  },
  {
    category: 'non-op-favored',
    title: 'Stable / Non-Operative Favored',
    accentClass: 'text-[var(--status-nonop)]',
    checkBgClass: 'border-[var(--status-nonop)]/45 bg-[var(--status-nonop-bg)]',
    Icon: CheckCircle2,
  },
];

export function ERQuickView({ topic, onOpenAtlas }: ERQuickViewProps) {
  const [checkedIds, setCheckedIds] = useState<Set<string>>(() => new Set());
  const [showFullRedFlags, setShowFullRedFlags] = useState(false);
  const [showFullErSteps, setShowFullErSteps] = useState(false);
  const [showRationale, setShowRationale] = useState(false);

  useEffect(() => {
    setCheckedIds(new Set());
    setShowFullRedFlags(false);
    setShowFullErSteps(false);
  }, [topic.id]);

  const verdict = useMemo(
    () => evaluateDecision(topic.decisionCriteria, checkedIds),
    [topic.decisionCriteria, checkedIds],
  );

  const groupedCriteria = useMemo(
    () =>
      GROUP_SECTIONS.map((section) => ({
        ...section,
        items: topic.decisionCriteria.filter((c) => c.category === section.category),
      })).filter((section) => section.items.length > 0),
    [topic.decisionCriteria],
  );

  function toggleCriterion(id: string) {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const compMeta = COMPARTMENT_META[topic.redFlags.compartmentRisk];

  const verdictBannerClass =
    verdict.recommendation === 'operative'
      ? 'border-[var(--status-op)]/45 bg-[var(--status-op-bg)] text-[var(--status-op)]'
      : verdict.recommendation === 'relative-op'
        ? 'border-[var(--status-relative)]/45 bg-[var(--status-relative-bg)] text-[var(--status-relative)]'
        : verdict.recommendation === 'non-operative'
          ? 'border-[var(--status-nonop)]/45 bg-[var(--status-nonop-bg)] text-[var(--status-nonop)]'
          : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/70 text-[var(--text-primary)]';

  return (
    <article data-testid="er-quick-view" className="space-y-4">
      {/* Compact Topic Header */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              {topic.patientGroup === 'adult' ? 'Adult' : 'Pediatric'} · {topic.region} ·{' '}
              {topic.classificationSystem}
            </p>
            <h2 className="mt-0.5 text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              {topic.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onOpenAtlas('types')}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-[var(--accent-primary)]/35 bg-[var(--accent-soft)] px-3.5 py-2 text-xs font-bold text-[var(--accent-primary)] transition-colors hover:bg-[var(--accent-primary)] hover:text-white"
          >
            <Layers className="h-4 w-4" aria-hidden="true" />
            <span>3D &amp; X-ray</span>
          </button>
        </div>
      </div>

      {/* Primary Bedside Cards: Red Flags + ER Splint */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Card 1: Red Flags & Neurovascular Check */}
        <section className="flex flex-col justify-between rounded-2xl border border-[var(--status-op)]/30 bg-[var(--bg-surface)] p-4 shadow-sm sm:p-5">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertTriangle
                  className="h-4 w-4 shrink-0 text-[var(--status-op)]"
                  aria-hidden="true"
                />
                <h3 className="text-sm font-bold uppercase tracking-wide text-[var(--text-primary)]">
                  Red Flags &amp; NV Check
                </h3>
              </div>

              <span
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-bold ${compMeta.className}`}
              >
                <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{compMeta.label}</span>
              </span>
            </div>

            <div className="rounded-xl border border-[var(--status-op)]/25 bg-[var(--status-op-bg)]/60 p-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--status-op)]">
                Top STAT Trigger
              </div>
              <p className="mt-1 text-sm font-semibold leading-snug text-[var(--text-primary)]">
                {topic.redFlags.urgentConsult[0]}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/60 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                <Activity className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>Focused NV Exam</span>
              </div>
              <p className="mt-1 text-sm leading-snug text-[var(--text-primary)]">
                {topic.quickAction.nvCheck}
              </p>
            </div>

            {showFullRedFlags && (
              <div className="space-y-3 border-t border-[var(--border-subtle)] pt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                <div>
                  <div className="font-bold uppercase tracking-wider text-[var(--status-op)]">
                    All Urgent Consult Triggers
                  </div>
                  <ul className="mt-1.5 space-y-1.5">
                    {topic.redFlags.urgentConsult.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--status-op)]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div className="font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Complete Neurovascular Checklist
                  </div>
                  <ul className="mt-1.5 space-y-1.5">
                    {topic.redFlags.neurovascularExam.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-primary)]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {topic.redFlags.openFxNote && (
                  <p className="rounded-lg border border-[var(--status-op)]/25 bg-[var(--status-op-bg)]/40 px-3 py-2 text-[var(--text-primary)]">
                    <span className="font-bold text-[var(--status-op)]">Open Fx: </span>
                    {topic.redFlags.openFxNote}
                  </p>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowFullRedFlags((prev) => !prev)}
            aria-expanded={showFullRedFlags}
            className="mt-3 inline-flex min-h-[44px] w-full items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/60 px-3.5 py-2 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <span>
              {showFullRedFlags
                ? 'Hide full red flags & NV exam'
                : `Full red flags & NV exam (${topic.redFlags.urgentConsult.length + topic.redFlags.neurovascularExam.length} items)`}
            </span>
            {showFullRedFlags ? (
              <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
          </button>
        </section>

        {/* Card 2: ER Splint & Immediate Action */}
        <section className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm sm:p-5">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Stethoscope
                className="h-4 w-4 shrink-0 text-[var(--accent-primary)]"
                aria-hidden="true"
              />
              <h3 className="text-sm font-bold uppercase tracking-wide text-[var(--text-primary)]">
                ER Splint &amp; Immediate Action
              </h3>
            </div>

            <div className="rounded-xl border border-[var(--accent-primary)]/30 bg-[var(--accent-soft)]/70 p-3.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                Splint / Immobilization
              </div>
              <p className="mt-1 text-sm font-bold leading-snug text-[var(--text-primary)]">
                {topic.quickAction.splint}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/60 p-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Key Bedside Pearl
              </div>
              <p className="mt-1 text-sm leading-snug text-[var(--text-secondary)]">
                {topic.quickAction.erPearl}
              </p>
            </div>

            {showFullErSteps && (
              <ol className="space-y-2 border-t border-[var(--border-subtle)] pt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                {topic.management.erInitial.map((step, idx) => (
                  <li key={step} className="flex gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[var(--accent-soft)] font-mono text-[11px] font-bold text-[var(--accent-primary)]">
                      {idx + 1}
                    </span>
                    <span className="text-[var(--text-primary)]">{step}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowFullErSteps((prev) => !prev)}
            aria-expanded={showFullErSteps}
            className="mt-3 inline-flex min-h-[44px] w-full items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/60 px-3.5 py-2 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <span>
              {showFullErSteps
                ? 'Hide full ER protocol steps'
                : `Full ER initial steps (${topic.management.erInitial.length} steps)`}
            </span>
            {showFullErSteps ? (
              <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
          </button>
        </section>
      </div>

      {/* Card 3: Quick Consult Triage Checklist */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wide text-[var(--text-primary)]">
              Consult or Not? — Quick Checklist
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Tap findings present to get an instant operative vs non-op verdict.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowRationale((prev) => !prev)}
              aria-pressed={showRationale}
              className="inline-flex min-h-[40px] items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
            >
              {showRationale ? 'Hide rationale' : 'Show rationale'}
            </button>

            {checkedIds.size > 0 && (
              <button
                type="button"
                onClick={() => setCheckedIds(new Set())}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Live Verdict Banner */}
        <div
          role="status"
          aria-live="polite"
          data-testid="quick-verdict-banner"
          className={`mt-3 rounded-xl border p-3.5 transition-colors ${verdictBannerClass}`}
        >
          {checkedIds.size === 0 ? (
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Consult Rule of Thumb
              </div>
              <p className="mt-1 text-sm font-semibold leading-snug text-[var(--text-primary)]">
                {topic.quickAction.consultTrigger}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold leading-snug">{verdict.headline}</div>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-primary)]">
                  {verdict.summary}
                </p>
              </div>
              <div className="shrink-0 font-mono text-[11px] font-semibold opacity-90">
                {verdict.counts.absoluteOp} abs · {verdict.counts.relativeOp} rel ·{' '}
                {verdict.counts.nonOpFavored} non-op
              </div>
            </div>
          )}
        </div>

        {/* Thumb-Friendly Checklist Groups */}
        <div className="mt-4 space-y-4">
          {groupedCriteria.map(({ category, title, accentClass, checkBgClass, Icon, items }) => (
            <div key={category} className="space-y-1.5">
              <div
                className={`flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${accentClass}`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{title}</span>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {items.map((item) => {
                  const isChecked = checkedIds.has(item.id);
                  return (
                    <label
                      key={item.id}
                      className={`flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl border px-3 py-2.5 transition-colors ${
                        isChecked
                          ? checkBgClass
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/45 hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleCriterion(item.id)}
                        className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[var(--accent-primary)]"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium leading-snug text-[var(--text-primary)]">
                          {item.label}
                        </span>
                        {showRationale && (
                          <span className="mt-1 block text-xs leading-snug text-[var(--text-secondary)]">
                            {item.rationale}
                          </span>
                        )}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Progressive Disclosure Footer CTA */}
      <div className="grid gap-2.5 sm:grid-cols-12">
        <button
          type="button"
          onClick={() => onOpenAtlas('types')}
          data-testid="open-full-atlas-cta"
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:opacity-95 sm:col-span-6"
        >
          <Layers className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Open Full Atlas (3D &amp; X-ray)</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onOpenAtlas('imaging')}
          className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)]/50 hover:bg-[var(--accent-soft)] sm:col-span-3"
        >
          <ScanLine className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>Imaging &amp; Params</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenAtlas('management')}
          className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)]/50 hover:bg-[var(--accent-soft)] sm:col-span-3"
        >
          <Stethoscope
            className="h-4 w-4 shrink-0 text-[var(--accent-primary)]"
            aria-hidden="true"
          />
          <span>Full Management</span>
        </button>
      </div>
    </article>
  );
}
