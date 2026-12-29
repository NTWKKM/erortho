import { useEffect, useRef, useState } from 'react';
import {
  AlertOctagon,
  Bone,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Moon,
  Sun,
  Syringe,
} from 'lucide-react';
import type { FractureId, FractureTopic, PatientGroup } from '../types/fracture';
import { RedFlagsBanner } from './RedFlagsBanner';
import { TopicNavBar } from './TopicNavBar';

type HeaderDrawer = 'none' | 'red-flags' | 'overview';

const COMPARTMENT_META: Record<
  FractureTopic['redFlags']['compartmentRisk'],
  { label: string; textClass: string }
> = {
  low: { label: 'Low', textClass: 'text-status-nonop' },
  moderate: { label: 'Mod', textClass: 'text-status-relative' },
  high: { label: 'High', textClass: 'text-status-op' },
};

interface HeaderProps {
  topics: FractureTopic[];
  patientGroup: PatientGroup;
  selectedId: FractureId;
  selectedTopic: FractureTopic | undefined;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenOpenFxGuide: () => void;
  onChangePatientGroup: (group: PatientGroup) => void;
  onSelectFracture: (id: FractureId) => void;
}

export function Header({
  topics,
  patientGroup,
  selectedId,
  selectedTopic,
  isDark,
  onToggleTheme,
  onOpenOpenFxGuide,
  onChangePatientGroup,
  onSelectFracture,
}: HeaderProps) {
  const [activeDrawer, setActiveDrawer] = useState<HeaderDrawer>('none');
  const headerRef = useRef<HTMLElement>(null);
  const redFlagsBtnRef = useRef<HTMLButtonElement>(null);
  const overviewBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const syncHeaderHeight = () => {
      const h = Math.round(el.getBoundingClientRect().height);
      if (h > 0) {
        document.documentElement.style.setProperty('--header-height', `${h}px`);
      }
    };
    syncHeaderHeight();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(syncHeaderHeight);
      ro.observe(el);
      return () => {
        ro.disconnect();
        document.documentElement.style.removeProperty('--header-height');
      };
    }
    return () => {
      document.documentElement.style.removeProperty('--header-height');
    };
  }, []);

  useEffect(() => {
    setActiveDrawer('none');
  }, [selectedTopic?.id]);

  useEffect(() => {
    if (activeDrawer === 'none') return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      if (event.defaultPrevented) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      if (event.target instanceof Element && event.target.closest('[role="dialog"]')) return;
      event.preventDefault();
      const returnBtn =
        activeDrawer === 'red-flags' ? redFlagsBtnRef.current : overviewBtnRef.current;
      setActiveDrawer('none');
      window.requestAnimationFrame(() => returnBtn?.focus());
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeDrawer]);

  const risk = selectedTopic ? COMPARTMENT_META[selectedTopic.redFlags.compartmentRisk] : null;
  const showRedFlags = activeDrawer === 'red-flags';
  const showOverview = activeDrawer === 'overview';

  return (
    <header ref={headerRef} className="sticky top-0 z-40 border-b border-rule bg-paper">
      <div className="mx-auto flex h-13 max-w-[1440px] items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        {/* Left: Wordmark + Primary Topic Picker */}
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div className="flex shrink-0 items-center gap-2">
            <Bone className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <h1 className="hidden whitespace-nowrap text-sm font-medium tracking-tight text-ink sm:block">
              ER Ortho
            </h1>
          </div>

          <span className="hidden h-4 w-px shrink-0 bg-rule sm:block" aria-hidden="true" />

          <TopicNavBar
            topics={topics}
            patientGroup={patientGroup}
            selectedId={selectedId}
            onChangePatientGroup={onChangePatientGroup}
            onSelectFracture={onSelectFracture}
          />
        </div>

        {/* Right: Topic Actions + Quiet Utilities */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          {selectedTopic && risk && (
            <>
              <button
                ref={redFlagsBtnRef}
                type="button"
                onClick={() =>
                  setActiveDrawer((prev) => (prev === 'red-flags' ? 'none' : 'red-flags'))
                }
                aria-expanded={showRedFlags}
                aria-controls="header-drawer-panel"
                aria-label={`Red flags (Compartment risk: ${risk.label})`}
                className={`inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-control border px-2 text-xs font-medium transition-colors sm:gap-1.5 sm:px-2.5 ${
                  showRedFlags
                    ? 'border-rule-2 bg-paper-3 text-ink'
                    : 'border-rule bg-paper-2 text-ink-2 hover:border-rule-2 hover:text-ink'
                }`}
              >
                <AlertOctagon
                  className={`h-3.5 w-3.5 shrink-0 ${risk.textClass}`}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">Red flags</span>
                <span className={`hidden text-[11px] xl:inline ${risk.textClass}`}>
                  (Compartment risk: {risk.label})
                </span>
                <span className={`hidden text-[11px] md:inline xl:hidden ${risk.textClass}`}>
                  ({risk.label})
                </span>
              </button>

              <button
                ref={overviewBtnRef}
                type="button"
                onClick={() =>
                  setActiveDrawer((prev) => (prev === 'overview' ? 'none' : 'overview'))
                }
                aria-expanded={showOverview}
                aria-controls="header-drawer-panel"
                className={`inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-control border px-2 text-xs font-medium transition-colors sm:px-2.5 ${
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
                href={selectedTopic.orthobulletsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open Orthobullets reference"
                className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-control px-1.5 text-xs font-medium text-muted transition-colors hover:bg-paper-3 hover:text-accent sm:px-2"
              >
                <span className="hidden md:inline">Orthobullets</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>

              <span className="hidden h-4 w-px shrink-0 bg-rule sm:block" aria-hidden="true" />
            </>
          )}

          <button
            type="button"
            onClick={onOpenOpenFxGuide}
            data-testid="open-fx-guide-button"
            aria-label="Open Gustilo-Anderson Open Fracture Guide"
            className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control px-2 text-xs font-medium text-ink-2 transition-colors hover:bg-paper-3 hover:text-ink sm:px-2.5"
          >
            <Syringe className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" />
            <span className="hidden sm:inline">Open Fx</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light clinical mode' : 'Switch to PACS dark mode'}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-control text-ink-2 transition-colors hover:bg-paper-3 hover:text-ink"
          >
            {isDark ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Sticky Drawer Panel for Red Flags & Overview */}
      {selectedTopic && activeDrawer !== 'none' && (
        <div
          id="header-drawer-panel"
          className="max-h-[60vh] overflow-y-auto border-t border-rule bg-paper-2"
        >
          <div className="mx-auto max-w-[1440px] px-4 py-3 sm:px-6 lg:px-8">
            {showRedFlags && <RedFlagsBanner redFlags={selectedTopic.redFlags} />}

            {showOverview && (
              <section
                aria-label="Topic overview"
                className="space-y-2 text-sm leading-relaxed text-ink-2"
              >
                <p className="max-w-[88ch]">{selectedTopic.summary}</p>
                <p className="max-w-[88ch] text-xs">
                  <span className="font-medium text-ink">Epidemiology: </span>
                  {selectedTopic.epidemiology}
                </p>
                {selectedTopic.quickAction?.splint && (
                  <p className="max-w-[88ch] text-xs">
                    <span className="font-medium text-ink">ER splint: </span>
                    {selectedTopic.quickAction.splint}
                  </p>
                )}
              </section>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
