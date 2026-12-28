import { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  ExternalLink,
  Layers,
  ScanLine,
  Stethoscope,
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
    label: 'Default non-operative',
    className: 'border-status-nonop/35 bg-status-nonop-bg text-status-nonop',
  },
  operative: {
    label: 'Default operative',
    className: 'border-status-op/35 bg-status-op-bg text-status-op',
  },
  depends: {
    label: 'Case-dependent',
    className: 'border-status-relative/35 bg-status-relative-bg text-status-relative',
  },
};

const TABS: { id: SectionTab; label: string; icon: React.ComponentType<{ className?: string }> }[] =
  [
    { id: 'types', label: 'Types, 3D & X-ray', icon: Layers },
    { id: 'imaging', label: 'Imaging & limits', icon: ScanLine },
    { id: 'decision', label: 'Decision checker', icon: ClipboardCheck },
    { id: 'management', label: 'Management', icon: Stethoscope },
  ];

export function DetailPanel({ topic, isDark, requestedTab }: DetailPanelProps) {
  const [activeTab, setActiveTab] = useState<SectionTab>(requestedTab?.tab ?? 'types');
  const [subtypeIndex, setSubtypeIndex] = useState(0);
  const [showEpidemiology, setShowEpidemiology] = useState(false);

  useEffect(() => {
    setSubtypeIndex(0);
    setActiveTab('types');
    setShowEpidemiology(false);
  }, [topic.id]);

  useEffect(() => {
    if (requestedTab) {
      setActiveTab(requestedTab.tab);
    }
  }, [requestedTab]);

  const activeSubtype = topic.subtypes[subtypeIndex] ?? topic.subtypes[0];
  const mgmtMeta = activeSubtype ? DEFAULT_MGMT_META[activeSubtype.defaultManagement] : null;

  return (
    <article className="space-y-3.5">
      {/* Compact Clinical Masthead (deduplicated metadata, progressive epidemiology) */}
      <header className="space-y-1.5 border-b border-rule pb-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="text-xl font-normal text-ink sm:text-2xl">{topic.name}</h2>
              <span className="text-xs text-muted">
                {topic.region} / {topic.patientGroup === 'adult' ? 'Adult' : 'Pediatric'}
              </span>
            </div>
            <p className="max-w-[88ch] text-xs leading-relaxed text-ink-2 sm:text-sm">
              {topic.summary}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setShowEpidemiology((prev) => !prev)}
              aria-expanded={showEpidemiology}
              className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-control border border-rule bg-paper-2 px-2.5 text-xs font-medium text-ink-2 transition-colors hover:border-rule-2 hover:text-ink"
            >
              <span>Epidemiology</span>
              {showEpidemiology ? (
                <ChevronUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
            </button>

            <a
              href={topic.orthobulletsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control border border-rule-2 bg-paper-2 px-2.5 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent"
            >
              <span>Orthobullets</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>

        {showEpidemiology && (
          <p className="max-w-[88ch] border-t border-rule pt-2 text-xs leading-relaxed text-ink-2">
            <span className="font-medium text-ink">Epidemiology: </span>
            {topic.epidemiology}
          </p>
        )}
      </header>

      {/* Compact Collapsible ER Red Flags Strip */}
      <RedFlagsBanner redFlags={topic.redFlags} />

      {/* Section Tabs + Flat Content Stage */}
      <div className="space-y-3.5">
        <div
          role="tablist"
          aria-label="Fracture detail sections"
          className="no-scrollbar flex overflow-x-auto border-b border-rule"
        >
          {TABS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(id)}
                className={`-mb-px inline-flex shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'border-accent text-ink'
                    : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <div className="min-w-0">
          {activeTab === 'types' && activeSubtype && (
            <div className="space-y-3">
              {/* Compact Classification Header + Subtype Bar */}
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <h3 className="min-w-0 break-words text-base font-medium text-ink">
                    {topic.classificationSystem}
                  </h3>
                  <span className="num shrink-0 text-xs text-muted">
                    {topic.subtypes.length} subtypes
                  </span>
                </div>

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
              </div>

              {/* 3D Living Anatomy + X-ray + Subtype Dossier */}
              <div className="grid items-start gap-6 xl:grid-cols-12">
                <div className="min-w-0 xl:col-span-8">
                  <XrayPanel
                    fractureId={topic.id}
                    subtypeId={activeSubtype.id}
                    subtypeName={activeSubtype.name}
                    diagramKey={activeSubtype.diagramKey}
                    patientGroup={topic.patientGroup}
                    isDark={isDark}
                    xrays={getSubtypeXrays(activeSubtype.id)}
                  />
                </div>

                <aside className="min-w-0 space-y-4 border-t border-rule pt-4 xl:col-span-4 xl:border-t-0 xl:border-l xl:pt-0 xl:pl-6">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h4 className="min-w-0 flex-1 break-words text-base font-medium text-ink">
                        {activeSubtype.name}
                      </h4>
                      {mgmtMeta && (
                        <span
                          className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-control border px-2 py-0.5 text-xs font-medium ${mgmtMeta.className}`}
                        >
                          {mgmtMeta.label}
                        </span>
                      )}
                    </div>

                    <p className="text-sm leading-relaxed text-ink-2 break-words">
                      {activeSubtype.description}
                    </p>
                  </div>

                  {activeSubtype.mechanism && (
                    <div className="border-t border-rule pt-3 text-xs leading-relaxed text-ink-2 break-words">
                      <span className="font-medium text-ink">Mechanism: </span>
                      {activeSubtype.mechanism}
                    </div>
                  )}

                  <div className="border-t border-rule pt-3">
                    <div className="mb-2 text-xs font-medium text-muted">
                      Key radiographic &amp; clinical features
                    </div>
                    <ul className="space-y-2 text-sm text-ink">
                      {activeSubtype.keyFeatures.map((feature) => (
                        <li
                          key={feature}
                          className="border-l border-rule-2 pl-3 leading-snug break-words"
                        >
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                </aside>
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
