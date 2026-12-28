import { useEffect, useMemo, useRef, useState } from 'react';
import { Layers, Zap } from 'lucide-react';
import type { AppViewMode, FractureId, FractureTopic, PatientGroup } from '../types/fracture';

interface TopicNavBarProps {
  topics: FractureTopic[];
  patientGroup: PatientGroup;
  selectedId: FractureId;
  appMode: AppViewMode;
  onChangeAppMode: (mode: AppViewMode) => void;
  onChangePatientGroup: (group: PatientGroup) => void;
  onSelectFracture: (id: FractureId) => void;
}

type RegionFilter = 'all' | 'upper' | 'spine-pelvis' | 'lower' | 'physis';

function getTopicBucket(topic: FractureTopic): Exclude<RegionFilter, 'all'> {
  if (topic.id === 'peds-physeal') return 'physis';
  const r = topic.region.toLowerCase();
  if (r.includes('spine') || r.includes('pelvis') || r.includes('acetab')) {
    return 'spine-pelvis';
  }
  if (
    r.includes('hip') ||
    r.includes('thigh') ||
    r.includes('femur') ||
    r.includes('knee') ||
    r.includes('tibia') ||
    r.includes('lower leg') ||
    r.includes('ankle') ||
    r.includes('hindfoot') ||
    r.includes('calcaneus')
  ) {
    return 'lower';
  }
  return 'upper';
}

const ADULT_FILTERS: { id: RegionFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'upper', label: 'Upper Extremity' },
  { id: 'spine-pelvis', label: 'Spine & Pelvis' },
  { id: 'lower', label: 'Lower Extremity' },
];

const PEDS_FILTERS: { id: RegionFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'physis', label: 'Physis' },
  { id: 'upper', label: 'Upper' },
  { id: 'lower', label: 'Lower' },
];

export function TopicNavBar({
  topics,
  patientGroup,
  selectedId,
  appMode,
  onChangeAppMode,
  onChangePatientGroup,
  onSelectFracture,
}: TopicNavBarProps) {
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('all');
  const pillListRef = useRef<HTMLDivElement>(null);

  const counts = useMemo(() => {
    let adult = 0;
    let pediatric = 0;
    for (const t of topics) {
      if (t.patientGroup === 'adult') adult += 1;
      else pediatric += 1;
    }
    return { adult, pediatric };
  }, [topics]);

  const groupTopics = useMemo(
    () => topics.filter((t) => t.patientGroup === patientGroup),
    [topics, patientGroup],
  );

  const visibleTopics = useMemo(() => {
    if (regionFilter === 'all') return groupTopics;
    return groupTopics.filter((t) => getTopicBucket(t) === regionFilter);
  }, [groupTopics, regionFilter]);

  const filters = patientGroup === 'adult' ? ADULT_FILTERS : PEDS_FILTERS;

  // Keep the active fracture pill visible in the horizontal strip on mobile without scrolling the page
  useEffect(() => {
    const container = pillListRef.current;
    if (!container) return;
    const activeEl = container.querySelector<HTMLElement>('[aria-current="page"]');
    if (!activeEl) return;
    const targetLeft =
      activeEl.offsetLeft - container.clientWidth / 2 + activeEl.clientWidth / 2;
    container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'auto' });
  }, [selectedId, regionFilter, patientGroup]);

  function handleGroupSwitch(next: PatientGroup) {
    if (next === patientGroup) return;
    setRegionFilter('all');
    onChangePatientGroup(next);
  }

  return (
    <nav
      aria-label="Fracture topic navigation"
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 shadow-sm sm:p-3.5"
    >
      <div className="flex flex-col gap-2 border-b border-[var(--border-subtle)] pb-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-2.5 sm:pb-2.5">
        <div className="flex items-center justify-between gap-1.5 sm:justify-start sm:gap-2">
          {/* Adult / Pediatric Segmented Toggle */}
          <div
            role="group"
            aria-label="Patient group"
            className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-0.5"
          >
            <button
              type="button"
              onClick={() => handleGroupSwitch('adult')}
              aria-pressed={patientGroup === 'adult'}
              className={`inline-flex min-h-[36px] items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold transition-colors sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-xs ${
                patientGroup === 'adult'
                  ? 'bg-[var(--accent-primary)] text-white shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span>Adult</span>
              <span
                className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none ${
                  patientGroup === 'adult'
                    ? 'bg-white/20 text-white'
                    : 'bg-[var(--bg-surface)] text-[var(--text-muted)]'
                }`}
              >
                {counts.adult}
              </span>
            </button>
            <button
              type="button"
              onClick={() => handleGroupSwitch('pediatric')}
              aria-pressed={patientGroup === 'pediatric'}
              className={`inline-flex min-h-[36px] items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold transition-colors sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-xs ${
                patientGroup === 'pediatric'
                  ? 'bg-[var(--accent-primary)] text-white shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span className="sm:hidden">Peds</span>
              <span className="hidden sm:inline">Pediatric</span>
              <span
                className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none ${
                  patientGroup === 'pediatric'
                    ? 'bg-white/20 text-white'
                    : 'bg-[var(--bg-surface)] text-[var(--text-muted)]'
                }`}
              >
                {counts.pediatric}
              </span>
            </button>
          </div>

          {/* ER Quick / Full Atlas Mode Toggle */}
          <div
            role="group"
            aria-label="Display mode"
            className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-0.5"
          >
            <button
              type="button"
              data-testid="mode-toggle-quick"
              onClick={() => onChangeAppMode('quick')}
              aria-pressed={appMode === 'quick'}
              className={`inline-flex min-h-[36px] items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold transition-colors sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-xs ${
                appMode === 'quick'
                  ? 'bg-[var(--accent-primary)] text-white shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Zap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">Quick</span>
              <span className="hidden sm:inline">ER Quick</span>
            </button>
            <button
              type="button"
              data-testid="mode-toggle-atlas"
              onClick={() => onChangeAppMode('atlas')}
              aria-pressed={appMode === 'atlas'}
              className={`inline-flex min-h-[36px] items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold transition-colors sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-xs ${
                appMode === 'atlas'
                  ? 'bg-[var(--accent-primary)] text-white shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">Atlas</span>
              <span className="hidden sm:inline">Full Atlas</span>
            </button>
          </div>
        </div>

        {/* Region Filter Pills (single scrollable row on mobile) */}
        <div
          role="group"
          aria-label="Filter by anatomical region"
          className="flex flex-nowrap items-center gap-1 overflow-x-auto sm:flex-wrap sm:gap-1.5 sm:overflow-visible"
        >
          {filters.map((f) => {
            const active = regionFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setRegionFilter(f.id)}
                aria-pressed={active}
                className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  active
                    ? 'border-[var(--accent-primary)]/40 bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Horizontal Topic Pills */}
      <div
        ref={pillListRef}
        className="mt-2 flex gap-1.5 overflow-x-auto pb-0.5 sm:mt-2.5 sm:flex-wrap sm:overflow-visible sm:pb-0"
      >
        {visibleTopics.map((topic) => {
          const active = topic.id === selectedId;
          return (
            <button
              key={topic.id}
              type="button"
              onClick={() => onSelectFracture(topic.id)}
              aria-current={active ? 'page' : undefined}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                active
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white shadow-xs'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]/50 hover:text-[var(--text-primary)]'
              }`}
            >
              {topic.name.replace(/ Fracture$/i, '')}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
