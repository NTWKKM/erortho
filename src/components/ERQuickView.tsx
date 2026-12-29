import { useEffect, useMemo, useRef, useState } from 'react';
import {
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
    label: 'High compartment risk',
    className: 'border-status-op/40 bg-status-op-bg text-status-op',
  },
  moderate: {
    label: 'Moderate compartment risk',
    className: 'border-status-relative/40 bg-status-relative-bg text-status-relative',
  },
  low: {
    label: 'Low compartment risk',
    className: 'border-status-nonop/35 bg-status-nonop-bg text-status-nonop',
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
    title: 'Absolute operative / urgent consult',
    accentClass: 'text-status-op',
    checkBgClass: 'border-status-op/45 bg-status-op-bg',
    Icon: AlertOctagon,
  },
  {
    category: 'relative-op',
    title: 'Relative operative, discuss ortho',
    accentClass: 'text-status-relative',
    checkBgClass: 'border-status-relative/45 bg-status-relative-bg',
    Icon: Scale,
  },
  {
    category: 'non-op-favored',
    title: 'Stable / non-operative favored',
    accentClass: 'text-status-nonop',
    checkBgClass: 'border-status-nonop/45 bg-status-nonop-bg',
    Icon: CheckCircle2,
  },
];

export function ERQuickView({ topic, onOpenAtlas }: ERQuickViewProps) {
  const [checkedIds, setCheckedIds] = useState<Set<string>>(() => new Set());
  const [showFullRedFlags, setShowFullRedFlags] = useState(false);
  const [showFullErSteps, setShowFullErSteps] = useState(false);
  const [showRationale, setShowRationale] = useState(false);
  const rationaleBtnRef = useRef<HTMLButtonElement>(null);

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
      ? 'border-status-op/45 bg-status-op-bg text-status-op'
      : verdict.recommendation === 'relative-op'
        ? 'border-status-relative/45 bg-status-relative-bg text-status-relative'
        : verdict.recommendation === 'non-operative'
          ? 'border-status-nonop/45 bg-status-nonop-bg text-status-nonop'
          : 'border-rule bg-paper-3/60 text-ink';

  return (
    <article data-testid="er-quick-view" className="space-y-5">
      {/* Compact Flat Masthead */}
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-rule pb-3.5">
        <div className="min-w-0 flex-1 space-y-1">
          <h2 className="text-xl font-normal text-ink sm:text-2xl">{topic.name}</h2>
          <div className="space-y-0.5 text-xs text-muted">
            <div>
              {topic.patientGroup === 'adult' ? 'Adult' : 'Pediatric'} / {topic.region}
            </div>
            <div className="break-words">{topic.classificationSystem}</div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenAtlas('types')}
          className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control border border-rule-2 bg-paper-2 px-3.5 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent"
        >
          <Layers className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          <span>3D &amp; X-ray</span>
        </button>
      </header>

      {/* Primary Bedside Split: Red Flags + ER Splint (single elevation, internal hairlines) */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Panel 1: Red Flags & Neurovascular Check */}
        <section className="flex min-w-0 flex-col justify-between rounded-control border border-status-op/35 bg-paper-2 p-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertTriangle
                  className="h-4 w-4 shrink-0 text-status-op"
                  aria-hidden="true"
                />
                <h3 className="text-sm font-medium text-ink">Red flags &amp; NV check</h3>
              </div>

              <span
                className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-control border px-2 py-0.5 text-xs font-medium ${compMeta.className}`}
              >
                <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{compMeta.label}</span>
              </span>
            </div>

            <div className="border-t border-rule pt-3">
              <div className="text-xs font-medium text-status-op">Top STAT trigger</div>
              <p className="mt-1 text-sm font-medium leading-snug text-ink break-words">
                {topic.redFlags.urgentConsult[0]}
              </p>
            </div>

            <div className="border-t border-rule pt-3">
              <div className="text-xs font-medium text-muted">Focused NV exam</div>
              <p className="mt-1 text-sm leading-snug text-ink-2 break-words">
                {topic.quickAction?.nvCheck ?? topic.redFlags.neurovascularExam[0] ?? 'Assess distal pulses, motor, and sensation.'}
              </p>
            </div>

            {showFullRedFlags && (
              <div className="space-y-3 border-t border-rule pt-3 text-xs leading-relaxed text-ink-2">
                <div>
                  <div className="font-medium text-status-op">All urgent consult triggers</div>
                  <ul className="mt-1.5 space-y-1.5 text-ink">
                    {topic.redFlags.urgentConsult.map((item) => (
                      <li key={item} className="leading-snug break-words">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-rule pt-2.5">
                  <div className="font-medium text-muted">Complete neurovascular checklist</div>
                  <ul className="mt-1.5 space-y-1.5 text-ink">
                    {topic.redFlags.neurovascularExam.map((item) => (
                      <li key={item} className="leading-snug break-words">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                {topic.redFlags.openFxNote && (
                  <p className="border-t border-rule pt-2.5 text-ink break-words">
                    <span className="font-medium text-status-op">Open Fx: </span>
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
            className="mt-4 inline-flex min-h-[42px] w-full items-center justify-between gap-2 border-t border-rule pt-3 text-left text-xs font-medium text-ink-2 transition-colors hover:text-ink"
          >
            <span className="truncate">
              {showFullRedFlags
                ? 'Hide full red flags & NV exam'
                : `Full red flags & NV exam (${topic.redFlags.urgentConsult.length + topic.redFlags.neurovascularExam.length})`}
            </span>
            {showFullRedFlags ? (
              <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
          </button>
        </section>

        {/* Panel 2: ER Splint & Immediate Action */}
        <section className="flex min-w-0 flex-col justify-between rounded-control border border-rule bg-paper-2 p-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Stethoscope className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <h3 className="text-sm font-medium text-ink">ER splint &amp; immediate action</h3>
            </div>

            <div className="border-t border-rule pt-3">
              <div className="text-xs font-medium text-accent">Splint / immobilization</div>
              <p className="mt-1 text-sm font-medium leading-snug text-ink break-words">
                {topic.quickAction?.splint ?? topic.management.erInitial[0] ?? 'Immobilize in functional position.'}
              </p>
            </div>

            <div className="border-t border-rule pt-3">
              <div className="text-xs font-medium text-muted">Key bedside pearl</div>
              <p className="mt-1 text-sm leading-snug text-ink-2 break-words">
                {topic.quickAction?.erPearl ?? topic.summary}
              </p>
            </div>

            {showFullErSteps && (
              <ol className="space-y-2 border-t border-rule pt-3 text-xs leading-relaxed text-ink">
                {topic.management.erInitial.map((step, idx) => (
                  <li key={step} className="flex gap-2.5">
                    <span className="num shrink-0 font-medium text-accent">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="min-w-0 flex-1 break-words">{step}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowFullErSteps((prev) => !prev)}
            aria-expanded={showFullErSteps}
            className="mt-4 inline-flex min-h-[42px] w-full items-center justify-between gap-2 border-t border-rule pt-3 text-left text-xs font-medium text-ink-2 transition-colors hover:text-ink"
          >
            <span className="truncate">
              {showFullErSteps
                ? 'Hide full ER protocol steps'
                : `Full ER initial steps (${topic.management.erInitial.length})`}
            </span>
            {showFullErSteps ? (
              <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
          </button>
        </section>
      </div>

      {/* Panel 3: Quick Consult Triage Checklist */}
      <section className="rounded-control border border-rule bg-paper-2 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-sm font-medium text-ink">Consult checklist</h3>
            <p className="text-xs text-muted">
              Tap findings present to get an instant operative vs non-op verdict.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              ref={rationaleBtnRef}
              type="button"
              onClick={() => setShowRationale((prev) => !prev)}
              aria-pressed={showRationale}
              className="inline-flex min-h-[38px] shrink-0 items-center whitespace-nowrap rounded-control border border-rule bg-paper-3 px-3 text-xs font-medium text-ink-2 transition-colors hover:border-rule-2 hover:text-ink"
            >
              {showRationale ? 'Hide rationale' : 'Show rationale'}
            </button>

            {checkedIds.size > 0 && (
              <button
                type="button"
                onClick={() => {
                  rationaleBtnRef.current?.focus();
                  setCheckedIds(new Set());
                }}
                className="inline-flex min-h-[38px] shrink-0 items-center gap-1 whitespace-nowrap rounded-control border border-rule bg-paper-3 px-3 text-xs font-medium text-ink-2 transition-colors hover:border-rule-2 hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Live Verdict Strip */}
        <div
          role="status"
          aria-live="polite"
          data-testid="quick-verdict-banner"
          className={`mt-3 rounded-control border p-3.5 transition-colors ${verdictBannerClass}`}
        >
          {checkedIds.size === 0 ? (
            <div>
              <div className="text-xs font-medium text-muted">Consult rule of thumb</div>
              <p className="mt-1 text-sm font-medium leading-snug text-ink break-words">
                {topic.quickAction?.consultTrigger ?? topic.redFlags.urgentConsult[0] ?? 'Consult orthopedics per clinical criteria.'}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium leading-snug">{verdict.headline}</div>
                <p className="mt-0.5 text-xs leading-relaxed text-ink">{verdict.summary}</p>
              </div>
              <div className="num flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium">
                <span>Abs {verdict.counts.absoluteOp}</span>
                <span>Rel {verdict.counts.relativeOp}</span>
                <span>Non-op {verdict.counts.nonOpFavored}</span>
              </div>
            </div>
          )}
        </div>

        {/* Thumb-Friendly Checklist Groups */}
        <div className="mt-4 space-y-4">
          {groupedCriteria.map(({ category, title, accentClass, checkBgClass, Icon, items }) => (
            <div key={category} className="space-y-2">
              <div className={`flex items-center gap-1.5 text-xs font-medium ${accentClass}`}>
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{title}</span>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {items.map((item) => {
                  const isChecked = checkedIds.has(item.id);
                  return (
                    <label
                      key={item.id}
                      className={`flex min-h-[44px] cursor-pointer items-start gap-3 rounded-control border px-3 py-2.5 transition-colors ${
                        isChecked
                          ? checkBgClass
                          : 'border-rule bg-paper hover:border-rule-2'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleCriterion(item.id)}
                        className="mt-0.5 h-4 w-4 shrink-0 rounded-control accent-accent"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-normal leading-snug text-ink break-words">
                          {item.label}
                        </span>
                        {showRationale && (
                          <span className="mt-1 block text-xs leading-snug text-ink-2 break-words">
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

      {/* Progressive Disclosure Footer Actions */}
      <div className="grid gap-2.5 sm:grid-cols-12">
        <button
          type="button"
          onClick={() => onOpenAtlas('types')}
          data-testid="open-full-atlas-cta"
          className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-control bg-accent px-4 text-sm font-medium text-accent-ink transition-colors hover:bg-accent-hi sm:col-span-6"
        >
          <Layers className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Full atlas</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onOpenAtlas('imaging')}
          className="inline-flex min-h-[46px] items-center justify-center gap-1.5 whitespace-nowrap rounded-control border border-rule-2 bg-paper-2 px-3.5 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent sm:col-span-3"
        >
          <ScanLine className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          <span>Imaging &amp; limits</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenAtlas('management')}
          className="inline-flex min-h-[46px] items-center justify-center gap-1.5 whitespace-nowrap rounded-control border border-rule-2 bg-paper-2 px-3.5 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent sm:col-span-3"
        >
          <Stethoscope className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          <span>Management</span>
        </button>
      </div>
    </article>
  );
}
