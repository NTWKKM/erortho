import { useEffect, useState } from 'react';
import {
  AlertOctagon,
  ChevronDown,
  ChevronUp,
  ExternalLink,
} from 'lucide-react';
import { getSubtypeXrays } from '../data/xrays';
import type { FractureSubtype, FractureTopic } from '../types/fracture';
import { DecisionChecker } from './DecisionChecker';
import { ImagingSection } from './ImagingSection';
import { ManagementSection } from './ManagementSection';
import { RedFlagsBanner } from './RedFlagsBanner';
import { XrayPanel } from './XrayPanel';

export type SectionTab = 'types' | 'imaging' | 'decision' | 'management';

interface DetailPanelProps {
  topic: FractureTopic;
  isDark: boolean;
  requestedTab?: { tab: SectionTab; nonce: number } | null;
}

const DEFAULT_MGMT_META: Record<
  FractureSubtype['defaultManagement'],
  { label: string; className: string }
> = {
  'non-operative': {
    label: 'Non-op',
    className: 'text-status-nonop',
  },
  operative: {
    label: 'Operative',
    className: 'text-status-op',
  },
  depends: {
    label: 'Case-dependent',
    className: 'text-status-relative',
  },
};

const COMPARTMENT_META: Record<
  FractureTopic['redFlags']['compartmentRisk'],
  { label: string; textClass: string }
> = {
  low: { label: 'Low', textClass: 'text-status-nonop' },
  moderate: { label: 'Mod', textClass: 'text-status-relative' },
  high: { label: 'High', textClass: 'text-status-op' },
};

const TABS: { id: SectionTab; label: string }[] = [
  { id: 'types', label: 'Types' },
  { id: 'imaging', label: 'Imaging' },
  { id: 'decision', label: 'Decision' },
  { id: 'management', label: 'Management' },
];

export function DetailPanel({ topic, isDark, requestedTab }: DetailPanelProps) {
  const [activeTab, setActiveTab] = useState<SectionTab>(requestedTab?.tab ?? 'types');
  const [subtypeIndex, setSubtypeIndex] = useState(0);
  const [showOverview, setShowOverview] = useState(false);
  const [showRedFlags, setShowRedFlags] = useState(false);
  const [showKeyPoints, setShowKeyPoints] = useState(false);

  useEffect(() => {
    setSubtypeIndex(0);
    setActiveTab('types');
    setShowOverview(false);
    setShowRedFlags(false);
    setShowKeyPoints(false);
  }, [topic.id]);

  useEffect(() => {
    setShowKeyPoints(false);
  }, [subtypeIndex]);

  useEffect(() => {
    if (requestedTab) {
      setActiveTab(requestedTab.tab);
    }
  }, [requestedTab]);

  const activeSubtype = topic.subtypes[subtypeIndex] ?? topic.subtypes[0];
  const mgmtMeta = activeSubtype ? DEFAULT_MGMT_META[activeSubtype.defaultManagement] : null;
  const risk = COMPARTMENT_META[topic.redFlags.compartmentRisk];

  return (
    <article className="space-y-3">
      {/* Single-row Compact Masthead */}
      <header className="border-b border-rule pb-2.5">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <h2 className="text-xl font-normal text-ink sm:text-2xl">{topic.name}</h2>
            <span className="text-xs text-muted">{topic.region}</span>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setShowRedFlags((prev) => !prev);
                setShowOverview(false);
              }}
              aria-expanded={showRedFlags}
              className={`inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control border px-2.5 text-xs font-medium transition-colors ${
                showRedFlags
                  ? 'border-rule-2 bg-paper-3 text-ink'
                  : 'border-rule bg-paper-2 text-ink-2 hover:border-rule-2 hover:text-ink'
              }`}
            >
              <AlertOctagon className={`h-3.5 w-3.5 shrink-0 ${risk.textClass}`} aria-hidden="true" />
              <span>Red flags</span>
              <span className={`text-[11px] ${risk.textClass}`}>
                (Compartment risk: {risk.label})
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowOverview((prev) => !prev);
                setShowRedFlags(false);
              }}
              aria-expanded={showOverview}
              className={`inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-control border px-2.5 text-xs font-medium transition-colors ${
                showOverview
                  ? 'border-rule-2 bg-paper-3 text-ink'
                  : 'border-rule bg-paper-2 text-ink-2 hover:border-rule-2 hover:text-ink'
              }`}
            >
              <span>Overview</span>
              {showOverview ? (
                <ChevronUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
            </button>

            <a
              href={topic.orthobulletsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-control px-2 text-xs font-medium text-muted transition-colors hover:text-accent"
            >
              <span>Orthobullets</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      {/* Collapsible Red Flags Panel */}
      {showRedFlags && <RedFlagsBanner redFlags={topic.redFlags} />}

      {/* Collapsible Overview Panel */}
      {showOverview && (
        <section
          aria-label="Topic overview"
          className="space-y-2 border-b border-rule pb-3 text-sm leading-relaxed text-ink-2"
        >
          <p className="max-w-[88ch]">{topic.summary}</p>
          <p className="max-w-[88ch] text-xs">
            <span className="font-medium text-ink">Epidemiology: </span>
            {topic.epidemiology}
          </p>
          {topic.quickAction?.splint && (
            <p className="max-w-[88ch] text-xs">
              <span className="font-medium text-ink">ER splint: </span>
              {topic.quickAction.splint}
            </p>
          )}
        </section>
      )}

      {/* Minimal Hairline Section Tabs */}
      <div className="space-y-3">
        <div
          role="tablist"
          aria-label="Fracture detail sections"
          className="no-scrollbar flex gap-5 overflow-x-auto border-b border-rule"
        >
          {TABS.map(({ id, label }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(id)}
                className={`-mb-px shrink-0 whitespace-nowrap border-b-2 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'border-accent text-ink'
                    : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="min-w-0">
          {activeTab === 'types' && activeSubtype && (
            <div className="space-y-3">
              {/* Single Row: Subtype Pills + Quiet Classification Label */}
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Fracture subtypes">
                  {topic.subtypes.map((sub, idx) => {
                    const selected = idx === subtypeIndex;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => setSubtypeIndex(idx)}
                        className={`max-w-full truncate whitespace-nowrap rounded-control border px-2.5 py-1 text-xs font-medium transition-colors ${
                          selected
                            ? 'border-accent bg-accent-soft text-accent'
                            : 'border-rule bg-paper-2 text-ink-2 hover:border-rule-2 hover:text-ink'
                        }`}
                      >
                        {sub.shortLabel}
                      </button>
                    );
                  })}
                </div>

                <span className="truncate text-xs text-muted">
                  {topic.classificationSystem}
                </span>
              </div>

              {/* 100% Full-Width 3D & X-ray Stage */}
              <XrayPanel
                fractureId={topic.id}
                subtypeId={activeSubtype.id}
                subtypeName={activeSubtype.name}
                diagramKey={activeSubtype.diagramKey}
                patientGroup={topic.patientGroup}
                isDark={isDark}
                xrays={getSubtypeXrays(activeSubtype.id)}
              />

              {/* Compact Collapsible Subtype Key Points Bar */}
              <div className="border-t border-rule pt-2.5">
                <button
                  type="button"
                  onClick={() => setShowKeyPoints((prev) => !prev)}
                  aria-expanded={showKeyPoints}
                  className="flex w-full items-center justify-between gap-3 text-left text-sm transition-colors hover:text-accent"
                >
                  <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5">
                    <span className="min-w-0 break-words font-medium text-ink">
                      {activeSubtype.name}
                    </span>
                    {mgmtMeta && (
                      <span className={`shrink-0 text-xs font-medium ${mgmtMeta.className}`}>
                        {mgmtMeta.label}
                      </span>
                    )}
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium text-muted">
                    <span>{showKeyPoints ? 'Hide notes' : 'Key points'}</span>
                    {showKeyPoints ? (
                      <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </span>
                </button>

                {showKeyPoints && (
                  <div className="mt-3 grid gap-5 border-t border-rule pt-3 md:grid-cols-2">
                    <div className="min-w-0">
                      <div className="mb-1.5 text-xs font-medium text-muted">
                        Key features
                      </div>
                      <ul className="space-y-1.5 text-sm text-ink">
                        {activeSubtype.keyFeatures.map((feature) => (
                          <li key={feature} className="leading-snug break-words">
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="min-w-0 space-y-2 md:border-l md:border-rule md:pl-5">
                      <p className="text-sm leading-relaxed text-ink-2 break-words">
                        {activeSubtype.description}
                      </p>
                      {activeSubtype.mechanism && (
                        <p className="text-xs leading-relaxed text-muted break-words">
                          <span className="font-medium text-ink">Mechanism: </span>
                          {activeSubtype.mechanism}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'imaging' && <ImagingSection imaging={topic.imaging} />}

          {activeTab === 'decision' && (
            <DecisionChecker fractureId={topic.id} criteria={topic.decisionCriteria} />
          )}

          {activeTab === 'management' && (
            <ManagementSection indications={topic.indications} management={topic.management} />
          )}
        </div>
      </div>
    </article>
  );
}
