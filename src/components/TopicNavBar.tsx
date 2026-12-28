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
  { id: 'upper', label: 'Upper extremity' },
  { id: 'spine-pelvis', label: 'Spine & pelvis' },
  { id: 'lower', label: 'Lower extremity' },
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

  // Keep the active fracture visible in the horizontal strip on mobile without scrolling the page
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
      className="space-y-2 border-b border-rule pb-3"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {/* Adult / Pediatric Segmented Control (calm surface active state) */}
          <div
            role="group"
            aria-label="Patient group"
            className="inline-flex rounded-control border border-rule bg-paper-2 p-0.5"
          >
            <button
              type="button"
              onClick={() => handleGroupSwitch('adult')}
              aria-pressed={patientGroup === 'adult'}
              className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control px-2.5 text-xs font-medium transition-colors sm:px-3 ${
                patientGroup === 'adult'
                  ? 'border border-rule-2 bg-paper-3 text-ink'
                  : 'border border-transparent text-muted hover:text-ink'
              }`}
            >
              <span>Adult</span>
              <span className="num text-[11px] text-muted">{counts.adult}</span>
            </button>
            <button
              type="button"
              onClick={() => handleGroupSwitch('pediatric')}
              aria-pressed={patientGroup === 'pediatric'}
              className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control px-2.5 text-xs font-medium transition-colors sm:px-3 ${
                patientGroup === 'pediatric'
                  ? 'border border-rule-2 bg-paper-3 text-ink'
                  : 'border border-transparent text-muted hover:text-ink'
              }`}
            >
              <span className="sm:hidden">Peds</span>
              <span className="hidden sm:inline">Pediatric</span>
              <span className="num text-[11px] text-muted">{counts.pediatric}</span>
            </button>
          </div>

          {/* ER Quick / Full Atlas Mode Switch (calm surface active state) */}
          <div
            role="group"
            aria-label="Display mode"
            className="inline-flex rounded-control border border-rule bg-paper-2 p-0.5"
          >
            <button
              type="button"
              data-testid="mode-toggle-quick"
              onClick={() => onChangeAppMode('quick')}
              aria-pressed={appMode === 'quick'}
              className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control px-2.5 text-xs font-medium transition-colors sm:px-3 ${
                appMode === 'quick'
                  ? 'border border-rule-2 bg-paper-3 text-ink'
                  : 'border border-transparent text-muted hover:text-ink'
              }`}
            >
              <Zap className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
              <span className="sm:hidden">Quick</span>
              <span className="hidden sm:inline">ER quick</span>
            </button>
            <button
              type="button"
              data-testid="mode-toggle-atlas"
              onClick={() => onChangeAppMode('atlas')}
              aria-pressed={appMode === 'atlas'}
              className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control px-2.5 text-xs font-medium transition-colors sm:px-3 ${
                appMode === 'atlas'
                  ? 'border border-rule-2 bg-paper-3 text-ink'
                  : 'border border-transparent text-muted hover:text-ink'
              }`}
            >
              <Layers className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
              <span className="sm:hidden">Atlas</span>
              <span className="hidden sm:inline">Full atlas</span>
            </button>
          </div>
        </div>

        {/* Region Filter Tabs (clean unboxed underline tabs) */}
        <div
          role="group"
          aria-label="Filter by anatomical region"
          className="no-scrollbar flex flex-nowrap items-center gap-4 overflow-x-auto sm:flex-wrap sm:overflow-visible"
        >
          {filters.map((f) => {
            const active = regionFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setRegionFilter(f.id)}
                aria-pressed={active}
                className={`shrink-0 whitespace-nowrap border-b-2 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border-accent text-ink'
                    : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Fracture Topic Strip (single accent focal anchor for active topic) */}
      <div
        ref={pillListRef}
        className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0"
      >
        {visibleTopics.map((topic) => {
          const active = topic.id === selectedId;
          return (
            <button
              key={topic.id}
              type="button"
              onClick={() => onSelectFracture(topic.id)}
              aria-current={active ? 'page' : undefined}
              className={`shrink-0 whitespace-nowrap rounded-control border px-2.5 py-1 text-xs font-medium transition-colors ${
                active
                  ? 'border-accent bg-accent text-accent-ink'
                  : 'border-rule bg-paper-2 text-ink-2 hover:border-rule-2 hover:text-ink'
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
