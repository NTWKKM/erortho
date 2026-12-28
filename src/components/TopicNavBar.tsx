import { useMemo, useState } from 'react';
import type { FractureId, FractureTopic, PatientGroup } from '../types/fracture';

interface TopicNavBarProps {
  topics: FractureTopic[];
  patientGroup: PatientGroup;
  selectedId: FractureId;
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
  onChangePatientGroup,
  onSelectFracture,
}: TopicNavBarProps) {
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('all');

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

  function handleGroupSwitch(next: PatientGroup) {
    if (next === patientGroup) return;
    setRegionFilter('all');
    onChangePatientGroup(next);
  }

  return (
    <nav
      aria-label="Fracture topic navigation"
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-sm sm:p-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--border-subtle)] pb-2.5">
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
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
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
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
              patientGroup === 'pediatric'
                ? 'bg-[var(--accent-primary)] text-white shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span>Pediatric</span>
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

        {/* Region Filter Pills */}
        <div
          role="group"
          aria-label="Filter by anatomical region"
          className="flex flex-wrap items-center gap-1.5"
        >
          {filters.map((f) => {
            const active = regionFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setRegionFilter(f.id)}
                aria-pressed={active}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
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
      <div className="mt-2.5 flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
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
