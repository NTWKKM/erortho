import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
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
  { id: 'upper', label: 'Upper' },
  { id: 'spine-pelvis', label: 'Spine & pelvis' },
  { id: 'lower', label: 'Lower' },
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
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('all');
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedTopic = useMemo(
    () => topics.find((t) => t.id === selectedId) ?? topics[0],
    [topics, selectedId],
  );

  const counts = useMemo(() => {
    let adult = 0;
    let pediatric = 0;
    for (const t of topics) {
      if (t.patientGroup === 'adult') adult += 1;
      else pediatric += 1;
    }
    return { adult, pediatric };
  }, [topics]);

  const trimmedQuery = query.trim().toLowerCase();

  const visibleTopics = useMemo(() => {
    if (trimmedQuery) {
      return topics.filter((topic) => {
        if (
          topic.name.toLowerCase().includes(trimmedQuery) ||
          topic.region.toLowerCase().includes(trimmedQuery) ||
          topic.classificationSystem.toLowerCase().includes(trimmedQuery) ||
          topic.summary.toLowerCase().includes(trimmedQuery)
        ) {
          return true;
        }
        return topic.subtypes.some(
          (sub) =>
            sub.name.toLowerCase().includes(trimmedQuery) ||
            sub.shortLabel.toLowerCase().includes(trimmedQuery) ||
            sub.description.toLowerCase().includes(trimmedQuery),
        );
      });
    }

    const byGroup = topics.filter((t) => t.patientGroup === patientGroup);
    if (regionFilter === 'all') return byGroup;
    return byGroup.filter((t) => getTopicBucket(t) === regionFilter);
  }, [topics, patientGroup, regionFilter, trimmedQuery]);

  const filters = patientGroup === 'adult' ? ADULT_FILTERS : PEDS_FILTERS;

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsOpen((prev) => {
          if (prev) {
            window.requestAnimationFrame(() => triggerRef.current?.focus());
          }
          return !prev;
        });
      } else if (event.key === 'Escape' && isOpen) {
        event.preventDefault();
        setIsOpen(false);
        window.requestAnimationFrame(() => triggerRef.current?.focus());
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const id = window.setTimeout(() => inputRef.current?.focus(), 0);
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.clearTimeout(id);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  function handleGroupSwitch(next: PatientGroup) {
    if (next === patientGroup) return;
    setRegionFilter('all');
    onChangePatientGroup(next);
  }

  function handlePick(topic: FractureTopic) {
    onSelectFracture(topic.id);
    setQuery('');
    setIsOpen(false);
    window.requestAnimationFrame(() => triggerRef.current?.focus());
  }

  const displayName = selectedTopic ? selectedTopic.name : 'Select fracture';

  return (
    <div ref={containerRef} className="relative min-w-0">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label="Choose fracture topic"
        className={`inline-flex h-8 max-w-[min(52vw,420px)] items-center gap-1.5 rounded-control px-2 text-sm text-ink transition-colors hover:bg-paper-3 ${
          isOpen ? 'bg-paper-3' : ''
        }`}
      >
        <span className="hidden shrink-0 text-xs text-muted sm:inline">
          {selectedTopic?.patientGroup === 'pediatric' ? 'Peds' : 'Adult'}
        </span>
        <span className="min-w-0 truncate font-medium">{displayName}</span>
        {selectedTopic?.region && (
          <span className="hidden shrink-0 text-xs text-muted lg:inline">
            {selectedTopic.region}
          </span>
        )}
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-muted transition-transform duration-150 ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
        <kbd className="hidden shrink-0 rounded border border-rule bg-paper px-1 text-[10px] text-muted sm:inline">
          ⌘K
        </kbd>
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Fracture topic picker"
          className="absolute left-0 top-full z-50 mt-2 w-[min(92vw,560px)] overflow-hidden rounded-card border border-rule-2 bg-paper-2"
        >
          {/* Search Input */}
          <div className="relative flex items-center border-b border-rule px-3">
            <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search bone, eponym, or classification..."
              aria-label="Search fractures"
              className="h-10 w-full bg-transparent px-2.5 text-sm text-ink placeholder:text-muted focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="rounded-control p-1 text-muted transition-colors hover:text-ink"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Cohort & Region Filters (hidden during cross-cohort search) */}
          {!trimmedQuery && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-3 py-2">
              <div
                role="group"
                aria-label="Patient group"
                className="inline-flex items-center gap-1"
              >
                <button
                  type="button"
                  onClick={() => handleGroupSwitch('adult')}
                  aria-pressed={patientGroup === 'adult'}
                  className={`inline-flex items-center gap-1.5 rounded-control px-2.5 py-1 text-xs font-medium transition-colors ${
                    patientGroup === 'adult'
                      ? 'bg-accent-soft text-accent'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  <span>Adult</span>
                  <span className="num text-[11px]">{counts.adult}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleGroupSwitch('pediatric')}
                  aria-pressed={patientGroup === 'pediatric'}
                  className={`inline-flex items-center gap-1.5 rounded-control px-2.5 py-1 text-xs font-medium transition-colors ${
                    patientGroup === 'pediatric'
                      ? 'bg-accent-soft text-accent'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  <span>Pediatric</span>
                  <span className="num text-[11px]">{counts.pediatric}</span>
                </button>
              </div>

              <div
                role="group"
                aria-label="Filter by anatomical region"
                className="flex items-center gap-3 text-xs"
              >
                {filters.map((f) => {
                  const active = regionFilter === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setRegionFilter(f.id)}
                      aria-pressed={active}
                      className={`whitespace-nowrap border-b pb-0.5 font-medium transition-colors ${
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
          )}

          {/* Scannable Topic List */}
          <div className="max-h-[55vh] overflow-y-auto p-1.5">
            {visibleTopics.length > 0 ? (
              <ul className="grid grid-cols-1 gap-0.5 sm:grid-cols-2" aria-label="Fracture topics">
                {visibleTopics.map((topic) => {
                  const active = topic.id === selectedId;
                  return (
                    <li key={topic.id}>
                      <button
                        type="button"
                        aria-current={active ? 'true' : undefined}
                        onClick={() => handlePick(topic)}
                        className={`flex w-full items-baseline justify-between gap-2 rounded-control px-2.5 py-2 text-left transition-colors ${
                          active
                            ? 'bg-accent-soft text-accent'
                            : 'text-ink hover:bg-paper-3'
                        }`}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">
                            {topic.name.replace(/ Fracture$/i, '')}
                          </span>
                          <span className="block truncate text-xs text-muted">
                            {topic.region}
                          </span>
                        </span>
                        {trimmedQuery && (
                          <span className="shrink-0 text-[11px] text-muted">
                            {topic.patientGroup === 'pediatric' ? 'Peds' : 'Adult'}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="px-3 py-6 text-center text-sm text-muted">
                No topics match &ldquo;{query}&rdquo;.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
