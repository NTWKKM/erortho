import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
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

const OUTLINE_SECTIONS: { id: SectionTab; label: string; domId: string }[] = [
  { id: 'types', label: 'Types', domId: 'section-types' },
  { id: 'imaging', label: 'Imaging', domId: 'section-imaging' },
  { id: 'decision', label: 'Decision', domId: 'section-decision' },
  { id: 'management', label: 'Management', domId: 'section-management' },
];

export function DetailPanel({ topic, isDark, requestedTab }: DetailPanelProps) {
  const [activeSection, setActiveSection] = useState<SectionTab>(requestedTab?.tab ?? 'types');
  const [subtypeIndex, setSubtypeIndex] = useState(0);
  const [showImaging, setShowImaging] = useState(false);
  const [showKeyPoints, setShowKeyPoints] = useState(false);
  const outlineNavRef = useRef<HTMLElement>(null);

  const getScrollOffset = useCallback(() => {
    const rawHeader = getComputedStyle(document.documentElement)
      .getPropertyValue('--header-height')
      .trim();
    const headerHeight = Number.parseFloat(rawHeader);
    const resolvedHeader = Number.isFinite(headerHeight) && headerHeight > 0 ? headerHeight : 52;
    const outlineHeight = outlineNavRef.current?.getBoundingClientRect().height || 40;
    return resolvedHeader + outlineHeight + 16;
  }, []);

  const scrollToSection = useCallback(
    (section: SectionTab) => {
      setActiveSection(section);
      if (section === 'imaging') {
        setShowImaging(true);
      }
      window.requestAnimationFrame(() => {
        const target = document.getElementById(`section-${section}`);
        if (!target) return;
        const prefersReduced =
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const top = Math.max(
          0,
          target.getBoundingClientRect().top + window.scrollY - getScrollOffset(),
        );
        window.scrollTo({
          top,
          behavior: prefersReduced ? 'auto' : 'smooth',
        });
      });
    },
    [getScrollOffset],
  );

  useEffect(() => {
    setSubtypeIndex(0);
    setActiveSection('types');
    setShowImaging(false);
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

  // Scroll-spy for sticky outline quicklink bar
  useEffect(() => {
    let rafId = 0;
    const updateActive = () => {
      rafId = 0;
      const offset = getScrollOffset() + 8;
      let current: SectionTab = 'types';
      for (const { id, domId } of OUTLINE_SECTIONS) {
        const el = document.getElementById(domId);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= offset) {
          current = id;
        }
      }
      setActiveSection(current);
    };
    const handleScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateActive);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    updateActive();
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [topic.id, showImaging, getScrollOffset]);

  const activeSubtype = topic.subtypes[subtypeIndex] ?? topic.subtypes[0];
  const mgmtMeta = activeSubtype ? DEFAULT_MGMT_META[activeSubtype.defaultManagement] : null;
  const viewCount =
    topic.imaging.standardViews.length + topic.imaging.specialViews.length;
  const paramCount = topic.imaging.radiographicParameters.length;

  return (
    <article aria-labelledby="active-topic-heading" className="space-y-4">
      <h2 id="active-topic-heading" className="sr-only">
        {topic.name}
      </h2>

      {/* Sticky Outline Quicklink Bar */}
      <nav
        ref={outlineNavRef}
        aria-label="Section outline"
        style={{ top: 'var(--header-height, 52px)' }}
        className="sticky z-30 -mx-4 flex gap-5 overflow-x-auto border-b border-rule bg-paper/95 px-4 backdrop-blur-sm no-scrollbar sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8"
      >
        {OUTLINE_SECTIONS.map(({ id, label }) => {
          const isActive = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              aria-current={isActive ? 'location' : undefined}
              onClick={() => scrollToSection(id)}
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
      </nav>

      {/* Section 1: Types (3D & X-ray Stage + Subtypes) */}
      <section id="section-types" className="scroll-mt-28 space-y-3">
        {activeSubtype && (
          <>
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
          </>
        )}
      </section>

      {/* Section 2: Imaging (Collapsible by default) */}
      <section id="section-imaging" className="scroll-mt-28 border-t border-rule pt-4">
        <button
          type="button"
          onClick={() => setShowImaging((prev) => !prev)}
          aria-expanded={showImaging}
          className="flex w-full items-center justify-between gap-3 rounded-control border border-rule bg-paper-2 px-3.5 py-2.5 text-left transition-colors hover:border-rule-2 hover:text-ink"
        >
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <h2 className="text-base font-medium text-ink">Imaging</h2>
            <span className="text-xs text-muted">
              {viewCount} {viewCount === 1 ? 'view' : 'views'} · {paramCount}{' '}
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
          <div className="mt-4">
            <ImagingSection imaging={topic.imaging} />
          </div>
        )}
      </section>

      {/* Section 3: Decision */}
      <section id="section-decision" className="scroll-mt-28 space-y-3 border-t border-rule pt-6">
        <h2 className="text-base font-medium text-ink">Decision</h2>
        <DecisionChecker fractureId={topic.id} criteria={topic.decisionCriteria} />
      </section>

      {/* Section 4: Management */}
      <section id="section-management" className="scroll-mt-28 space-y-3 border-t border-rule pt-6">
        <h2 className="text-base font-medium text-ink">Management</h2>
        <ManagementSection indications={topic.indications} management={topic.management} />
      </section>
    </article>
  );
}
