import { useEffect, useState } from 'react';
import {
  Activity,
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
    label: 'Default: Non-Operative',
    className:
      'border-[var(--status-nonop)]/35 bg-[var(--status-nonop-bg)] text-[var(--status-nonop)]',
  },
  operative: {
    label: 'Default: Operative',
    className:
      'border-[var(--status-op)]/35 bg-[var(--status-op-bg)] text-[var(--status-op)]',
  },
  depends: {
    label: 'Management: Depends',
    className:
      'border-[var(--status-relative)]/35 bg-[var(--status-relative-bg)] text-[var(--status-relative)]',
  },
};

const TABS: { id: SectionTab; label: string; icon: React.ComponentType<{ className?: string }> }[] =
  [
    { id: 'types', label: 'Types, 3D & X-ray', icon: Layers },
    { id: 'imaging', label: 'Imaging & Params', icon: ScanLine },
    { id: 'decision', label: 'Decision Checker', icon: ClipboardCheck },
    { id: 'management', label: 'Management', icon: Stethoscope },
  ];

export function DetailPanel({ topic, isDark, requestedTab }: DetailPanelProps) {
  const [activeTab, setActiveTab] = useState<SectionTab>(requestedTab?.tab ?? 'types');
  const [subtypeIndex, setSubtypeIndex] = useState(0);

  useEffect(() => {
    setSubtypeIndex(0);
    setActiveTab('types');
  }, [topic.id]);

  useEffect(() => {
    if (requestedTab) {
      setActiveTab(requestedTab.tab);
    }
  }, [requestedTab]);

  const activeSubtype = topic.subtypes[subtypeIndex] ?? topic.subtypes[0];
  const mgmtMeta = activeSubtype ? DEFAULT_MGMT_META[activeSubtype.defaultManagement] : null;

  return (
    <article className="space-y-5">
      {/* Header Card */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-2.5 py-0.5 font-semibold text-[var(--text-secondary)]">
                {topic.region}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-semibold ${
                  topic.patientGroup === 'adult'
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
                }`}
              >
                {topic.patientGroup === 'adult' ? 'Adult' : 'Pediatric'}
              </span>
              {topic.zoomRegion && (
                <span className="rounded-full border border-[var(--border-subtle)] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  {topic.zoomRegion}
                </span>
              )}
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              {topic.name}
            </h2>
          </div>

          <a
            href={topic.orthobulletsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[var(--accent-primary)]/30 bg-[var(--accent-soft)] px-3 py-2 text-xs font-semibold text-[var(--accent-primary)] transition-colors hover:bg-[var(--accent-primary)] hover:text-white"
          >
            <span>Orthobullets Reference</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">{topic.summary}</p>

        <div className="mt-3 flex items-start gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/60 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
          <Activity
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]"
            aria-hidden="true"
          />
          <div>
            <span className="font-bold text-[var(--text-primary)]">Epidemiology: </span>
            {topic.epidemiology}
          </div>
        </div>
      </div>

      {/* ER Red Flags Banner */}
      <RedFlagsBanner redFlags={topic.redFlags} />

      {/* Section Tabs + Content */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm">
        <div
          role="tablist"
          aria-label="Fracture detail sections"
          className="flex overflow-x-auto border-b border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/50 px-2 pt-2"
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
                className={`-mb-px inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-bold tracking-wide transition-colors sm:text-sm ${
                  isActive
                    ? 'border-[var(--accent-primary)] bg-[var(--bg-surface)] text-[var(--accent-primary)] rounded-t-lg'
                    : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-4 sm:p-6">
          {activeTab === 'types' && activeSubtype && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Classification System
                  </div>
                  <h3 className="break-words text-lg font-bold leading-snug text-[var(--text-primary)]">
                    {topic.classificationSystem}
                  </h3>
                </div>
                <span className="shrink-0 text-xs text-[var(--text-muted)]">
                  {topic.subtypes.length} subtypes
                </span>
              </div>

              {/* Subtype Selector Pills */}
              <div className="flex flex-wrap gap-2" role="group" aria-label="Fracture subtypes">
                {topic.subtypes.map((sub, idx) => {
                  const selected = idx === subtypeIndex;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setSubtypeIndex(idx)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all ${
                        selected
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white shadow-sm'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]/50 hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {sub.shortLabel}
                    </button>
                  );
                })}
              </div>

              {/* 3D Living Anatomy + X-ray + Subtype Details */}
              <div className="grid gap-5 xl:grid-cols-12">
                <div className="xl:col-span-8">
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

                <div className="flex flex-col justify-between space-y-4 xl:col-span-4">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h4 className="text-base font-bold text-[var(--text-primary)]">
                        {activeSubtype.name}
                      </h4>
                      {mgmtMeta && (
                        <span
                          className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${mgmtMeta.className}`}
                        >
                          {mgmtMeta.label}
                        </span>
                      )}
                    </div>

                    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                      {activeSubtype.description}
                    </p>

                    {activeSubtype.mechanism && (
                      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/60 px-3 py-2 text-xs text-[var(--text-secondary)]">
                        <span className="font-bold text-[var(--text-primary)]">Mechanism: </span>
                        {activeSubtype.mechanism}
                      </div>
                    )}

                    <div>
                      <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                        Key Radiographic &amp; Clinical Features
                      </div>
                      <ul className="space-y-1.5 text-sm text-[var(--text-primary)]">
                        {activeSubtype.keyFeatures.map((feature) => (
                          <li key={feature} className="flex gap-2 leading-snug">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-primary)]" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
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
