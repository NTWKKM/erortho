import { useEffect, useMemo, useRef, useState } from 'react';
import { Bone, Moon, Search, Sun, Syringe, X } from 'lucide-react';
import type { FractureId, FractureTopic, PatientGroup } from '../types/fracture';

interface HeaderProps {
  topics: FractureTopic[];
  patientGroup: PatientGroup;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenOpenFxGuide: () => void;
  onSelectTopic: (id: FractureId, group: PatientGroup) => void;
}

export function Header({
  topics,
  isDark,
  onToggleTheme,
  onOpenOpenFxGuide,
  onSelectTopic,
}: HeaderProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return topics
      .filter((topic) => {
        if (
          topic.name.toLowerCase().includes(q) ||
          topic.region.toLowerCase().includes(q) ||
          topic.classificationSystem.toLowerCase().includes(q) ||
          topic.summary.toLowerCase().includes(q)
        ) {
          return true;
        }
        return topic.subtypes.some(
          (sub) =>
            sub.name.toLowerCase().includes(q) ||
            sub.shortLabel.toLowerCase().includes(q) ||
            sub.description.toLowerCase().includes(q),
        );
      })
      .slice(0, 8);
  }, [query, topics]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function handleSelect(topic: FractureTopic) {
    onSelectTopic(topic.id, topic.patientGroup);
    setQuery('');
    setIsOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2.5 sm:flex-nowrap sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <div className="flex shrink-0 items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-card border border-rule-2 bg-paper-2 text-accent">
            <Bone className="h-4 w-4" aria-hidden="true" />
          </span>
          <h1 className="whitespace-nowrap text-base font-medium tracking-tight text-ink sm:text-lg">
            ER Ortho Trauma Atlas
          </h1>
        </div>

        {/* Zone 2: Search */}
        <div
          ref={searchContainerRef}
          className="relative order-3 w-full sm:order-2 sm:max-w-md sm:flex-1"
        >
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3 h-4 w-4 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsOpen(true);
              }}
              onFocus={() => setIsOpen(true)}
              placeholder="Search bone, eponym, or classification..."
              aria-label="Search fractures"
              className="h-9 w-full rounded-card border border-rule bg-paper-2 pl-9 pr-8 text-sm text-ink placeholder:text-muted transition-colors focus:border-accent focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setIsOpen(false);
                }}
                aria-label="Clear search"
                className="absolute right-2 rounded-card p-1 text-muted transition-colors hover:text-ink"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {isOpen && query.trim().length > 0 && (
            <div className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-card border border-rule-2 bg-paper-2">
              {results.length > 0 ? (
                <ul className="divide-y divide-rule" role="listbox">
                  {results.map((topic) => (
                    <li key={topic.id}>
                      <button
                        type="button"
                        onClick={() => handleSelect(topic)}
                        className="flex w-full items-baseline justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-paper-3"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-ink">
                            {topic.name}
                          </span>
                          <span className="block truncate text-xs text-muted">
                            {topic.region} / {topic.classificationSystem}
                          </span>
                        </span>
                        <span className="shrink-0 whitespace-nowrap text-xs text-muted">
                          {topic.patientGroup === 'adult' ? 'Adult' : 'Pediatric'}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="px-4 py-3 text-sm text-muted">
                  No fracture topics match &ldquo;{query}&rdquo;.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Zone 3: Quick Clinical Utility & Theme Chrome Actions */}
        <div className="order-2 flex shrink-0 items-center gap-2 sm:order-3">
          <button
            type="button"
            onClick={onOpenOpenFxGuide}
            data-testid="open-fx-guide-button"
            aria-label="Open Gustilo-Anderson Open Fracture Guide"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-card border border-status-op/40 bg-status-op-bg px-3 text-xs font-medium text-status-op transition-colors hover:border-status-op hover:bg-status-op hover:text-paper-2"
          >
            <Syringe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Open Fx Guide</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light clinical mode' : 'Switch to PACS dark mode'}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-card border border-rule-2 bg-paper-2 px-3 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent"
          >
            {isDark ? (
              <>
                <Sun className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                <span className="hidden sm:inline">Light mode</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                <span className="hidden sm:inline">PACS dark</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
