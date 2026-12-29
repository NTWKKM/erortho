import { useCallback, useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { getSubtypeXrays } from '../data/xrays';
import type { FractureSubtype, FractureTopic } from '../types/fracture';
import { DecisionChecker } from './DecisionChecker';
import { ImagingSection } from './ImagingSection';
import { ManagementSection } from './ManagementSection';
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

export function DetailPanel({ topic, isDark, requestedTab }: DetailPanelProps) {
  const [subtypeIndex, setSubtypeIndex] = useState(0);
  const [showImaging, setShowImaging] = useState(false);
  const [showOverview, setShowOverview] = useState(false);
  const [showKeyPoints, setShowKeyPoints] = useState(false);

  const scrollToSection = useCallback((section: SectionTab) => {
    if (section === 'imaging') {
      setShowImaging(true);
    }
    window.requestAnimationFrame(() => {
      const target = document.getElementById(`section-${section}`);
      if (!target) return;
      const rawHeader = getComputedStyle(document.documentElement)
        .getPropertyValue('--header-height')
        .trim();
      const headerHeight = Number.parseFloat(rawHeader);
      const offset = (Number.isFinite(headerHeight) && headerHeight > 0 ? headerHeight : 44) + 12;
      const prefersReduced =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - offset);
      window.scrollTo({
        top,
        behavior: prefersReduced ? 'auto' : 'smooth',
      });
    });
  }, []);

  useEffect(() => {
    setSubtypeIndex(0);
    setShowImaging(false);
    setShowOverview(false);
    setShowKeyPoints(false);
  }, [topic.id]);

  useEffect(() => {
    setShowKeyPoints(false);
  }, [subtypeIndex]);

  useEffect(() => {
    if (requestedTab) {
      scrollToSection(requestedTab.tab);
    }
  }, [requestedTab, scrollToSection]);

  const activeSubtype = topic.subtypes[subtypeIndex] ?? topic.subtypes[0];
  const mgmtMeta = activeSubtype ? DEFAULT_MGMT_META[activeSubtype.defaultManagement] : null;
  const viewCount =
    topic.imaging.standardViews.length + topic.imaging.specialViews.length;
  const paramCount = topic.imaging.radiographicParameters.length;

  const subtypePills = (
    <div className="flex flex-wrap gap-1" role="group" aria-label="Fracture subtypes">
      {topic.subtypes.map((sub, idx) => {
        const selected = idx === subtypeIndex;
        return (
          <button
            key={sub.id}
            type="button"
            onClick={() => setSubtypeIndex(idx)}
            className={`max-w-full truncate whitespace-nowrap rounded-control border px-2 py-0.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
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
  );

  return (
    <article aria-labelledby="active-topic-heading" className="space-y-3">
      <h2 id="active-topic-heading" className="sr-only">
        {topic.name}
      </h2>

      {/* Stage: Subtypes + 3D & X-ray Viewport + Inline Key Points */}
      <section id="section-types" className="scroll-mt-16 space-y-2">
        {activeSubtype && (
          <>
            <XrayPanel
              headerLeft={subtypePills}
              fractureId={topic.id}
              subtypeId={activeSubtype.id}
              subtypeName={activeSubtype.name}
              diagramKey={activeSubtype.diagramKey}
              patientGroup={topic.patientGroup}
              isDark={isDark}
              xrays={getSubtypeXrays(activeSubtype.id)}
            />

            <div className="border-t border-rule pt-2">
              <button
                type="button"
                onClick={() => setShowKeyPoints((prev) => !prev)}
                aria-expanded={showKeyPoints}
                className="flex w-full items-center justify-between gap-3 text-left text-sm transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <span className="min-w-0 break-words font-medium text-ink">
                    {activeSubtype.name}
                  </span>
                  {mgmtMeta && (
                    <span className={`shrink-0 text-xs font-medium ${mgmtMeta.className}`}>
                      {mgmtMeta.label}
                    </span>
                  )}
                  <span className="truncate text-xs text-muted">
                    {topic.classificationSystem}
                  </span>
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
                <div className="mt-2 grid gap-4 border-t border-rule pt-2 md:grid-cols-2">
                  <div className="min-w-0">
                    <div className="mb-1 text-xs font-medium text-muted">Key features</div>
                    <ul className="space-y-1 text-sm text-ink">
                      {activeSubtype.keyFeatures.map((feature) => (
                        <li key={feature} className="leading-snug break-words">
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="min-w-0 space-y-1.5 md:border-l md:border-rule md:pl-4">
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
          </>
        )}
      </section>

      {/* 1. Decision (expanded) */}
      <section id="section-decision" className="scroll-mt-16 space-y-2 border-t border-rule pt-3">
        <h2 className="text-sm font-medium text-ink">Decision</h2>
        <DecisionChecker fractureId={topic.id} criteria={topic.decisionCriteria} />
      </section>

      {/* 2. Management (expanded) */}
      <section id="section-management" className="scroll-mt-16 space-y-2 border-t border-rule pt-3">
        <h2 className="text-sm font-medium text-ink">Management</h2>
        <ManagementSection indications={topic.indications} management={topic.management} />
      </section>

      {/* 3. Imaging (borderless hairline disclosure, collapsed by default) */}
      <section id="section-imaging" className="scroll-mt-16 border-t border-rule pt-2.5">
        <button
          type="button"
          onClick={() => setShowImaging((prev) => !prev)}
          aria-expanded={showImaging}
          className="flex w-full items-center justify-between gap-3 py-0.5 text-left transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <h2 className="text-sm font-medium text-ink">Imaging</h2>
            <span className="text-xs text-muted">
              {viewCount} {viewCount === 1 ? 'view' : 'views'}, {paramCount}{' '}
              {paramCount === 1 ? 'parameter' : 'parameters'}
            </span>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium text-muted">
            <span>{showImaging ? 'Hide' : 'Show'}</span>
            {showImaging ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </span>
        </button>

        {showImaging && (
          <div className="mt-2.5">
            <ImagingSection imaging={topic.imaging} />
          </div>
        )}
      </section>

      {/* 4. Overview (borderless hairline disclosure, collapsed by default) */}
      <section id="section-overview" className="scroll-mt-16 border-t border-rule pt-2.5">
        <button
          type="button"
          onClick={() => setShowOverview((prev) => !prev)}
          aria-expanded={showOverview}
          className="flex w-full items-center justify-between gap-3 py-0.5 text-left transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <h2 className="text-sm font-medium text-ink">Overview</h2>
            <span className="text-xs text-muted">{topic.region}</span>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium text-muted">
            <span>{showOverview ? 'Hide' : 'Show'}</span>
            {showOverview ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </span>
        </button>

        {showOverview && (
          <div className="mt-2.5 space-y-2 border-t border-rule pt-2.5 text-sm">
            <p className="leading-relaxed text-ink-2 break-words">{topic.summary}</p>
            <p className="text-xs leading-relaxed text-muted break-words">
              <span className="font-medium text-ink">Epidemiology: </span>
              {topic.epidemiology}
            </p>
            {topic.quickAction?.splint && (
              <p className="text-xs leading-relaxed text-muted break-words">
                <span className="font-medium text-ink">Initial splint: </span>
                {topic.quickAction.splint}
              </p>
            )}
          </div>
        )}
      </section>

      {/* Quiet Hairline Footer */}
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-2.5 text-xs text-muted">
        <span title="3D bone and arterial meshes derived from BodyParts3D 4.0 (DBCLS, CC BY 4.0)">
          BodyParts3D (CC BY 4.0)
        </span>
        <a
          href={topic.orthobulletsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-medium text-ink-2 transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <span>Orthobullets</span>
          <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
        </a>
      </footer>
    </article>
  );
}
